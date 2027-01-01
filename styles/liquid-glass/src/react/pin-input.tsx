'use client';

import * as React from 'react';
import { createPinInputMachine } from '@monok-ui/core';
import { connectPinField } from '@monok-ui/dom';
import { toPartProps, partClass, useTheme } from './theme.js';
import { FieldLabel, FieldMessages } from './parts.js';
import { isShown, mergePartProps, useFormReset, useMergedRef } from '@monok-ui/adapters/react';
import { useMachine } from '@monok-ui/adapters/react';

export interface PinInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'value' | 'defaultValue' | 'type' | 'children'> {
  /** Number of characters. */
  length?: number;
  /** Controlled characters. */
  value?: string;
  /** Initial characters when uncontrolled. */
  defaultValue?: string;
  /** Called with the characters on every change. */
  onValueChange?: (value: string) => void;
  /** Called once all characters are filled in. */
  onComplete?: (value: string) => void;
  /** Accepts digits only, and opens the number keyboard on phones. */
  numericOnly?: boolean;
  /** Hides the characters. */
  mask?: boolean;
  /** Visible label, linked to the field. */
  label?: React.ReactNode;
  /** Help text below the field. */
  description?: React.ReactNode;
  /** Error text below the field. Also marks the field invalid. */
  error?: React.ReactNode;
  /** Marks the field invalid without an error message. */
  invalid?: boolean;
}

export const PinInput = React.forwardRef<HTMLInputElement, PinInputProps>(function PinInput(
  {
    id,
    length = 6,
    value,
    defaultValue,
    onValueChange,
    onComplete,
    numericOnly = true,
    mask,
    label,
    description,
    error,
    invalid,
    disabled,
    readOnly,
    required,
    name,
    className,
    style,
    onFocus,
    onBlur,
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
  const [focused, setFocused] = React.useState(false);
  const [snapshot, send] = useMachine(createPinInputMachine, {
    length,
    value,
    defaultValue,
    numericOnly,
    disabled,
    readOnly,
    onValueChange,
    onComplete,
  });
  const parts = connectPinField(
    controlId,
    snapshot,
    send,
    {
      name,
      numericOnly,
      mask,
      required,
      invalid,
      hasLabel: isShown(label),
      hasDescription: isShown(description),
      hasError: isShown(error),
      ariaLabel,
      ariaLabelledBy,
      ariaDescribedBy,
    },
    focused
  );
  const { onInput, ...input } = toPartProps(parts.input);

  useFormReset(inputRef, () => {
    if (value === undefined) send({ type: 'SYNC_EXTERNAL', value: defaultValue ?? '' });
  });

  return (
    <div {...mergePartProps(toPartProps(parts.root, __mkTheme), { className })} style={style}>
      <FieldLabel parts={parts} label={label} />
      <div {...toPartProps(parts.field)}>
        <input
          {...mergePartProps({ ...input, onChange: onInput }, rest)}
          onFocus={(event) => {
            setFocused(true);
            (input.onFocus as (event: React.FocusEvent) => void)(event);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
          ref={mergedRef}
        />
        {snapshot.cells.map((cell, index) => (
          <span key={index} {...toPartProps(parts.getCell(index))}>
            {cell && mask ? '•' : cell}
          </span>
        ))}
      </div>
      <FieldMessages parts={parts} error={error} description={description} />
    </div>
  );
});
