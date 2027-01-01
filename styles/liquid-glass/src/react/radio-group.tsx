'use client';

import * as React from 'react';
import { createRadioGroupMachine } from '@monok-ui/core';
import { connectRadioGroup } from '@monok-ui/dom';
import { toPartProps, partClass, useTheme } from './theme.js';
import { FieldLabel, FieldMessages } from './parts.js';
import { isShown, mergePartProps, useFormReset, useMergedRef } from '@monok-ui/adapters/react';
import { useMachine } from '@monok-ui/adapters/react';

export interface RadioOption {
  /** Identifies the option. */
  value: string;
  /** Text next to the radio button. */
  label: React.ReactNode;
  /** Second line under the label. */
  description?: React.ReactNode;
  /** Shows the option, but it cannot be selected. */
  disabled?: boolean;
}

export interface RadioGroupProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'defaultValue' | 'children' | 'onChange'> {
  /** Options in order. */
  items: RadioOption[];
  /** Controlled selected value. */
  value?: string;
  /** Initially selected value. Without it, nothing is selected. */
  defaultValue?: string;
  /** Called with the selected value. */
  onValueChange?: (value: string) => void;
  /** Visible name of the group. */
  label?: React.ReactNode;
  /** Help text below the options. */
  description?: React.ReactNode;
  /** Error text below the options. Also marks the group invalid. */
  error?: React.ReactNode;
  /** Column or row of options. */
  orientation?: 'vertical' | 'horizontal';
  /** Blocks every option. */
  disabled?: boolean;
  /** Blocks form submission until an option is selected. Needs `name`. */
  required?: boolean;
  /** Field name for form submission. */
  name?: string;
}

export const RadioGroup = React.forwardRef<HTMLDivElement, RadioGroupProps>(function RadioGroup(
  {
    id,
    items,
    value,
    defaultValue,
    onValueChange,
    label,
    description,
    error,
    orientation,
    disabled,
    required,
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
  const listRef = React.useRef<HTMLDivElement | null>(null);
  const mergedRef = useMergedRef(ref, listRef);
  const [snapshot, send, machine] = useMachine(createRadioGroupMachine, {
    items,
    value,
    defaultValue,
    onValueChange,
    disabled,
    autoSelect: false,
  });
  const parts = connectRadioGroup(controlId, snapshot, send, {
    name,
    orientation,
    required,
    hasLabel: isShown(label),
    hasDescription: isShown(description),
    hasError: isShown(error),
    ariaLabel,
    ariaLabelledBy,
    ariaDescribedBy,
  });

  useFormReset(listRef, () => {
    if (value === undefined) send({ type: 'SYNC_EXTERNAL', value: defaultValue ?? null });
    const selected = machine.getSnapshot().value;
    for (const input of listRef.current?.querySelectorAll('input') ?? []) {
      input.checked = input.value === selected;
    }
  });

  return (
    <div {...mergePartProps(toPartProps(parts.root, __mkTheme), { className })} style={style}>
      <FieldLabel parts={parts} label={label} />
      <div {...mergePartProps(toPartProps(parts.list), rest)} ref={mergedRef}>
        {items.map((item) => {
          const row = parts.getItem({ ...item, hasDescription: isShown(item.description) });
          return (
            <label key={item.value} {...toPartProps(row.root)}>
              <input {...toPartProps(row.input)} />
              <span {...toPartProps(row.text)}>
                <span>{item.label}</span>
                {isShown(item.description) ? (
                  <span {...toPartProps(row.description)}>{item.description}</span>
                ) : null}
              </span>
            </label>
          );
        })}
      </div>
      <FieldMessages parts={parts} error={error} description={description} />
    </div>
  );
});
