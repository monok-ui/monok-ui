'use client';

import * as React from 'react';
import { connectSpinner, type SpinnerSize } from '@monok-ui/dom';
import { toPartProps, partClass, useTheme } from './theme.js';
import { mergePartProps } from '@monok-ui/adapters/react';

export type { SpinnerSize };

export interface SpinnerProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** Accessible label announcing what is loading. Defaults to the built-in loading message. */
  label?: string;
  /** Diameter preset for the spinner ring. */
  size?: SpinnerSize;
}

export const Spinner = React.forwardRef<HTMLSpanElement, SpinnerProps>(function Spinner(
  { label, size = 'md', className, style, ...rest },
  ref
) {
  const __mkTheme = useTheme();
  const { messages } = __mkTheme;
  const resolvedLabel = label ?? messages.loading;
  const parts = connectSpinner({ label: resolvedLabel, size });

  return (
    <span
      {...mergePartProps(toPartProps(parts.root, __mkTheme), { ...rest, className })}
      
      style={style}
      ref={ref}
    >
      <span {...toPartProps(parts.ring)} />
      <span {...toPartProps(parts.label)}>{resolvedLabel}</span>
    </span>
  );
});
