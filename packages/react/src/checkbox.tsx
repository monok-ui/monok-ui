'use client';

import * as React from 'react';
import { createCheckboxMachine, type CheckedState } from '@monok-ui/core';
import { connectCheckboxField, toReactProps } from '@monok-ui/dom';
import { CheckIcon, MinusIcon } from './internal/icons.js';
import { ToggleText } from './internal/parts.js';
import { isShown, mergePartProps, useFormReset, useMergedRef } from '@monok-ui/adapters/react';
import { useMachine } from './use-machine.js';

export interface CheckboxProps
  extends Omit<
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    'value' | 'defaultChecked' | 'children' | 'onChange' | 'type'
  > {
  /** Controlled state. `indeterminate` shows a dash. */
  checked?: CheckedState;
  /** Initial state when uncontrolled. */
  defaultChecked?: CheckedState;
  /** Called with the new state. */
  onCheckedChange?: (checked: CheckedState) => void;
  /** Clickable label. */
  label?: React.ReactNode;
  /** Help text below the label. */
  description?: React.ReactNode;
  /** Keeps the state visible but fixed. */
  readOnly?: boolean;
  /** Blocks form submission until checked. Needs `name`. */
  required?: boolean;
  /** Field name for form submission. */
  name?: string;
  /** Submitted value when checked. */
  value?: string;
}

export const Checkbox = React.forwardRef<HTMLButtonElement, CheckboxProps>(function Checkbox(
  {
    id,
    checked,
    defaultChecked,
    onCheckedChange,
    label,
    description,
    disabled,
    readOnly,
    required,
    name,
    value = 'on',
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
  const toggleRef = React.useRef<HTMLButtonElement | null>(null);
  const nativeRef = React.useRef<HTMLInputElement | null>(null);
  const mergedRef = useMergedRef(ref, toggleRef);
  const [snapshot, send, machine] = useMachine(createCheckboxMachine, {
    checked,
    defaultChecked,
    onCheckedChange,
    disabled,
    readOnly,
    required,
    name,
    value,
  });
  const parts = connectCheckboxField(controlId, snapshot, send, {
    name,
    value,
    required,
    hasLabel: isShown(label),
    hasDescription: isShown(description),
    ariaLabel,
    ariaLabelledBy,
    ariaDescribedBy,
  });

  useFormReset(toggleRef, () => {
    if (checked === undefined) send({ type: 'SYNC_EXTERNAL', value: defaultChecked ?? false });
    if (nativeRef.current) nativeRef.current.checked = machine.getSnapshot().checked === true;
  });

  return (
    <div {...toReactProps(parts.root)} className={className} style={style}>
      {parts.nativeInput ? <input {...toReactProps(parts.nativeInput)} ref={nativeRef} /> : null}
      <button {...mergePartProps(toReactProps(parts.toggle), rest)} ref={mergedRef}>
        <span {...toReactProps(parts.indicator)}>
          {snapshot.indeterminate ? <MinusIcon /> : <CheckIcon />}
        </span>
      </button>
      <ToggleText parts={parts} label={label} description={description} />
    </div>
  );
});
