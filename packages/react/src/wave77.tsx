'use client';

import * as React from 'react';
import { negotiateContentEncoding, resolveSkeletonA11y } from '@monok-ui/core';

export interface SkeletonBlockProps {
  decorative?: boolean;
  label?: string;
  className?: string;
}

export function SkeletonBlock({
  decorative = true,
  label,
  className,
}: SkeletonBlockProps): React.ReactElement {
  const a11y = resolveSkeletonA11y({ decorative, label });
  return (
    <div
      role={a11y.role}
      aria-busy={a11y.ariaBusy}
      aria-hidden={a11y.ariaHidden}
      aria-label={a11y.ariaLabel}
      data-scope="skeleton-a11y"
      data-part="root"
      data-decorative={a11y.decorative ? 'true' : 'false'}
      className={className}
    />
  );
}

export interface EncodingBadgeProps {
  acceptEncoding: string;
  supported?: readonly string[];
  className?: string;
}

export function EncodingBadge({
  acceptEncoding,
  supported = ['br', 'gzip', 'identity'],
  className,
}: EncodingBadgeProps): React.ReactElement {
  const chosen = negotiateContentEncoding(acceptEncoding, supported);
  return (
    <span
      data-scope="content-encoding"
      data-part="root"
      data-encoding={chosen ?? 'none'}
      className={className}
    >
      {chosen ?? '406 Not Acceptable'}
    </span>
  );
}
