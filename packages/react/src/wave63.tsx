'use client';

import * as React from 'react';
import { formatDurationMs } from '@monok-ui/core';

export interface DurationBadgeProps {
  ms: number;
  maxUnits?: number;
  compact?: boolean;
  className?: string;
}

export function DurationBadge({
  ms,
  maxUnits = 2,
  compact = true,
  className,
}: DurationBadgeProps): React.ReactElement {
  const safeTotal = Number.isFinite(ms) ? Math.max(0, Math.floor(Math.abs(ms))) : 0;
  return (
    <span
      data-scope="duration-badge"
      data-part="root"
      title={`${safeTotal.toLocaleString()} ms`}
      aria-label={`${formatDurationMs(ms, { maxUnits, compact })} (${safeTotal} milliseconds)`}
      className={className}
    >
      {formatDurationMs(ms, { maxUnits, compact })}
    </span>
  );
}
