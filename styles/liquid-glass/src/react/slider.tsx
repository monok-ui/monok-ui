'use client';

import * as React from 'react';
import { createSliderMachine } from '@monok-ui/core';
import { connectSliderField } from '@monok-ui/dom';
import { toPartProps, partClass, useTheme } from './theme.js';
import { FieldLabel, FieldMessages } from './parts.js';
import { isShown, mergePartProps, useFormReset, useMergedRef } from '@monok-ui/adapters/react';
import { useMachine } from '@monok-ui/adapters/react';

export interface SliderProps
  extends Omit<
    React.InputHTMLAttributes<HTMLInputElement>,
    'value' | 'defaultValue' | 'min' | 'max' | 'step' | 'type' | 'children'
  > {
  /** Controlled value. */
  value?: number;
  /** Initial value when uncontrolled. Defaults to `min`. */
  defaultValue?: number;
  /** Called while the value changes. */
  onValueChange?: (value: number) => void;
  /** Called once when the user lets go. */
  onValueCommit?: (value: number) => void;
  /** Lowest value. */
  min?: number;
  /** Highest value. */
  max?: number;
  /** Size of one step. */
  step?: number;
  /** Visible label, linked to the slider. */
  label?: React.ReactNode;
  /** Help text below the slider. */
  description?: React.ReactNode;
  /** Shows the value next to the label. */
  showValue?: boolean;
  /** Text of the value, on screen and for screen readers. */
  formatValue?: (value: number) => string;
  /** Keeps the value visible but fixed. */
  readOnly?: boolean;
}

export const Slider = React.forwardRef<HTMLInputElement, SliderProps>(function Slider(
  {
    id,
    value,
    defaultValue,
    onValueChange,
    onValueCommit,
    min = 0,
    max = 100,
    step = 1,
    label,
    description,
    showValue = false,
    formatValue,
    disabled,
    readOnly,
    name,
    className,
    style,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledBy,
    'aria-describedby': ariaDescribedBy,
    ...rest
  },
  ref
) {
  const __mkTheme = useTheme();
  const generatedId = React.useId();
  const controlId = id ?? generatedId;
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const mergedRef = useMergedRef(ref, inputRef);
  const [snapshot, send, machine] = useMachine(createSliderMachine, {
    value,
    defaultValue,
    min,
    max,
    step,
    disabled,
    readOnly,
    onValueChange,
    onValueCommit,
  });
  const text = formatValue?.(snapshot.value);
  const parts = connectSliderField(controlId, snapshot, send, {
    name,
    valueText: text,
    hasLabel: isShown(label),
    hasDescription: isShown(description),
    ariaLabel,
    ariaLabelledBy,
    ariaDescribedBy,
  });
  const { onInput, onChange: commit, ...input } = toPartProps(parts.input);

  // React's `onChange` is the browser's `input` event, so the end of a drag needs its own listener.
  const latestCommit = React.useRef(commit as (event: Event) => void);
  React.useEffect(() => {
    latestCommit.current = commit as (event: Event) => void;
  });
  React.useEffect(() => {
    const element = inputRef.current;
    const listener = (event: Event) => latestCommit.current(event);
    element?.addEventListener('change', listener);
    return () => element?.removeEventListener('change', listener);
  }, []);

  useFormReset(inputRef, () => {
    if (value === undefined) send({ type: 'SYNC_EXTERNAL', value: defaultValue ?? min });
    if (inputRef.current) inputRef.current.value = String(machine.getSnapshot().value);
  });

  return (
    <div {...mergePartProps(toPartProps(parts.root, __mkTheme), { className })} style={style}>
      {isShown(label) || showValue ? (
        <div {...toPartProps(parts.header)}>
          <FieldLabel parts={parts} label={label} />
          {showValue ? <span {...toPartProps(parts.value)}>{text ?? snapshot.value}</span> : null}
        </div>
      ) : null}
      <input
        {...mergePartProps({ ...input, onChange: onInput }, rest)}
        style={{ '--mk-glass-slider-ratio': parts.ratio } as React.CSSProperties}
        ref={mergedRef}
      />
      <FieldMessages parts={parts} error={null} description={description} />
    </div>
  );
});
