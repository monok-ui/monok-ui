'use client';

import * as React from 'react';
import { computeProgressCircle, type ProgressCircleInput } from '@monok-ui/core';

export interface ProgressCircleComponentProps extends ProgressCircleInput {
  ariaLabel?: string;
  className?: string;
}

/**
 * Single scalar non-chart circular `role="progressbar"` ring indicator (`Ark UI` / `HeroUI`).
 */
export function ProgressCircle({
  ariaLabel = 'Progress',
  className,
  sizePx = 40,
  strokeWidthPx = 4,
  ...rest
}: ProgressCircleComponentProps): React.ReactElement {
  const g = computeProgressCircle({ ...rest, sizePx, strokeWidthPx });
  const size = Math.max(12, Number.isFinite(sizePx) ? sizePx : 40);
  const stroke = Math.max(1, Number.isFinite(strokeWidthPx) ? strokeWidthPx : 4);

  return (
    <svg
      role={g.role}
      aria-label={ariaLabel}
      aria-valuemin={g.min}
      aria-valuemax={g.max}
      aria-valuenow={g.valueNow}
      data-scope="progress-circle"
      data-part="root"
      data-indeterminate={g.indeterminate ? 'true' : undefined}
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className={className}
    >
      <circle
        data-part="track"
        cx={g.center}
        cy={g.center}
        r={g.radius}
        fill="none"
        strokeWidth={stroke}
      />
      <circle
        data-part="range"
        cx={g.center}
        cy={g.center}
        r={g.radius}
        fill="none"
        strokeWidth={stroke}
        strokeDasharray={g.circumference}
        strokeDashoffset={g.strokeDashoffset}
        strokeLinecap="round"
        transform={`rotate(-90 ${g.center} ${g.center})`}
      />
    </svg>
  );
}
