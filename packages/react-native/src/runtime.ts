import React, { type ComponentType } from 'react';
import type { SpringSpec } from '@monok-ui/tokens';

/**
 * Pluggable Haptics driver (e.g., expo-haptics or shared `@monok-ui/rn-native` MonokNativeCore).
 */
export interface HapticsDriver {
  impactLight?: () => void;
  selection?: () => void;
  notificationSuccess?: () => void;
}

/**
 * Pluggable Motion driver:
 * - Zero-dependency default uses RN `Animated` values.
 * - Full-power mode plugs in `react-native-reanimated` UI-thread worklets.
 */
export interface MotionDriver {
  name: string;
  onDragFrame?: (params: { target: string; value: number }) => void;
  onSpringTransition?: (params: {
    target: string;
    toValue: number;
    spring: SpringSpec['rn'];
  }) => void;
}

export interface RnBackHandler {
  addEventListener(eventName: 'hardwareBackPress', handler: () => boolean): { remove: () => void };
}

export interface RnAnimatedValueLike {
  setValue(value: number): void;
  getValue?: () => number;
  interpolate?: (config: { inputRange: number[]; outputRange: Array<number | string>; extrapolate?: 'clamp' | 'extend' }) => unknown;
  stopAnimation?: (done?: (value: number) => void) => void;
  addListener?: (listener: (state: { value: number }) => void) => string;
  removeListener?: (id: string) => void;
}

export interface RnAnimatedLike {
  View: ComponentType<any>;
  Value: new (initial: number) => RnAnimatedValueLike;
  add?: (a: unknown, b: unknown) => RnAnimatedValueLike;
  event?: (mapping: unknown[], config: { useNativeDriver: boolean }) => unknown;
  spring?: (
    value: RnAnimatedValueLike,
    config: {
      toValue: number;
      damping?: number;
      stiffness?: number;
      mass?: number;
      useNativeDriver?: boolean;
    }
  ) => { start: (cb?: (result?: { finished: boolean }) => void) => void };
}

export interface RnPanGestureState {
  dx: number;
  dy: number;
  /** Speed in pixels per millisecond. */
  vx?: number;
  vy?: number;
  /** Where the finger went down, and where it is. */
  x0?: number;
  y0?: number;
  moveX?: number;
  moveY?: number;
}

export interface RnPanResponderLike {
  create(config: {
    onStartShouldSetPanResponder?: () => boolean;
    onMoveShouldSetPanResponder?: (_ev: unknown, gesture: RnPanGestureState) => boolean;
    onMoveShouldSetPanResponderCapture?: (_ev: unknown, gesture: RnPanGestureState) => boolean;
    onPanResponderTerminationRequest?: () => boolean;
    onPanResponderGrant?: (_ev: unknown, gesture: RnPanGestureState) => void;
    onPanResponderMove?: (_ev: unknown, gesture: RnPanGestureState) => void;
    onPanResponderRelease?: (_ev: unknown, gesture: RnPanGestureState) => void;
    onPanResponderTerminate?: (_ev: unknown, gesture: RnPanGestureState) => void;
  }): { panHandlers: Record<string, unknown> };
}

/** What is used of `react-native-gesture-handler`, in apps that have it. */
export interface RnGestureHandlerLike {
  GestureHandlerRootView: ComponentType<any>;
  GestureDetector: ComponentType<any>;
  usePanGesture: (config: Record<string, unknown>) => unknown;
}

export interface RnMeasurable {
  measureInWindow?: (callback: (x: number, y: number, width: number, height: number) => void) => void;
}

export interface RnKeyboard {
  addListener(
    event: string,
    handler: (event: { endCoordinates?: { height: number } }) => void
  ): { remove: () => void };
  dismiss?: () => void;
}

/** System settings that change how things look and move. */
export interface RnAccessibilityInfo {
  isReduceMotionEnabled?: () => Promise<boolean>;
  isReduceTransparencyEnabled?: () => Promise<boolean>;
  addEventListener?: (event: string, handler: (on: boolean) => void) => { remove: () => void } | undefined;
}

export interface RnPrimitives {
  View: ComponentType<any>;
  Text: ComponentType<any>;
  TextInput?: ComponentType<any>;
  Image?: ComponentType<any>;
  Pressable: ComponentType<any>;
  ScrollView?: ComponentType<any>;
  RefreshControl?: ComponentType<any>;
  Keyboard?: RnKeyboard;
  AccessibilityInfo?: RnAccessibilityInfo;
  Animated?: RnAnimatedLike;
  PanResponder?: RnPanResponderLike;
  /** Follows drags without JavaScript. Without it, `PanResponder` does. */
  GestureHandler?: RnGestureHandlerLike;
  BackHandler: RnBackHandler;
  Platform: { OS: 'ios' | 'android' | 'web' };
  I18nManager?: { isRTL?: boolean; getConstants?: () => { isRTL: boolean } };
}

/** 1 from left to right, -1 from right to left. `start` and `end` follow it, transforms and drags do not. */
export function getDirection(): 1 | -1 {
  const { I18nManager } = getRnPrimitives();
  return (I18nManager?.getConstants?.().isRTL ?? I18nManager?.isRTL) ? -1 : 1;
}

