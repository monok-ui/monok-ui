'use client';

import * as React from 'react';
import { formatDurationMs, resolveSafeRedirect } from '@monok-ui/core';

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

export interface SafeRedirectLinkProps extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
  to: string | null | undefined;
  fallback?: string;
}

export function SafeRedirectLink({
  to,
  fallback = '/',
  children,
  ...rest
}: SafeRedirectLinkProps): React.ReactElement {
  return (
    <a data-scope="safe-link" data-part="root" href={resolveSafeRedirect(to, fallback)} {...rest}>
      {children}
    </a>
  );
}
