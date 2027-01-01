'use client';

import * as React from 'react';
import { createToggleGroupMachine } from '@monok-ui/core';
import { connectToggleGroup } from '@monok-ui/dom';
import { toPartProps, partClass, useTheme } from './theme.js';
import { mergePartProps } from '@monok-ui/adapters/react';
import { useMachine } from '@monok-ui/adapters/react';

export interface ToggleOption {
  /** Identifies the button. */
  value: string;
  /** Text or icon of the button. */
  label: React.ReactNode;
  /** Name for screen readers, needed when `label` is only an icon. */
  'aria-label'?: string;
  /** Shows the button, but it cannot be pressed. */
  disabled?: boolean;
}

export interface ToggleGroupProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'defaultValue' | 'children' | 'onChange'> {
  /** Buttons in order. */
  items: ToggleOption[];
  /** Controlled pressed values. */
  value?: string[];
  /** Initially pressed values when uncontrolled. */
  defaultValue?: string[];
  /** Called with all pressed values. */
  onValueChange?: (value: string[]) => void;
  /** Lets several buttons stay pressed. */
  multiple?: boolean;
  /** Keeps at least one button pressed. */
  required?: boolean;
  /** Blocks every button. */
  disabled?: boolean;
  /** Name of the group for screen readers. */
  label?: string;
}

export const ToggleGroup = React.forwardRef<HTMLDivElement, ToggleGroupProps>(function ToggleGroup(
  { items, value, defaultValue, onValueChange, multiple, required, disabled, label, 'aria-labelledby': labelledBy, ...rest },
  ref
) {
  const __mkTheme = useTheme();
  const [snapshot, send] = useMachine(createToggleGroupMachine, {
    value,
    defaultValue,
    onValueChange,
    multiple,
    required,
    disabled,
  });
  const parts = connectToggleGroup(snapshot, send, { label, labelledBy });
  return (
    <div {...mergePartProps(toPartProps(parts.root, __mkTheme), rest)} ref={ref}>
      {items.map((item) => (
        <button
          key={item.value}
          {...toPartProps(parts.getItem({ value: item.value, disabled: item.disabled, label: item['aria-label'] }))}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
});
