'use client';

import * as React from 'react';
import { resolveSkeletonA11y } from '@monok-ui/core';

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
