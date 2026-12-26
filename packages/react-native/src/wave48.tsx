import React from 'react';
import { getRnPrimitives } from './runtime.js';

export interface BatteryNoticeBannerProps {
  levelPercent: number | null;
  isLowBattery: boolean;
  isCharging?: boolean;
  onEnableSaver?: () => void;
}

/**
 * Low-battery alert banner driven by `MonokBatteryService` snapshot.
 */
export function BatteryNoticeBanner({
  levelPercent,
  isLowBattery,
  isCharging = false,
  onEnableSaver,
}: BatteryNoticeBannerProps): React.ReactElement | null {
  if (!isLowBattery || isCharging) return null;
  const { View, Text, Pressable } = getRnPrimitives();
  const label =
    levelPercent !== null && Number.isFinite(levelPercent)
      ? `Low battery (${Math.max(0, Math.min(100, Math.round(levelPercent)))}%). Motion effects paused.`
      : 'Low battery detected. Motion effects paused.';

  return React.createElement(
    View,
    {
      accessibilityRole: 'alert',
      accessibilityLiveRegion: 'polite',
      'data-scope': 'battery-banner',
    },
    React.createElement(Text, null, label),
    onEnableSaver
      ? React.createElement(
          Pressable,
          { accessibilityRole: 'button', onPress: onEnableSaver },
          React.createElement(Text, null, 'Dim display')
        )
      : null
  );
}

export interface AppVersionBadgeProps {
  appVersion: string;
  buildNumber?: string;
  installChannel?: string;
}

/**
 * Compact app-metadata badge driven by `MonokAppMetaService`.
 */
export function AppVersionBadge({
  appVersion,
  buildNumber,
  installChannel,
}: AppVersionBadgeProps): React.ReactElement {
  const { View, Text } = getRnPrimitives();
  const parts = [`v${appVersion}`];
  if (buildNumber) parts.push(`(${buildNumber})`);
  if (installChannel && installChannel !== 'unknown') parts.push(`· ${installChannel}`);
  return React.createElement(
    View,
    {
      accessibilityRole: 'text',
      'data-scope': 'app-version-badge',
      'data-channel': installChannel ?? 'unknown',
    },
    React.createElement(Text, null, parts.join(' '))
  );
}

export interface QrPassCardProps {
  title: string;
  remainingSeconds?: number;
  brightnessBoosted?: boolean;
  onToggleBoost?: () => void;
  onRefresh?: () => void;
  children?: React.ReactNode;
}

/**
 * React Native pass/QR verification card pairing optional `MonokBrightnessService` boost with TTL expiry.
 */
export function QrPassCard({
  title,
  remainingSeconds = 0,
  brightnessBoosted = false,
  onToggleBoost,
  onRefresh,
  children,
}: QrPassCardProps): React.ReactElement {
  const { View, Text, Pressable } = getRnPrimitives();
  return React.createElement(
    View,
    {
      'data-scope': 'qr-pass-card',
      'data-boosted': brightnessBoosted ? 'true' : 'false',
    },
    React.createElement(Text, null, title),
    remainingSeconds > 0
      ? React.createElement(Text, null, `${Math.ceil(remainingSeconds)}s left`)
      : null,
    children ?? null,
    onToggleBoost
      ? React.createElement(
          Pressable,
          {
            accessibilityRole: 'switch',
            accessibilityState: { checked: brightnessBoosted },
            onPress: onToggleBoost,
          },
          React.createElement(Text, null, brightnessBoosted ? 'Restore brightness' : 'Boost brightness')
        )
      : null,
    onRefresh
      ? React.createElement(
          Pressable,
          { accessibilityRole: 'button', onPress: onRefresh },
          React.createElement(Text, null, 'Refresh code')
        )
      : null
  );
}
