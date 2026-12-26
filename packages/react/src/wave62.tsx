'use client';

import * as React from 'react';
import { clampRatio, computeMeterStatus, serializeCsvRow } from '@monok-ui/core';

export interface CsvExportPreviewProps {
  cells: ReadonlyArray<string | number | boolean | null | undefined>;
  neutralizeFormulas?: boolean;
  className?: string;
}

export function CsvExportPreview({
  cells,
  neutralizeFormulas = true,
  className,
}: CsvExportPreviewProps): React.ReactElement {
  return (
    <code data-scope="csv-preview" data-part="root" className={className}>
      {serializeCsvRow(cells, { neutralizeFormulas })}
    </code>
  );
}

export interface QuotaRatioBarProps {
  label: string;
  value: number;
  min?: number;
  max?: number;
  low?: number;
  high?: number;
  optimum?: number;
  className?: string;
}

export function QuotaRatioBar({
  label,
  value,
  min = 0,
  max = 100,
  low,
  high,
  optimum,
  className,
}: QuotaRatioBarProps): React.ReactElement {
  const clamped = clampRatio({ value, min, max });
  const status = computeMeterStatus({ value, min, max, low, high, optimum });
  return (
    <div data-scope="quota-ratio" data-part="root" data-status={status} className={className}>
      <div
        role="meter"
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={clamped.value}
        data-part="track"
      >
        <div
          data-part="fill"
          style={{ '--mk-ratio-pct': `${clamped.percent}%` } as React.CSSProperties}
        />
      </div>
    </div>
  );
}
