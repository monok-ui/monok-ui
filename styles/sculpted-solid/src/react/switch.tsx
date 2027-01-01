'use client';

import * as React from 'react';
import { createSwitchMachine } from '@monok-ui/core';
import { connectSwitchField } from '@monok-ui/dom';
import { toPartProps, partClass, useTheme } from './theme.js';
import { ToggleText } from './parts.js';
import { isShown, mergePartProps, useFormReset, useMergedRef } from '@monok-ui/adapters/react';
import { useMachine } from '@monok-ui/adapters/react';

export interface SwitchProps
  extends Omit<
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    'value' | 'defaultChecked' | 'children' | 'onChange' | 'type'
  > {
  /** Controlled state. */
  checked?: boolean;
  /** Initial state when uncontrolled. */
  defaultChecked?: boolean;
  /** Called with the new state. */
  onCheckedChange?: (checked: boolean) => void;
  /** Clickable label. */
  label?: React.ReactNode;
  /** Help text below the label. */
  description?: React.ReactNode;
  /** Keeps the state visible but fixed. */
  readOnly?: boolean;
  /** Field name for form submission. */
  name?: string;
  /** Submitted value when on. */
  value?: string;
}

export const Switch = React.forwardRef<HTMLButtonElement, SwitchProps>(function Switch(
  {
    id,
    checked,
    defaultChecked,
    onCheckedChange,
    label,
    description,
    disabled,
    readOnly,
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
  const [snapshot, send, machine] = useMachine(createSwitchMachine, {
    checked,
    defaultChecked,
    onCheckedChange,
    disabled,
    readOnly,
    name,
    value,
  });
  const parts = connectSwitchField(controlId, snapshot, send, {
    name,
    value,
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
        <span {...toPartProps(parts.indicator)} />
      </button>
      <ToggleText parts={parts} label={label} description={description} />
    </div>
  );
});
