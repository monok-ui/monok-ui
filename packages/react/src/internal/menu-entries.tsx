import * as React from 'react';
import type { MenuItemSpec } from '@monok-ui/core';
import { toReactProps, type createMenuControl } from '@monok-ui/dom';

export interface DropdownMenuItem extends MenuItemSpec {
  /** Can be omitted. Use `separator` or `label` entries to group actions. */
  type?: 'item';
  /** Icon before the label. */
  icon?: React.ReactNode;
  /** Keyboard hint after the label. Display only. */
  shortcut?: React.ReactNode;
  /** Runs when this item is chosen. */
  onSelect?: () => void;
}

export interface DropdownMenuSeparator {
  type: 'separator';
}

export interface DropdownMenuLabel {
  type: 'label';
  label: React.ReactNode;
}

export type DropdownMenuEntry = DropdownMenuItem | DropdownMenuSeparator | DropdownMenuLabel;

export function isAction(entry: DropdownMenuEntry): entry is DropdownMenuItem {
  return entry.type !== 'separator' && entry.type !== 'label';
}

/** The rows of a menu, the same for the dropdown menu and the context menu. */
export function MenuEntries({
  items,
  parts,
}: {
  items: DropdownMenuEntry[];
  parts: ReturnType<ReturnType<typeof createMenuControl>['connect']>;
}) {
  return items.map((entry, index) => {
    if (entry.type === 'separator') {
      return <div key={`separator-${index}`} {...toReactProps(parts.separator)} />;
    }
    if (entry.type === 'label') {
      return (
        <div key={`label-${index}`} {...toReactProps(parts.label)}>
          {entry.label}
        </div>
      );
    }
    return (
      <div key={entry.id} {...toReactProps(parts.getItem(entry))}>
        {entry.icon}
        <span data-scope="field" data-part="text">
          {entry.label}
        </span>
        {entry.shortcut ? (
          <span data-scope="menu" data-part="shortcut">
            {entry.shortcut}
          </span>
        ) : null}
      </div>
    );
  });
}
