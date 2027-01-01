'use client';

import * as React from 'react';
import { connectSkeleton, type SkeletonShape } from '@monok-ui/dom';
import { toPartProps, partClass, useTheme } from './theme.js';
import { mergePartProps } from '@monok-ui/adapters/react';

export type { SkeletonShape };

export interface SkeletonProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Placeholder geometry: text lines, a circle, or a rectangle. */
  shape?: SkeletonShape;
  /** Number of bars rendered when `shape` is `text`. */
  lines?: number;
  /** Custom width for the placeholder. */
  width?: number | string;
  /** Custom height for the placeholder. */
  height?: number | string;
}

export const Skeleton = React.forwardRef<HTMLDivElement, SkeletonProps>(function Skeleton(
  { shape = 'rect', lines = 1, width, height, className, style, ...rest },
  ref
) {
  const __mkTheme = useTheme();
  const parts = connectSkeleton({ shape, lines });
  const sizeStyle: React.CSSProperties = {
    ...(width !== undefined ? { inlineSize: typeof width === 'number' ? `${width}px` : width } : null),
    ...(height !== undefined ? { blockSize: typeof height === 'number' ? `${height}px` : height } : null),
    ...style,
  };

  return (
    <div
      {...mergePartProps(toPartProps(parts.root, __mkTheme), { ...rest, className })}
      
      style={sizeStyle}
      ref={ref}
    >
      {parts.lineCount > 1
        ? Array.from({ length: parts.lineCount }, (_, index) => (
            <span key={index} {...toPartProps(parts.line)} />
          ))
        : null}
    </div>
  );
});
