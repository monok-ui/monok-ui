import React, { useEffect, useMemo, useRef, type ComponentType, type ReactNode } from 'react';
import type { SpringSpec } from '@monok-ui/tokens';
import type { NativeStyle } from '../design.js';
import { useMonokNative } from '../provider.js';
import { getDirection, getRnPrimitives, type RnAnimatedValueLike, type RnPanGestureState } from '../runtime.js';

type Spring = SpringSpec['rn'];

/** `Animated.View`, or a plain view where there is no `Animated`. */
export function getAnimatedView() {
  const { Animated, View } = getRnPrimitives();
  return Animated?.View ?? View;
}

function moveTo(value: RnAnimatedValueLike, toValue: number, spring: Spring, done?: () => void): void {
  const { Animated, Platform } = getRnPrimitives();
  Animated?.spring?.(value, { toValue, ...spring, useNativeDriver: Platform.OS !== 'web' }).start(
    // A spring that is stopped halfway has not arrived.
    done && ((result) => result?.finished !== false && done())
  );
}

/** Moves the `transform` of a style with a spring when it changes. Without a spring it jumps. */
export function useSpringStyle(style: NativeStyle, spring: Spring | undefined): NativeStyle {
  const { Animated } = getRnPrimitives();
  const { reduceMotion } = useMonokNative();
  const values = useRef(new Map<string, { value: RnAnimatedValueLike; to: number }>()).current;
  // With reduced motion nothing grows. A thumb still has to change sides.
  const steps = ((style.transform ?? []) as Array<Record<string, number>>)
    .flatMap((step) => Object.entries(step))
    .map(([name, to]): [string, number] => [name, reduceMotion && name.startsWith('scale') ? 1 : to]);
  const moves = Boolean(spring && Animated?.spring);
  if (moves) {
    for (const [name, to] of steps) {
      if (!values.has(name)) values.set(name, { value: new Animated!.Value(to), to });
    }
  }
  useEffect(() => {
    if (!moves) return;
    for (const [name, to] of steps) {
      const known = values.get(name)!;
      if (known.to === to) continue;
      known.to = to;
      if (reduceMotion) known.value.setValue(to);
      else moveTo(known.value, to, spring!);
    }
  });
  useEffect(
    () => () => {
      for (const known of values.values()) {
        known.value.stopAnimation?.();
        // If the view comes back, as in StrictMode, it moves on from where it is.
        known.to = Number.NaN;
      }
    },
    [values]
  );
  if (!moves) return style;
  return { ...style, transform: steps.map(([name]) => ({ [name]: values.get(name)!.value })) };
}

/** Fades in and grows from `from` once `ready`, in designs with an `open` spring. */
export function useEntrance(from: number, ready = true): NativeStyle | undefined {
  const { Animated } = getRnPrimitives();
  const { tokens, reduceMotion } = useMonokNative();
  const spring = tokens.motion.open?.rn;
  const values = useRef<{ opacity: RnAnimatedValueLike; scale: RnAnimatedValueLike } | null>(null);
  if (spring && Animated?.spring && !values.current) {
    values.current = { opacity: new Animated.Value(0), scale: new Animated.Value(reduceMotion ? 1 : from) };
  }
  useEffect(() => {
    if (!ready || !values.current || !spring) return;
    if (reduceMotion) values.current.scale.setValue(1);
    // The fade ends well before the growth does.
    moveTo(values.current.opacity, 1, { ...spring, stiffness: spring.stiffness * 3, damping: spring.damping * 2.4 });
    if (!reduceMotion) moveTo(values.current.scale, 1, spring);
  }, [ready, spring, reduceMotion]);
  useEffect(
    () => () => {
      values.current?.opacity.stopAnimation?.();
      values.current?.scale.stopAnimation?.();
    },
    []
  );
  return values.current ? { opacity: values.current.opacity, transform: [{ scale: values.current.scale }] } : undefined;
}

/** A pressable whose face moves with a spring, while the area that takes touches stays still. */
export function SpringPressable({
  style,
  children,
  ...rest
}: { style: NativeStyle; children?: ReactNode } & Record<string, unknown>) {
  const { Pressable } = getRnPrimitives();
  const { tokens } = useMonokNative();
  const spring = tokens.motion.press?.rn;
  const face = useSpringStyle(style, spring);
  const AnimatedView = getAnimatedView();
  if (!spring) {
    return (
      <Pressable {...rest} style={style}>
        {children}
      </Pressable>
    );
  }
  return (
    <Pressable {...rest}>
      <AnimatedView style={face}>{children}</AnimatedView>
    </Pressable>
  );
}

export interface Position {
  /** Goes into a `transform` or `opacity`. */
  value: RnAnimatedValueLike | number;
  /** Puts it there at once, as while a finger drags it. */
  set: (to: number) => void;
  /** Lets go of it. `done` runs when it has arrived. */
  settle: (to: number, done?: () => void) => void;
  /** Stops it and tells where it is. */
  hold: (done: (at: number) => void) => void;
}

