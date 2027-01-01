'use client';

import * as React from 'react';
import { connectSpinner, toReactProps, type SpinnerSize } from '@monok-ui/dom';
import { useMonokI18n } from './i18n.js';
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
  const { messages } = useMonokI18n();
  const resolvedLabel = label ?? messages.loading;
  const parts = connectSpinner({ label: resolvedLabel, size });

  return (
    <span
      {...mergePartProps(toReactProps(parts.root), rest)}
      className={className}
      style={style}
      ref={ref}
    >
      <span {...toReactProps(parts.ring)} />
      <span {...toReactProps(parts.label)}>{resolvedLabel}</span>
    </span>
  );
});
