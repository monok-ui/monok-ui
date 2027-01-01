'use client';

import * as React from 'react';
import { createInputMachine } from '@monok-ui/core';
import { createInputControl, toReactProps } from '@monok-ui/dom';
import { useMonokI18n } from './i18n.js';
import { FieldMessages } from './internal/parts.js';
import { isShown, mergePartProps, useFormReset, useMergedRef } from '@monok-ui/adapters/react';
import { useMachine } from './use-machine.js';

export interface InputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'value' | 'defaultValue' | 'size' | 'prefix'> {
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
  /** Shows a clear button once the field has text. Escape clears it too. */
  clearable?: boolean;
  /** Text of the clear button. */
  clearLabel?: React.ReactNode;
  /** Called after the clear button empties the field. */
  onClear?: () => void;
  /** Content before the text, such as an icon. */
  startSlot?: React.ReactNode;
  /** Content after the text, such as a unit. */
  endSlot?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    id,
    value,
    defaultValue,
    onValueChange,
    label,
    description,
    error,
    invalid,
    clearable,
    clearLabel,
    onClear,
    startSlot,
    endSlot,
    className,
    style,
    type = 'text',
    name,
    placeholder,
    disabled,
    readOnly,
    required,
    maxLength,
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
  const latestOnClear = React.useRef(onClear);
  latestOnClear.current = onClear;
  const { messages } = useMonokI18n();
  const [snapshot, send] = useMachine(createInputMachine, {
    value,
    defaultValue,
    disabled,
    readOnly,
    required,
    maxLength,
    clearable,
    invalid: invalid || isShown(error),
    onValueChange,
  });
  const control = React.useMemo(
    () =>
      createInputControl({
        id: controlId,
        send,
        getInput: () => inputRef.current,
        onClear: () => latestOnClear.current?.(),
      }),
    [controlId, send]
  );
  const parts = control.connect(snapshot, {
    name,
    type,
    placeholder,
    hasDescription: isShown(description),
    hasError: isShown(error),
    ariaLabel,
    ariaLabelledBy,
    ariaDescribedBy,
  });
  const { value: _value, onInput, ...input } = toReactProps(parts.input);

  useFormReset(inputRef, () => {
    if (value === undefined) send({ type: 'SYNC_EXTERNAL', value: inputRef.current?.value ?? '' });
  });

  return (
    <div {...toReactProps(parts.root)} className={className} style={style}>
      {isShown(label) ? <label {...toReactProps(parts.label)}>{label}</label> : null}
      <div {...toReactProps(parts.field)}>
        {startSlot ? <span data-scope="input" data-part="slot">{startSlot}</span> : null}
        <input
          {...mergePartProps({ ...input, maxLength, onChange: onInput }, rest)}
          // Uncontrolled fields stay native so form libraries can read and write them through the ref.
          {...(value !== undefined ? { value: snapshot.value } : { defaultValue })}
          ref={mergedRef}
        />
        {snapshot.showClear ? (
          <button {...toReactProps(parts.clearTrigger)}>{clearLabel ?? messages.clear}</button>
        ) : null}
        {endSlot ? <span data-scope="input" data-part="slot">{endSlot}</span> : null}
      </div>
      <FieldMessages parts={parts} error={error} description={description} />
    </div>
  );
});
