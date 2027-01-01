'use client';

import * as React from 'react';
import { createInputMachine } from '@monok-ui/core';
import { connectTextarea, fitTextarea, onWidthChange } from '@monok-ui/dom';
import { toPartProps, partClass, useTheme } from './theme.js';
import { FieldLabel, FieldMessages } from './parts.js';
import { isShown, mergePartProps, useFormReset, useMergedRef } from '@monok-ui/adapters/react';
import { useMachine } from '@monok-ui/adapters/react';

export interface TextareaProps
  extends Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, 'value' | 'defaultValue' | 'children'> {
  /** Controlled text. */
  value?: string;
  /** Initial text when uncontrolled. */
  defaultValue?: string;
  /** Called with the new text on every change. */
  onValueChange?: (value: string) => void;
  /** Visible label, linked to the field. */
  label?: React.ReactNode;
  /** Help text below the field. */
  description?: React.ReactNode;
  /** Error text below the field. Also marks the field invalid. */
  error?: React.ReactNode;
  /** Marks the field invalid without an error message. */
  invalid?: boolean;
  /** Grows with its content. */
  autoResize?: boolean;
  /** Longest text allowed. Also shows how much of it is used. */
  maxLength?: number;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  {
    id,
    value,
    defaultValue,
    onValueChange,
    label,
    description,
    error,
    invalid,
    autoResize = true,
    rows,
    maxLength,
    className,
    style,
    name,
    placeholder,
    disabled,
    readOnly,
    required,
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
  const areaRef = React.useRef<HTMLTextAreaElement | null>(null);
  const mergedRef = useMergedRef(ref, areaRef);
  const [snapshot, send] = useMachine(createInputMachine, {
    value,
    defaultValue,
    disabled,
    readOnly,
    required,
    maxLength,
    invalid: invalid || isShown(error),
    onValueChange,
  });
  const parts = connectTextarea(controlId, snapshot, send, {
    name,
    placeholder,
    rows,
    maxLength,
    autoResize,
    hasLabel: isShown(label),
    hasDescription: isShown(description),
    hasError: isShown(error),
    invalid,
    required,
    ariaLabel,
    ariaLabelledBy,
    ariaDescribedBy,
  });
  const { value: _value, onInput, ...area } = toPartProps(parts.textarea);

  React.useEffect(() => {
    if (autoResize) fitTextarea(areaRef.current);
  }, [autoResize, snapshot.value]);
  React.useEffect(
    () => (autoResize ? onWidthChange(areaRef.current, () => fitTextarea(areaRef.current)) : undefined),
    [autoResize]
  );

  useFormReset(areaRef, () => {
    if (value === undefined) send({ type: 'SYNC_EXTERNAL', value: areaRef.current?.value ?? '' });
  });

  return (
    <div {...mergePartProps(toPartProps(parts.root, __mkTheme), { className })} style={style}>
      <FieldLabel parts={parts} label={label} />
      <textarea
        {...mergePartProps({ ...area, onChange: onInput }, rest)}
        // Uncontrolled fields stay native so form libraries can read and write them through the ref.
        {...(value !== undefined ? { value: snapshot.value } : { defaultValue })}
        ref={mergedRef}
      />
      <FieldMessages parts={parts} error={error} description={description} />
      {maxLength !== undefined ? (
        <span {...toPartProps(parts.count)}>
          {snapshot.value.length} / {maxLength}
        </span>
      ) : null}
    </div>
  );
});