/** A number that follows the finger and then springs into place, without rendering again. */
export function usePosition(initial: number): Position {
  const { tokens, reduceMotion } = useMonokNative();
  const spring = tokens.motion.bouncy?.rn;
  const latest = useRef({ spring, reduceMotion });
  latest.current = { spring, reduceMotion };
  const position = useMemo((): Position => {
    const { Animated } = getRnPrimitives();
    const value = Animated ? new Animated.Value(initial) : undefined;
    let last = initial;
    return {
      value: value ?? initial,
      set(to) {
        last = to;
        value?.setValue(to);
      },
      settle(to, done) {
        last = to;
        const { spring, reduceMotion } = latest.current;
        if (value && spring && Animated?.spring && !reduceMotion) return moveTo(value, to, spring, done);
        value?.setValue(to);
        done?.();
      },
      hold(done) {
        if (value?.stopAnimation) value.stopAnimation(done);
        else done(last);
      },
    };
  }, []);
  useEffect(() => () => position.hold(() => undefined), [position]);
  return position;
}

/** Pairs of where the finger would put something, and where it goes. Straight lines in between. */
export type Points = ReadonlyArray<readonly [number, number]>;

const FREE: Points = [[-10000, -10000], [10000, 10000]];

function follow(points: Points, at: number): number {
  const next = points.findIndex(([from]) => from >= at);
  if (next === 0) return points[0]![1];
  if (next < 0) return points[points.length - 1]![1];
  const [x0, y0] = points[next - 1]!;
  const [x1, y1] = points[next]!;
  return x1 === x0 ? y1 : y0 + ((at - x0) / (x1 - x0)) * (y1 - y0);
}

function interpolate(value: RnAnimatedValueLike | number, points: Points, extrapolate: 'clamp' | 'extend' = 'clamp'): unknown {
  if (typeof value === 'number' || !value.interpolate) return value;
  const sorted = [...points].sort(([a], [b]) => a - b);
  return value.interpolate({ inputRange: sorted.map(([from]) => from), outputRange: sorted.map(([, to]) => to), extrapolate });
}

export interface Drag {
  /** Where the part is now. Along x it counts towards the end of the line. */
  at: number;
  /** Where the finger would have put it without `points`. */
  raw: number;
  /** Distance from where the finger went down. */
  distance: number;
  /** In pixels per second. */
  speed: number;
}

export interface PanOptions {
  /** The drag starts once the finger has moved this way. */
  axis: 'x' | 'y';
  enabled?: boolean;
  /** Only starts towards the end (1) or the start (-1). */
  towards?: 1 | -1;
  /** Starts with the touch itself, for a part that does nothing but be dragged. */
  atOnce?: boolean;
  /** Leaves the drag to JavaScript, which can then decide by more than its direction. */
  shouldStart?: (gesture: RnPanGestureState) => boolean;
  /** What follows the finger. */
  position?: Pick<Position, 'value' | 'set' | 'hold'>;
  /** Where `position` is while nothing moves it. */
  rest?: number;
  /** Limits and resistance. */
  points?: Points;
  /** `page` is where the finger is on the screen, along the axis. */
  onStart?: (page?: number) => void;
  onMove?: (drag: Drag) => void;
  onEnd: (drag: Drag) => void;
}

export interface Pan {
  /** Goes into the `translateX` or `translateY` of what is dragged. */
  shown: unknown;
  /** Another number that depends on the same position, such as an opacity. */
  derive: (points: Points) => unknown;
  gesture?: unknown;
  handlers?: Record<string, unknown>;
}

/** Physical limits of a drag: 6 along its axis to start, 12 across it to leave it to a scroll view. */
const START = 6;
const ACROSS = 12;

/**
 * Follows a drag along one axis. A drag the other way stays with the scroll view around it. With Gesture
 * Handler the part follows on the native side, also while JavaScript is busy.
 */
