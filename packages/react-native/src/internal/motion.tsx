import React, { useEffect, useRef, type ReactNode } from 'react';
import type { SpringSpec } from '@monok-ui/tokens';
import type { NativeStyle } from '../design.js';
import { useMonokNative } from '../provider.js';
import { getRnPrimitives, type RnAnimatedValueLike } from '../runtime.js';

type Spring = SpringSpec['rn'];

/** `Animated.View`, or a plain view where there is no `Animated`. */
export function getAnimatedView() {
  const { Animated, View } = getRnPrimitives();
  return Animated?.View ?? View;
}

function moveTo(value: RnAnimatedValueLike, toValue: number, spring: Spring): void {
  const { Animated, Platform } = getRnPrimitives();
  Animated?.spring?.(value, { toValue, ...spring, useNativeDriver: Platform.OS !== 'web' }).start();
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
