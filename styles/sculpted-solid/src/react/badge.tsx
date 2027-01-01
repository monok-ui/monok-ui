'use client';

import * as React from 'react';
import { connectBadge, type BadgeTone } from '@monok-ui/dom';
import { toPartProps, partClass, useTheme } from './theme.js';
import { mergePartProps } from '@monok-ui/adapters/react';

export type { BadgeTone };

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Color tone that communicates the status. */
  tone?: BadgeTone;
}

export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(function Badge(
  { tone = 'neutral', className, style, children, ...rest },
  ref
) {
  const __mkTheme = useTheme();
  const parts = connectBadge({ tone });
  return (
    <span
      {...mergePartProps(toPartProps(parts.root, __mkTheme), { ...rest, className })}
      
      style={style}
      ref={ref}
    >
      {children}
    </span>
  );
});
