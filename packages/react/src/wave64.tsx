'use client';

import * as React from 'react';
import { extractInitials, pickAvatarToneIndex, validateEnvKey } from '@monok-ui/core';

export interface InitialsChipProps {
  name: string;
  buckets?: number;
  className?: string;
}

export function InitialsChip({
  name,
  buckets = 6,
  className,
}: InitialsChipProps): React.ReactElement {
  return (
    <span
      data-scope="initials-chip"
      data-part="root"
      data-tone={pickAvatarToneIndex(name, buckets)}
      aria-label={name}
      className={className}
    >
      {extractInitials(name)}
    </span>
  );
}

export interface EnvKeyStatusBadgeProps {
  envKey: string;
  className?: string;
}

export function EnvKeyStatusBadge({
  envKey,
  className,
}: EnvKeyStatusBadgeProps): React.ReactElement {
  const check = validateEnvKey(envKey);
  const state = !check.isValid ? 'invalid' : check.isRisky ? 'risky' : 'valid';
  const suffix = !check.isValid ? ` (${check.reason})` : check.isRisky ? ' (risky)' : '';
  return (
    <span data-scope="env-key-badge" data-part="root" data-state={state} className={className}>
      {check.normalizedKey || '(empty)'}
      {suffix}
    </span>
  );
}
