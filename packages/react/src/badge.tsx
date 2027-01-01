'use client';

import * as React from 'react';
import { connectBadge, toReactProps, type BadgeTone } from '@monok-ui/dom';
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
  const parts = connectBadge({ tone });
  return (
    <span
      {...mergePartProps(toReactProps(parts.root), rest)}
      className={className}
      style={style}
      ref={ref}
    >
      {children}
    </span>
  );
});
