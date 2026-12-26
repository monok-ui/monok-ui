import React from 'react';
import { formatDurationMs, maskEmail, maskLast4, maskSecret } from '@monok-ui/core';
import { getRnPrimitives } from './runtime.js';

export interface MaskedValueTextRNProps {
  value: string;
  kind?: 'last4' | 'email' | 'secret';
}

export function MaskedValueTextRN({
  value,
  kind = 'secret',
}: MaskedValueTextRNProps): React.ReactElement {
  const { Text } = getRnPrimitives();
  const masked = kind === 'last4' ? maskLast4(value) : kind === 'email' ? maskEmail(value) : maskSecret(value);
  return React.createElement(Text, { 'data-scope': 'rn-masked-value', 'data-kind': kind }, masked);
}

export interface DurationPillRNProps {
  ms: number;
  maxUnits?: number;
  compact?: boolean;
}

export function DurationPillRN({
  ms,
  maxUnits = 2,
  compact = true,
}: DurationPillRNProps): React.ReactElement {
  const { View, Text } = getRnPrimitives();
  return React.createElement(
    View,
    { 'data-scope': 'rn-duration-pill' },
    React.createElement(Text, null, formatDurationMs(ms, { maxUnits, compact }))
  );
}
