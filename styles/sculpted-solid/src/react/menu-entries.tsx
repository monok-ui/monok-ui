'use client';

import * as React from 'react';
import type { MenuItemSpec } from '@monok-ui/core';
import { type MenuLevel, type createMenuControl } from '@monok-ui/dom';
import { toPartProps, partClass, useTheme } from './theme.js';
import { ChevronIcon, ChevronRightIcon } from './icons.js';

export interface DropdownMenuItem extends MenuItemSpec {
  /** Can be omitted. Use `separator`, `label`, or `submenu` entries to organize actions. */
  type?: 'item';
  /** Icon before the label. */
  icon?: React.ReactNode;
  /** Keyboard hint after the label. Display only. */
  shortcut?: React.ReactNode;
  /** Runs when this item is chosen. */
  onSelect?: () => void;
}

export interface DropdownMenuSubmenu extends MenuItemSpec {
  type: 'submenu';
  /** Icon before the label. */
  icon?: React.ReactNode;
  /** Entries shown in place when the submenu opens. */
  items: DropdownMenuEntry[];
}

export interface DropdownMenuSeparator {
  type: 'separator';
}

export interface DropdownMenuLabel {
  type: 'label';
  label: React.ReactNode;
}

export type DropdownMenuEntry =
  | DropdownMenuItem
  | DropdownMenuSubmenu
  | DropdownMenuSeparator
  | DropdownMenuLabel;

export function isAction(entry: DropdownMenuEntry): entry is DropdownMenuItem | DropdownMenuSubmenu {
  return entry.type !== 'separator' && entry.type !== 'label';
}

/** The rows of a menu, the same for the dropdown menu and the context menu. */
export function MenuEntries({
  items,
  parts,
  level,
}: {
  items: DropdownMenuEntry[];
  parts: ReturnType<ReturnType<typeof createMenuControl>['connect']>;
  level?: MenuLevel<DropdownMenuEntry>;
}) {
  const rows = items.map((entry, index) => {
    if (entry.type === 'separator') {
      return <div key={`separator-${index}`} {...toPartProps(parts.separator)} />;
    }
    if (entry.type === 'label') {
      return (
        <div key={`label-${index}`} {...toPartProps(parts.label)}>
          {entry.label}
        </div>
      );
    }
    return (
      <div key={entry.id} {...toPartProps(parts.getItem(entry))}>
        {entry.icon}
        <span data-scope="field" data-part="text" className="mk-solid-field-text">
          {entry.label}
        </span>
        {entry.type === 'submenu' ? (
          <span {...toPartProps(parts.chevron)}>
            <ChevronRightIcon />
          </span>
        ) : entry.shortcut ? (
          <span data-scope="menu" data-part="shortcut" className="mk-solid-menu-shortcut">
            {entry.shortcut}
          </span>
        ) : null}
      </div>
    );
  });

  if (!level?.title) return rows;
  return (
    <>
      <div key={`submenu-title-${level.depth}-${level.parentId}`} {...toPartProps(parts.submenuTitle)}>
        <span data-scope="field" data-part="text" className="mk-solid-field-text">
          {level.title}
        </span>
        <span {...toPartProps(parts.chevron)}>
          <ChevronIcon />
        </span>
      </div>
      <div key={`submenu-sep-${level.depth}-${level.parentId}`} {...toPartProps(parts.separator)} />
      {rows}
    </>
  );
}
