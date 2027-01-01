'use client';

import * as React from 'react';
import { connectToolbar } from '@monok-ui/dom';
import { toPartProps, partClass, useTheme } from './theme.js';
import { isShown, mergePartProps } from '@monok-ui/adapters/react';

export interface ToolbarItem {
  /** Identifies the button. */
  id: string;
  /** Text of the button, or its name when it has an icon. */
  label: string;
  /** Shown instead of the label. */
  icon?: React.ReactNode;
  /** Called when the button is pressed. */
  onSelect?: () => void;
  /** Turns the button into a link. */
  href?: string;
  /** Shows the button, but it cannot be pressed. */
  disabled?: boolean;
  /** Marks a button that is switched on. */
  pressed?: boolean;
}

/** Buttons that share one piece of glass, `'spacer'` for the room between, or anything else as it is. */
export type ToolbarEntry = readonly ToolbarItem[] | 'spacer' | React.ReactElement;

export interface ToolbarProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onSelect' | 'children'> {
  /** What is in the bar, in order. */
  items: readonly ToolbarEntry[];
  /** Called with the id of the pressed button, after its own `onSelect`. */
  onSelect?: (id: string) => void;
  /** Fixes the bar to an edge of the screen. */
  placement?: 'top' | 'bottom';
}

const isGroup = (entry: ToolbarEntry): entry is readonly ToolbarItem[] => Array.isArray(entry);

export const Toolbar = React.forwardRef<HTMLDivElement, ToolbarProps>(function Toolbar(
  { items, onSelect, placement, 'aria-label': ariaLabel, ...rest },
  ref
) {
  const __mkTheme = useTheme();
  const { messages } = __mkTheme;
  const parts = connectToolbar({ label: ariaLabel ?? messages.toolbarLabel, placement });
  return (
    <div {...mergePartProps(toPartProps(parts.root, __mkTheme), rest)} ref={ref}>
      {items.map((entry, index) => {
        if (entry === 'spacer') return <span key={index} {...toPartProps(parts.spacer)} />;
        if (!isGroup(entry)) return <React.Fragment key={index}>{entry}</React.Fragment>;
        return (
          <div key={index} {...toPartProps(parts.group)}>
            {entry.map((item) => {
              const Item = item.href === undefined ? 'button' : 'a';
              const props = parts.getItem(item, isShown(item.icon), () => {
                item.onSelect?.();
                onSelect?.(item.id);
              });
              return (
                <Item key={item.id} {...toPartProps(props)}>
                  {isShown(item.icon) ? <span {...toPartProps(parts.icon)}>{item.icon}</span> : item.label}
                </Item>
              );
            })}
          </div>
        );
      })}
    </div>
  );
});
