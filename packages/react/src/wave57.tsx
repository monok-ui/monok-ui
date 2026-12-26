'use client';

import * as React from 'react';
import { computeQuotaPercent, formatBytes, type ByteStandard } from '@monok-ui/core';

export interface FileSizeLabelProps {
  bytes: number;
  standard?: ByteStandard;
  decimals?: number;
  className?: string;
}

export function FileSizeLabel({
  bytes,
  standard = 'iec',
  decimals = 1,
  className,
}: FileSizeLabelProps): React.ReactElement {
  return (
    <span data-scope="file-size" data-part="root" className={className}>
      {formatBytes(bytes, { standard, decimals })}
    </span>
  );
}

export interface StorageQuotaSummaryProps {
  label: string;
  usedBytes: number;
  totalBytes: number;
  standard?: ByteStandard;
  className?: string;
}

export function StorageQuotaSummary({
  label,
  usedBytes,
  totalBytes,
  standard = 'iec',
  className,
}: StorageQuotaSummaryProps): React.ReactElement {
  const pct = computeQuotaPercent(usedBytes, totalBytes);
  const style = { '--mk-quota-pct': `${pct}%` } as React.CSSProperties;

  return (
    <div data-scope="storage-quota" data-part="root" className={className}>
      <span>
        {label}: {formatBytes(usedBytes, { standard })} / {formatBytes(totalBytes, { standard })} ({pct}%)
      </span>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
        data-part="track"
      >
        <div data-part="fill" style={style} />
      </div>
    </div>
  );
}