export function usePan(options: PanOptions): Pan {
  const latest = useRef(options);
  latest.current = options;
  const { axis, position, rest = 0, points = FREE, enabled = true, towards, atOnce = false } = options;
  const { Animated, GestureHandler } = getRnPrimitives();
  // The same for as long as the app runs, so the hooks below keep their order.
  const native = options.shouldStart ? undefined : GestureHandler;
  const sign = axis === 'x' ? getDirection() : 1;

  const drag = useMemo(() => {
    // The finger has a value of its own, which the native side writes. JavaScript only adds it in the end.
    const finger = native && position && Animated?.event && Animated.add ? new Animated.Value(0) : undefined;
    let start = 0;
    let active = false;
    const read = (distance: number, speed: number): Drag => {
      const raw = start + distance;
      return { raw, distance, speed, at: follow(latest.current.points ?? FREE, raw) };
    };
    return {
      finger,
      isActive: () => active,
      begin(page?: number) {
        active = true;
        start = latest.current.position ? latest.current.rest ?? 0 : 0;
        latest.current.position?.hold((at) => {
          start = at;
        });
        latest.current.onStart?.(page);
      },
      move(distance: number) {
        if (!active) return;
        const now = read(distance, 0);
        if (!finger) latest.current.position?.set(now.at);
        latest.current.onMove?.(now);
      },
      end(distance: number, speed: number) {
        if (!active) return;
        active = false;
        const now = read(distance, speed);
        if (finger) {
          finger.setValue(0);
          latest.current.position?.set(now.at);
        }
        latest.current.onEnd(now);
      },
    };
  }, []);
  const { finger } = drag;

  const listens = Boolean(finger && options.onMove);
  useEffect(() => {
    if (!listens) return;
    const id = finger!.addListener!(({ value }) => drag.move(value * sign));
    return () => finger!.removeListener!(id);
  }, [listens, finger, drag, sign]);

  const value = position?.value ?? 0;
  // A slider reports values while it is dragged, and its `rest` changes with them. The drag still counts from
  // where it began, or its limits would move along.
  const restRef = useRef(rest);
  if (!drag.isActive()) restRef.current = rest;
  const from0 = restRef.current;
  const key = `${from0}|${points.join('|')}`;
  const sum = useMemo((): RnAnimatedValueLike | number => {
    if (!finger) return value;
    const fromRest = points.map(([from, to]) => [(from - from0) * sign, to - from0] as const);
    return Animated!.add!(value, interpolate(finger, fromRest));
  }, [finger, value, key, sign]);
  const shown = useMemo(() => (sign < 0 ? interpolate(sum, [[-1, 1], [1, -1]], 'extend') : sum), [sum, sign]);

  const config = useMemo(() => {
    if (!native) return undefined;
    const name = axis === 'x' ? 'translationX' : 'translationY';
    const speed = axis === 'x' ? 'velocityX' : 'velocityY';
    const way = towards && towards * sign;
    return {
      // These callbacks belong to JavaScript, also in apps whose build turns such functions into worklets.
      disableReanimated: true,
      useAnimated: Boolean(finger),
      enabled,
      ...(atOnce
        ? { minDistance: 0 }
        : {
            [axis === 'x' ? 'activeOffsetX' : 'activeOffsetY']: [way === 1 ? -10000 : -START, way === -1 ? 10000 : START],
            [axis === 'x' ? 'failOffsetY' : 'failOffsetX']: [-ACROSS, ACROSS],
          }),
      onActivate: (event: Record<string, number>) => drag.begin(event[axis === 'x' ? 'absoluteX' : 'absoluteY']),
      onUpdate: finger
        ? Animated!.event!([{ nativeEvent: { handlerData: { [name]: finger } } }], { useNativeDriver: true })
        : (event: Record<string, number>) => drag.move(event[name]! * sign),
      onDeactivate: (event: Record<string, number>) => drag.end(event[name]! * sign, event[speed]! * sign),
    };
  }, [native, axis, enabled, towards, atOnce, sign, finger, drag]);
  const gesture = native?.usePanGesture(config!);

  const handlers = useMemo(() => {
    const { PanResponder } = getRnPrimitives();
    if (native || !PanResponder) return undefined;
    const along = (it: RnPanGestureState) => (axis === 'x' ? it.dx * sign : it.dy);
    const across = (it: RnPanGestureState) => (axis === 'x' ? it.dy : it.dx);
    const starts = (_event: unknown, it: RnPanGestureState) => {
      const { enabled: on = true, towards: way, shouldStart } = latest.current;
      return (
        on &&
        Math.abs(along(it)) > START &&
        Math.abs(along(it)) > Math.abs(across(it)) &&
        (way === undefined || along(it) * way > 0) &&
        (shouldStart?.(it) ?? true)
      );
    };
    const end = (_event: unknown, it: RnPanGestureState) =>
      drag.end(along(it), ((axis === 'x' ? (it.vx ?? 0) * sign : it.vy) ?? 0) * 1000);
    return PanResponder.create({
      onStartShouldSetPanResponder: () => atOnce && (latest.current.enabled ?? true),
      onMoveShouldSetPanResponder: starts,
      onMoveShouldSetPanResponderCapture: starts,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (_event, it) => drag.begin(axis === 'x' ? it.x0 : it.y0),
      onPanResponderMove: (_event, it) => drag.move(along(it)),
      onPanResponderRelease: end,
      onPanResponderTerminate: end,
    }).panHandlers;
  }, [native, axis, atOnce, sign, drag]);

  return { shown, derive: (to) => interpolate(sum, to), gesture, handlers };
}

/** A view that takes the drags of `pan`. */
export const Draggable = React.forwardRef<unknown, { pan: Pan; view: ComponentType<any>; [prop: string]: any }>(
  function Draggable({ pan, view: View, ...props }, ref) {
    const { GestureHandler } = getRnPrimitives();
    if (!pan.gesture || !GestureHandler) return <View ref={ref} {...pan.handlers} {...props} />;
    return (
      <GestureHandler.GestureDetector gesture={pan.gesture}>
        <View ref={ref} collapsable={false} {...props} />
      </GestureHandler.GestureDetector>
    );
  }
);
