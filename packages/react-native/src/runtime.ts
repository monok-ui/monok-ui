import React, { type ComponentType } from 'react';
import type { SpringSpec } from '@monok-ui/tokens';

/**
 * Pluggable Haptics driver (e.g., expo-haptics or react-native-haptic-feedback).
 * Optional — degrades cleanly to no-op if the host app does not install haptics.
 */
export interface HapticsDriver {
  impactLight?: () => void;
  selection?: () => void;
  notificationSuccess?: () => void;
}

/**
 * Pluggable Motion driver:
 * - Zero-dependency default uses pure numeric spring snapshots / RN Animated.
 * - Full-power mode plugs in `react-native-reanimated` UI-thread worklets.
 */
export interface MotionDriver {
  name: string;
  onSpringTransition?: (params: {
    target: string;
    toValue: number;
    spring: SpringSpec['rn'];
  }) => void;
}

export interface RnBackHandler {
  addEventListener(eventName: 'hardwareBackPress', handler: () => boolean): { remove: () => void };
}

export interface RnPrimitives {
  View: ComponentType<any>;
  Text: ComponentType<any>;
  Pressable: ComponentType<any>;
  BackHandler: RnBackHandler;
  Platform: { OS: 'ios' | 'android' | 'web' };
}

let customPrimitives: RnPrimitives | null = null;

/**
 * Allows tests, Expo Web, or custom RN renderers to supply native primitives explicitly.
 */
export function setRnPrimitives(primitives: RnPrimitives | null): void {
  customPrimitives = primitives;
}

export function getRnPrimitives(): RnPrimitives {
  if (customPrimitives) return customPrimitives;

  // Fallback lightweight JSX intrinsics when invoked outside a bundled RN runtime
  const makeHost = (tag: string): ComponentType<any> =>
    function RnHostElement({ children, ...rest }: any) {
      return React.createElement(tag, rest, children);
    };

  return {
    View: makeHost('rn-view'),
    Text: makeHost('rn-text'),
    Pressable: makeHost('rn-pressable'),
    BackHandler: {
      addEventListener: () => ({ remove: () => {} }),
    },
    Platform: { OS: 'ios' },
  };
}

export const defaultMotionDriver: MotionDriver = {
  name: 'animated-fallback',
};
