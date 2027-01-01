'use client';

import * as React from 'react';
import {
  createTabsMachine,
  type TabItemSpec,
  type TabsActivationMode,
  type TabsOrientation,
} from '@monok-ui/core';
import { createTabsControl } from '@monok-ui/dom';
import { toPartProps, partClass, useTheme } from './theme.js';
import { mergePartProps } from '@monok-ui/adapters/react';
import { useMachine } from '@monok-ui/adapters/react';

export interface TabOption extends TabItemSpec {
  /** Text or content of the tab. */
  label: React.ReactNode;
  /** Panel shown while the tab is selected. */
  content: React.ReactNode;
}

export interface TabsProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'defaultValue' | 'children' | 'onChange'> {
  /** Tabs in order, each with a label and its panel content. */
  items: TabOption[];
  /** Controlled selected tab. */
  value?: string;
  /** Initially selected tab. Defaults to the first enabled one. */
  defaultValue?: string;
  /** Called with the selected tab. */
  onValueChange?: (value: string) => void;
  /** Accessible name for the row of tabs. */
  label?: string;
  /** Row or column of tabs. */
  orientation?: TabsOrientation;
  /** `manual` waits for Enter or Space instead of selecting on arrow keys. */
  activationMode?: TabsActivationMode;
  /** Arrow keys wrap around at the ends. */
  loop?: boolean;
}

export const Tabs = React.forwardRef<HTMLDivElement, TabsProps>(function Tabs(
  { items, value, defaultValue, onValueChange, label, orientation, activationMode, loop, ...rest },
  ref
) {
  const __mkTheme = useTheme();
  const baseId = React.useId();
  const itemSpecs = React.useMemo(
    () => items.map(({ value: itemValue, disabled }) => ({ value: itemValue, disabled })),
    [items]
  );
  const [snapshot, send, machine] = useMachine(createTabsMachine, {
    items: itemSpecs,
    value,
    defaultValue,
    onValueChange,
    orientation,
    activationMode,
    loop,
  });
  const control = React.useMemo(
    () => createTabsControl({ id: baseId, send, getSnapshot: machine.getSnapshot }),
    [baseId, send, machine]
  );
  const parts = control.connect(snapshot, { label });

  return (
    <div {...mergePartProps(toPartProps(parts.root, __mkTheme), rest)} ref={ref}>
      <div {...toPartProps(parts.list)}>
        {items.map((item) => (
          <button key={item.value} {...toPartProps(parts.getTriggerProps(item))}>
            {item.label}
          </button>
        ))}
      </div>
      {items.map((item) => (
        <div key={item.value} {...toPartProps(parts.getPanelProps(item.value))}>
          {item.content}
        </div>
      ))}
    </div>
  );
});
