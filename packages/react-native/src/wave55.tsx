import React from 'react';
import { getRnPrimitives } from './runtime.js';

export interface KeyboardInsetSpacerViewProps {
  heightPx: number;
}

/**
 * React Native bottom spacer driven by `MonokKeyboardService`.
 */
export function KeyboardInsetSpacerView({
  heightPx,
}: KeyboardInsetSpacerViewProps): React.ReactElement {
  const { View } = getRnPrimitives();
  const safeHeight = Number.isFinite(heightPx) && heightPx > 0 ? Math.round(heightPx) : 0;
  return React.createElement(View, {
    accessible: false,
    'data-scope': 'rn-keyboard-spacer',
    'data-visible': safeHeight > 0 ? 'true' : 'false',
    style: { height: safeHeight },
  });
}

export type RnPermissionState =
  | 'granted'
  | 'denied'
  | 'not_determined'
  | 'restricted'
  | 'limited'
  | 'unavailable';

export interface PermissionStatusRowProps {
  capability: string;
  state: RnPermissionState;
  onOpenSettings?: () => void;
}

/**
 * Read-only permission status row pairing with `MonokPermissionStatusService`.
 */
export function PermissionStatusRow({
  capability,
  state,
  onOpenSettings,
}: PermissionStatusRowProps): React.ReactElement {
  const { View, Text, Pressable } = getRnPrimitives();
  const shouldOpenSettings = state === 'denied' || state === 'restricted';
  return React.createElement(
    View,
    {
      'data-scope': 'rn-permission-row',
      'data-state': state,
    },
    React.createElement(Text, null, capability),
    React.createElement(Text, null, state),
    shouldOpenSettings && onOpenSettings
      ? React.createElement(
          Pressable,
          { accessibilityRole: 'button', onPress: onOpenSettings },
          React.createElement(Text, null, 'Open Settings')
        )
      : null
  );
}

export interface StickyHeaderBarProps {
  title: string;
  elevated?: boolean;
}

export function StickyHeaderBar({
  title,
  elevated = false,
}: StickyHeaderBarProps): React.ReactElement {
  const { View, Text } = getRnPrimitives();
  return React.createElement(
    View,
    {
      accessibilityRole: 'header',
      'data-scope': 'rn-sticky-header',
      'data-elevated': elevated ? 'true' : 'false',
    },
    React.createElement(Text, null, title)
  );
}
