'use client';

import * as React from 'react';
import { parseByteRangeHeader, resolveProgressLabel } from '@monok-ui/core';

export interface ProgressStatusBarProps {
  label: string;
  value?: number | null;
  min?: number;
  max?: number;
  indeterminate?: boolean;
  unit?: string;
  className?: string;
}

export function ProgressStatusBar({
  label,
  value,
  min = 0,
  max = 100,
  indeterminate = false,
  unit = '%',
  className,
}: ProgressStatusBarProps): React.ReactElement {
  const s = resolveProgressLabel({ value, min, max, indeterminate, unit });
  return (
    <div data-scope="progress-label" data-part="root" data-indeterminate={s.indeterminate ? 'true' : 'false'} className={className}>
      <div data-scope="progress-label" data-part="header">
        <span data-scope="progress-label" data-part="label">{label}</span>
        {s.ariaValueText ? <span data-scope="progress-label" data-part="value">{s.ariaValueText}</span> : null}
      </div>
      <div
        role={s.role}
        aria-label={label}
        aria-valuenow={s.ariaValueNow}
        aria-valuemin={s.ariaValueMin}
        aria-valuemax={s.ariaValueMax}
        aria-valuetext={s.ariaValueText}
        data-scope="progress-label"
        data-part="track"
      >
        <div
          data-scope="progress-label"
          data-part="fill"
          style={s.percent !== null ? { inlineSize: `${s.percent}%` } : undefined}
        />
      </div>
    </div>
  );
}

export interface RangeHeaderBadgeProps {
  header: string;
  totalLength: number;
  className?: string;
}

export function RangeHeaderBadge({
  header,
  totalLength,
  className,
}: RangeHeaderBadgeProps): React.ReactElement {
  const resolved = parseByteRangeHeader(header, totalLength);
  return (
    <span
      data-scope="range-header"
      data-part="root"
      data-valid={resolved ? 'true' : 'false'}
      className={className}
    >
      {resolved ? resolved.contentRange : '416 Range Not Satisfiable'}
    </span>
  );
}
