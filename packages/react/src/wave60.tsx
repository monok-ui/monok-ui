'use client';

import * as React from 'react';
import { maskEmail, maskLast4, maskSecret } from '@monok-ui/core';

export type MaskKind = 'last4' | 'email' | 'secret';

export interface MaskedValueTextProps {
  value: string;
  kind?: MaskKind;
  revealed?: boolean;
  className?: string;
}

export function MaskedValueText({
  value,
  kind = 'secret',
  revealed = false,
  className,
}: MaskedValueTextProps): React.ReactElement {
  const display = revealed
    ? value
    : kind === 'last4'
      ? maskLast4(value)
      : kind === 'email'
        ? maskEmail(value)
        : maskSecret(value);
  return (
    <span data-scope="masked-value" data-part="root" data-kind={kind} className={className}>
      {display}
    </span>
  );
}

export interface QueueStatusPillProps {
  completedCount: number;
  totalCount: number;
  failedCount?: number;
  className?: string;
}

export function QueueStatusPill({
  completedCount,
  totalCount,
  failedCount = 0,
  className,
}: QueueStatusPillProps): React.ReactElement {
  return (
    <span
      data-scope="queue-status"
      data-part="root"
      data-has-failures={failedCount > 0 ? 'true' : 'false'}
      role="status"
      className={className}
    >
      {completedCount}/{totalCount} done{failedCount > 0 ? ` · ${failedCount} failed` : ''}
    </span>
  );
}