export class FallbackAnimatedValue implements RnAnimatedValueLike {
  private current: number;
  constructor(initial: number) {
    this.current = initial;
  }
  setValue(value: number): void {
    this.current = value;
  }
  getValue(): number {
    return this.current;
  }
}

function makeStableFallbackHost(tag: string): ComponentType<any> {
  const Component: ComponentType<any> = function MonokRnFallbackHost({
    children,
    ...rest
  }: { children?: React.ReactNode } & Record<string, unknown>) {
    return React.createElement(tag, rest, children);
  };
  Component.displayName = `MonokFallback(${tag})`;
  return Component;
}

/**
 * Stable module-scoped fallback hosts (NEVER allocated per render).
 * Used ONLY when invoked in a non-RN test/SSR environment without `react-native` installed.
 */
const FallbackView = makeStableFallbackHost('rn-view');
const FallbackText = makeStableFallbackHost('rn-text');
const FallbackTextInput = makeStableFallbackHost('rn-text-input');
const FallbackPressable = makeStableFallbackHost('rn-pressable');

const FALLBACK_ANIMATED: RnAnimatedLike = {
  View: FallbackView,
  Value: FallbackAnimatedValue,
  spring: (val, cfg) => ({
    start: (cb) => {
      val.setValue(cfg.toValue);
      cb?.();
    },
  }),
};

const FALLBACK_PAN_RESPONDER: RnPanResponderLike = {
  create: (config) => ({
    panHandlers: {
      __monokPanConfig: config,
    },
  }),
};

const FALLBACK_PRIMITIVES: RnPrimitives = {
  View: FallbackView,
  Text: FallbackText,
  TextInput: FallbackTextInput,
  Pressable: FallbackPressable,
  Animated: FALLBACK_ANIMATED,
  PanResponder: FALLBACK_PAN_RESPONDER,
  BackHandler: {
    addEventListener: () => ({ remove: () => {} }),
  },
  Platform: { OS: 'ios' },
};

let customPrimitives: RnPrimitives | null = null;
let resolvedNativePrimitives: RnPrimitives | null = null;
let nativeLoadAttempted = false;

declare const require: ((id: string) => any) | undefined;

/**
 * Optional. The call has to stand directly inside `try`, or a missing package stops the bundler. It runs
 * together with this module, because an error in a module that is loaded later is reported even when caught.
 */
function loadGestureHandler(): RnGestureHandlerLike | undefined {
  try {
    const found = require!('react-native-gesture-handler');
    return found.usePanGesture ? found : undefined;
  } catch {
    return undefined;
  }
}
const gestureHandler = loadGestureHandler();

function tryLoadRealReactNative(): RnPrimitives | null {
  if (nativeLoadAttempted) return resolvedNativePrimitives;
  nativeLoadAttempted = true;
  try {
    if (typeof require === 'function') {
      const rn = require('react-native');
      if (rn && rn.View && rn.Text && rn.Pressable) {
        resolvedNativePrimitives = {
          View: rn.View,
          Text: rn.Text,
          TextInput: rn.TextInput,
          Image: rn.Image,
          Pressable: rn.Pressable,
          ScrollView: rn.ScrollView,
          RefreshControl: rn.RefreshControl,
          Keyboard: rn.Keyboard,
          AccessibilityInfo: rn.AccessibilityInfo,
          Animated: rn.Animated,
          PanResponder: rn.PanResponder,
          GestureHandler: rn.Platform?.OS === 'web' ? undefined : gestureHandler,
          I18nManager: rn.I18nManager,
          BackHandler: rn.BackHandler ?? FALLBACK_PRIMITIVES.BackHandler,
          Platform: rn.Platform ?? FALLBACK_PRIMITIVES.Platform,
        };
        return resolvedNativePrimitives;
      }
    }
  } catch {
    // Non-RN runtime (e.g. Node unit tests); fall through to stable fallback primitives.
  }
  return null;
}

/**
 * Test/custom-renderer hook for injecting mock or Expo Web RN primitives.
 */
export function setRnPrimitives(primitives: RnPrimitives | null): void {
  customPrimitives = primitives;
}

/**
 * Returns stable React Native primitives:
 * 1. Explicit `setRnPrimitives(...)` injection (tests / custom renderers)
 * 2. Real `react-native` package in Metro / Expo Dev Client / RN apps
 * 3. Pre-allocated stable singleton fallbacks (never creates new component identities per render)
 */
export function getRnPrimitives(): RnPrimitives {
  if (customPrimitives) {
    return {
      ...FALLBACK_PRIMITIVES,
      ...customPrimitives,
      Animated: customPrimitives.Animated ?? {
        ...FALLBACK_ANIMATED,
        View: customPrimitives.View,
      },
      PanResponder: customPrimitives.PanResponder ?? FALLBACK_PAN_RESPONDER,
    };
  }
  return tryLoadRealReactNative() ?? FALLBACK_PRIMITIVES;
}

export const defaultMotionDriver: MotionDriver = {
  name: 'animated-native',
};
