import React from 'react';
import { getRnPrimitives } from './runtime.js';

export interface DeviceInfoCardProps {
  brand: string;
  model: string;
  osName: string;
  osVersion: string;
  formFactor?: string;
  isEmulator?: boolean;
}

/**
 * React Native diagnostics card driven by `MonokDeviceInfoService`.
 */
export function DeviceInfoCard({
  brand,
  model,
  osName,
  osVersion,
  formFactor = 'phone',
  isEmulator = false,
}: DeviceInfoCardProps): React.ReactElement {
  const { View, Text } = getRnPrimitives();
  return React.createElement(
    View,
    {
      accessibilityRole: 'summary',
      'data-scope': 'device-info-card',
      'data-form-factor': formFactor,
      'data-emulator': isEmulator ? 'true' : 'false',
    },
    React.createElement(Text, null, `${brand} ${model}`),
    React.createElement(Text, null, `${osName} ${osVersion} · ${formFactor}${isEmulator ? ' (Simulator)' : ''}`)
  );
}

export interface QuotaNoticeRowProps {
  label: string;
  usageText: string;
  onUpgrade?: () => void;
}

export function QuotaNoticeRow({
  label,
  usageText,
  onUpgrade,
}: QuotaNoticeRowProps): React.ReactElement {
  const { View, Text, Pressable } = getRnPrimitives();
  return React.createElement(
    View,
    { 'data-scope': 'quota-notice-row' },
    React.createElement(Text, null, label),
    React.createElement(Text, null, usageText),
    onUpgrade
      ? React.createElement(
          Pressable,
          { accessibilityRole: 'button', onPress: onUpgrade },
          React.createElement(Text, null, 'Upgrade')
        )
      : null
  );
}

export interface StepsIndicatorBarProps {
  step: number;
  count: number;
  percent: number;
}

export function StepsIndicatorBar({
  step,
  count,
  percent,
}: StepsIndicatorBarProps): React.ReactElement {
  const { View, Text } = getRnPrimitives();
  const safePercent = Number.isFinite(percent) ? Math.min(100, Math.max(0, Math.round(percent))) : 0;
  return React.createElement(
    View,
    {
      accessibilityRole: 'progressbar',
      accessibilityValue: { min: 0, max: 100, now: safePercent },
      'data-scope': 'steps-indicator-bar',
    },
    React.createElement(Text, null, `Step ${Math.max(1, step + 1)} of ${Math.max(1, count)} (${safePercent}%)`)
  );
}
