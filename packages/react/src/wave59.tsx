'use client';

import * as React from 'react';
import { computeBackoffDelayMs } from '@monok-ui/core';

export interface QueryParamBadgeProps {
  name: string;
  value: string;
  className?: string;
}

export function QueryParamBadge({
  name,
  value,
  className,
}: QueryParamBadgeProps): React.ReactElement {
  return (
    <span data-scope="query-param" data-part="root" className={className}>
      <span data-part="key">{name}=</span>
      <span data-part="value">{value}</span>
    </span>
  );
}

export interface RetryCountdownPillProps {
  attempt: number;
  baseMs?: number;
  maxMs?: number;
  className?: string;
}

export function RetryCountdownPill({
  attempt,
  baseMs = 1000,
  maxMs = 30_000,
  className,
}: RetryCountdownPillProps): React.ReactElement {
  const delaySec = (computeBackoffDelayMs({ attempt, baseMs, maxMs }) / 1000).toFixed(1);
  return (
    <span data-scope="retry-pill" data-part="root" role="status" className={className}>
      Retry in {delaySec}s
    </span>
  );
}
