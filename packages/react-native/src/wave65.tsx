import React from 'react';
import { formatDurationMs, maskEmail, maskLast4, maskSecret, parseSemver2 } from '@monok-ui/core';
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

export interface SemverBadgeRNProps {
  version: string;
}

export function SemverBadgeRN({ version }: SemverBadgeRNProps): React.ReactElement {
  const { View, Text } = getRnPrimitives();
  const parsed = parseSemver2(version);
  const label = parsed
    ? `${parsed.core}${parsed.isPrerelease ? `-${parsed.prerelease.join('.')}` : ''}`
    : version;
  return React.createElement(
    View,
    { 'data-scope': 'rn-semver-badge', 'data-prerelease': parsed?.isPrerelease ? 'true' : 'false' },
    React.createElement(Text, null, label)
  );
}
