'use client';

import * as React from 'react';
import { connectScrollEdge, SCROLL_EDGE_LAYERS } from '@monok-ui/dom';
import { toPartProps, partClass, useTheme } from './theme.js';
import { mergePartProps } from '@monok-ui/adapters/react';

export interface ScrollEdgeProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Edge that the content softens towards. */
  side?: 'top' | 'bottom';
  /** How far it reaches, in pixels or as a CSS length. */
  size?: number | string;
}

/** Softens what scrolls under a floating bar. Put it last in the scrolling area. */
export const ScrollEdge = React.forwardRef<HTMLDivElement, ScrollEdgeProps>(function ScrollEdge(
  { side = 'top', size = 96, style, ...rest },
  ref
) {
  const __mkTheme = useTheme();
  const parts = connectScrollEdge({ side, size });
  return (
    <div
      {...mergePartProps(toPartProps(parts.root, __mkTheme), rest)}
      style={{ '--mk-glass-edge-size': parts.size, ...style } as React.CSSProperties}
      ref={ref}
    >
      {SCROLL_EDGE_LAYERS.map(([blur, reach]) => (
        <span
          key={blur}
          {...toPartProps(parts.getLayer())}
          style={{ '--mk-glass-edge-blur': `${blur}px`, '--mk-glass-edge-reach': `${reach}%` } as React.CSSProperties}
        />
      ))}
    </div>
  );
});
