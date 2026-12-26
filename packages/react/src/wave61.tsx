'use client';

import * as React from 'react';
import { computePageSlice } from '@monok-ui/core';

export interface PageSliceReadoutProps {
  total: number;
  page: number;
  pageSize: number;
  className?: string;
}

export function PageSliceReadout({
  total,
  page,
  pageSize,
  className,
}: PageSliceReadoutProps): React.ReactElement {
  const slice = computePageSlice({ total, page, pageSize });
  const label =
    slice.rangeEnd === 0 ? '0 of 0' : `${slice.rangeStart}–${slice.rangeEnd} of ${total}`;
  return (
    <span data-scope="page-slice" data-part="root" className={className}>
      {label}
    </span>
  );
}
