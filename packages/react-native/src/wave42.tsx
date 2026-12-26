import React from 'react';
import {
  formatStopwatchMs,
  type IdlePhase,
} from '@monok-ui/core';
import { getRnPrimitives } from './runtime.js';

export interface StopwatchReadoutProps {
  elapsedMs: number;
  running?: boolean;
  label?: string;
}

export function StopwatchReadout({
  elapsedMs,
  running = false,
  label = 'Elapsed time',
}: StopwatchReadoutProps): React.ReactElement {
  const { View, Text } = getRnPrimitives();
  return React.createElement(
    View,
    {
      accessibilityRole: 'timer',
      accessibilityLabel: label,
      'data-scope': 'stopwatch',
      'data-running': running ? 'true' : 'false',
    },
    React.createElement(Text, null, formatStopwatchMs(elapsedMs))
  );
}

export interface IdleWarningBannerProps {
  phase: IdlePhase;
  remainingSeconds?: number;
  onStayActive?: () => void;
}

export function IdleWarningBanner({
  phase,
  remainingSeconds = 0,
  onStayActive,
}: IdleWarningBannerProps): React.ReactElement | null {
  if (phase === 'active') return null;
  const { View, Text, Pressable } = getRnPrimitives();
  const message =
    phase === 'idle'
      ? 'Session timed out due to inactivity.'
      : `Session expires in ${Math.max(0, Math.ceil(remainingSeconds))}s`;

  return React.createElement(
    View,
    {
      accessibilityRole: phase === 'idle' ? 'alert' : 'summary',
      accessibilityLiveRegion: phase === 'idle' ? 'assertive' : 'polite',
      'data-scope': 'idle-banner',
      'data-phase': phase,
    },
    React.createElement(Text, null, message),
    React.createElement(
      Pressable,
      { accessibilityRole: 'button', onPress: onStayActive },
      React.createElement(Text, null, 'Stay signed in')
    )
  );
}

export interface TicketBoostBarProps {
  boosted: boolean;
  label?: string;
  onToggle?: () => void;
}

export function TicketBoostBar({
  boosted,
  label = 'Boost screen brightness for scanning',
  onToggle,
}: TicketBoostBarProps): React.ReactElement {
  const { View, Text, Pressable } = getRnPrimitives();
  return React.createElement(
    View,
    { 'data-scope': 'ticket-boost', 'data-boosted': boosted ? 'true' : 'false' },
    React.createElement(Text, null, label),
    React.createElement(
      Pressable,
      {
        accessibilityRole: 'switch',
        accessibilityState: { checked: boosted },
        onPress: onToggle,
      },
      React.createElement(Text, null, boosted ? 'Restore' : 'Boost')
    )
  );
}
