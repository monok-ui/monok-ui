'use client';

import * as React from 'react';
import { createNumberFieldMachine } from '@monok-ui/core';
import { connectNumberInput } from '@monok-ui/dom';
import { toPartProps, partClass, useTheme } from './theme.js';
import { MinusIcon, PlusIcon } from './icons.js';
import { FieldLabel, FieldMessages } from './parts.js';
import { isShown, mergePartProps, useFormReset, useMergedRef } from '@monok-ui/adapters/react';
import { useMachine } from '@monok-ui/adapters/react';

export interface NumberInputProps
  extends Omit<
    React.InputHTMLAttributes<HTMLInputElement>,
    'value' | 'defaultValue' | 'min' | 'max' | 'step' | 'type' | 'children'
  > {
  /** Controlled number. `null` means empty. */
  value?: number | null;
  /** Initial number when uncontrolled. */
  defaultValue?: number | null;
  /** Called with the number after a step, on Enter, and when the field loses focus. */
  onValueChange?: (value: number | null) => void;
  /** Lowest number allowed. */
  min?: number;
  /** Highest number allowed. */
  max?: number;
  /** Size of one step. */
  step?: number;
  /** Character between the whole number and its decimals. */
  decimalSeparator?: string;
  /** Visible label, linked to the field. */
  label?: React.ReactNode;
  /** Help text below the field. */
  description?: React.ReactNode;
  /** Error text below the field. Also marks the field invalid. */
  error?: React.ReactNode;
  /** Marks the field invalid without an error message. */
  invalid?: boolean;
}

export const NumberInput = React.forwardRef<HTMLInputElement, NumberInputProps>(function NumberInput(
  {
    id,
    value,
    defaultValue,
    onValueChange,
    min,
    max,
    step,
    decimalSeparator,
    label,
    description,
    error,
    invalid,
    disabled,
    readOnly,
    required,
    name,
    placeholder,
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
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const mergedRef = useMergedRef(ref, inputRef);
  const __mkTheme = useTheme();
  const { messages } = __mkTheme;
  const [snapshot, send] = useMachine(createNumberFieldMachine, {
    value,
    defaultValue,
    min,
    max,
    step,
    decimalSeparator,
    disabled,
    readOnly,
    required,
    onValueChange,
  });
  const parts = connectNumberInput(controlId, snapshot, send, {
    name,
    placeholder,
    required,
    invalid,
    incrementLabel: messages.increase,
    decrementLabel: messages.decrease,
    hasLabel: isShown(label),
    hasDescription: isShown(description),
    hasError: isShown(error),
    ariaLabel,
    ariaLabelledBy,
    ariaDescribedBy,
  });
  const { onInput, ...input } = toPartProps(parts.input);

  useFormReset(inputRef, () => {
    if (value === undefined) send({ type: 'SYNC_EXTERNAL', value: defaultValue ?? null });
  });

  return (
    <div {...mergePartProps(toPartProps(parts.root, __mkTheme), { className })} style={style}>
      <FieldLabel parts={parts} label={label} />
      <div {...toPartProps(parts.field)}>
        <button {...toPartProps(parts.decrement)}>
          <MinusIcon />
        </button>
        <input {...mergePartProps({ ...input, onChange: onInput }, rest)} ref={mergedRef} />
        <button {...toPartProps(parts.increment)}>
          <PlusIcon />
        </button>
      </div>
      {parts.hiddenInput ? <input {...toPartProps(parts.hiddenInput)} /> : null}
      <FieldMessages parts={parts} error={error} description={description} />
    </div>
  );
});
