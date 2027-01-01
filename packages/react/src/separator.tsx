'use client';

import * as React from 'react';
import type { SeparatorOrientation } from '@monok-ui/core';
import { connectSeparator, toReactProps } from '@monok-ui/dom';
import { isShown, mergePartProps } from '@monok-ui/adapters/react';

export type { SeparatorOrientation };

export interface SeparatorProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Direction of the dividing line. */
  orientation?: SeparatorOrientation;
  /** Hides the line from screen readers when true. Set false to expose `role="separator"`. */
  decorative?: boolean;
  /** Optional text centered between the line segments. */
  label?: React.ReactNode;
}

export const Separator = React.forwardRef<HTMLDivElement, SeparatorProps>(function Separator(
  { orientation = 'horizontal', decorative = true, label, className, style, ...rest },
  ref
) {
  const hasLabel = isShown(label);
  const parts = connectSeparator({ orientation, decorative, hasLabel });

  return (
    <div
      {...mergePartProps(toReactProps(parts.root), rest)}
      className={className}
      style={style}
      ref={ref}
    >
      <span {...toReactProps(parts.line)} />
      {hasLabel ? (
        <>
          <span {...toReactProps(parts.label)}>{label}</span>
          <span {...toReactProps(parts.line)} />
        </>
      ) : null}
    </div>
  );
});
