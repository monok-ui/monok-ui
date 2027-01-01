'use client';

import * as React from 'react';
import { connectProgress, toReactProps } from '@monok-ui/dom';
import { isShown, mergePartProps } from '@monok-ui/adapters/react';

export interface ProgressProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Current value. Leave unset or null for an indeterminate bar. */
  value?: number | null;
  /** Lowest value in the range. */
  min?: number;
  /** Highest value in the range. */
  max?: number;
  /** Visible label linked to the progress bar. */
  label?: React.ReactNode;
  /** Text shown next to the label and read instead of the bare number. */
  valueText?: string;
}

export const Progress = React.forwardRef<HTMLDivElement, ProgressProps>(function Progress(
  {
    id,
    value,
    min = 0,
    max = 100,
    label,
    valueText,
    className,
    style,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledBy,
    'aria-describedby': ariaDescribedBy,
    ...rest
  },
  ref
) {
  const generatedId = React.useId();
  const controlId = id ?? generatedId;
  const hasLabel = isShown(label);
  const parts = connectProgress({
    id: controlId,
    value,
    min,
    max,
    hasLabel,
    valueText,
    ariaLabel,
    ariaLabelledBy,
    ariaDescribedBy,
  });
  const shownValue = parts.indeterminate ? null : valueText;

  return (
    <div
      {...mergePartProps(toReactProps(parts.root), rest)}
      className={className}
      style={style}
      ref={ref}
    >
      {hasLabel || isShown(shownValue) ? (
        <div {...toReactProps(parts.header)}>
          {hasLabel ? <span {...toReactProps(parts.label)}>{label}</span> : null}
          {isShown(shownValue) ? <span {...toReactProps(parts.value)}>{shownValue}</span> : null}
        </div>
      ) : null}
      <div {...toReactProps(parts.track)}>
        <div
          {...toReactProps(parts.indicator)}
          style={parts.indeterminate ? undefined : { inlineSize: `${parts.percent ?? 0}%` }}
        />
      </div>
    </div>
  );
});
