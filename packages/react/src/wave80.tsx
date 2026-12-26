'use client';

import * as React from 'react';
import { formatObjectPosition, type FocalPoint } from '@monok-ui/core';

export interface FocalFrameProps {
  focal?: FocalPoint;
  aspectRatio?: string;
  children?: React.ReactNode;
  className?: string;
}

export function FocalFrame({
  focal = { x: 0.5, y: 0.5 },
  aspectRatio = '16 / 9',
  children,
  className,
}: FocalFrameProps): React.ReactElement {
  const pos = formatObjectPosition(focal);
  return (
    <div
      data-scope="aspect-crop"
      data-part="root"
      data-object-position={pos}
      style={{ aspectRatio }}
      className={className}
    >
      {children}
    </div>
  );
}
