import React, { useEffect, useMemo, useRef, type ReactNode } from 'react';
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
  /** The same, for a `translateX` that counts from the start of the line. */
  along: unknown;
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
    const mirrored = getDirection() < 0;
    return {
      value: value ?? initial,
      along: !mirrored
        ? (value ?? initial)
        : (value?.interpolate?.({ inputRange: [-1, 1], outputRange: [1, -1], extrapolate: 'extend' }) ?? -initial),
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

export interface PanHandlers {
  /** The drag starts once the finger has moved this way. */
  axis: 'x' | 'y';
  /** Leave out to take every drag along the axis. */
  shouldStart?: (gesture: RnPanGestureState) => boolean;
  onStart?: () => void;
  /** Distance from where the finger went down. Along x it grows towards the end of the line. */
  onMove: (distance: number, gesture: RnPanGestureState) => void;
  /** Speed is in pixels per second. */
  onEnd: (distance: number, speed: number) => void;
}

/** Follows a drag along one axis. A drag the other way stays with the scroll view around it. */
export function usePan(handlers: PanHandlers): Record<string, unknown> {
  const latest = useRef(handlers);
  latest.current = handlers;
  return useMemo(() => {
    const { PanResponder } = getRnPrimitives();
    if (!PanResponder) return {};
    const along = (it: RnPanGestureState) => (latest.current.axis === 'x' ? it.dx * getDirection() : it.dy);
    const across = (it: RnPanGestureState) => (latest.current.axis === 'x' ? it.dy : it.dx);
    const starts = (_event: unknown, it: RnPanGestureState) =>
      Math.abs(along(it)) > 6 &&
      Math.abs(along(it)) > Math.abs(across(it)) &&
      (latest.current.shouldStart?.(it) ?? true);
    const end = (_event: unknown, it: RnPanGestureState) =>
      latest.current.onEnd(along(it), ((latest.current.axis === 'x' ? (it.vx ?? 0) * getDirection() : it.vy) ?? 0) * 1000);
    return PanResponder.create({
      onMoveShouldSetPanResponder: starts,
      onMoveShouldSetPanResponderCapture: starts,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => latest.current.onStart?.(),
      onPanResponderMove: (_event, it) => latest.current.onMove(along(it), it),
      onPanResponderRelease: end,
      onPanResponderTerminate: end,
    }).panHandlers;
  }, []);
}
