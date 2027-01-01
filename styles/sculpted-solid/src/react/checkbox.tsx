'use client';

import * as React from 'react';
import { createCheckboxMachine, type CheckedState } from '@monok-ui/core';
import { connectCheckboxField } from '@monok-ui/dom';
import { toPartProps, partClass, useTheme } from './theme.js';
import { CheckIcon, MinusIcon } from './icons.js';
import { ToggleText } from './parts.js';
import { isShown, mergePartProps, useFormReset, useMergedRef } from '@monok-ui/adapters/react';
import { useMachine } from '@monok-ui/adapters/react';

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
  const __mkTheme = useTheme();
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
    <div {...mergePartProps(toPartProps(parts.root, __mkTheme), { className })} style={style}>
      {parts.nativeInput ? <input {...toPartProps(parts.nativeInput)} ref={nativeRef} /> : null}
      <button {...mergePartProps(toPartProps(parts.toggle), rest)} ref={mergedRef}>
        <span {...toPartProps(parts.indicator)}>
          {snapshot.indeterminate ? <MinusIcon /> : <CheckIcon />}
        </span>
      </button>
      <ToggleText parts={parts} label={label} description={description} />
    </div>
  );
});
