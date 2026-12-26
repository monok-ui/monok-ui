'use client';

import * as React from 'react';
import { createMenuMachine, type MenuItemSpec } from '@monok-ui/core';
import { createMenuControl, toReactProps } from '@monok-ui/dom';
import {
  FLOATING_STYLE,
  useFloating,
  useOverlayLayer,
  type FloatingAlign,
  type FloatingSide,
} from './internal/floating.js';
import { Portal } from './internal/portal.js';
import { TriggerSlot } from './internal/trigger.js';
import { useMachine } from './use-machine.js';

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

export interface DropdownMenuProps {
  /** The button that opens the menu. Text gets wrapped in a button. */
  trigger: React.ReactNode;
  /** Actions, separators and section labels. */
  items: DropdownMenuEntry[];
  /** Called with the chosen item, after its own `onSelect`. */
  onSelect?: (item: DropdownMenuItem) => void;
  /** Controlled open state. */
  open?: boolean;
  /** Opens the menu on first render. */
  defaultOpen?: boolean;
  /** Called when the menu opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** Preferred side. Flips when there is no room. */
  side?: FloatingSide;
  /** Alignment along the trigger. */
  align?: FloatingAlign;
  /** Gap between trigger and menu, in pixels. */
  sideOffset?: number;
  /** Class for the menu panel. */
  className?: string;
}

function isAction(entry: DropdownMenuEntry): entry is DropdownMenuItem {
  return entry.type !== 'separator' && entry.type !== 'label';
}

export const DropdownMenu = React.forwardRef<HTMLDivElement, DropdownMenuProps>(function DropdownMenu(
  {
    trigger,
    items,
    onSelect,
    open,
    defaultOpen,
    onOpenChange,
    side = 'bottom',
    align = 'start',
    sideOffset = 6,
    className,
  },
  ref
) {
  const menuId = React.useId();
  const triggerRef = React.useRef<HTMLElement | null>(null);
  const menuRef = React.useRef<HTMLDivElement | null>(null);
  const actions = React.useMemo(() => items.filter(isAction), [items]);
  const [snapshot, send] = useMachine(createMenuMachine, {
    items: actions,
    open,
    defaultOpen,
    onOpenChange,
    onSelect: (item) => {
      const action = item as DropdownMenuItem;
      action.onSelect?.();
      onSelect?.(action);
    },
  });
  const control = React.useMemo(
    () => createMenuControl({ id: menuId, send, getTrigger: () => triggerRef.current }),
    [menuId, send]
  );
  const parts = control.connect(snapshot);

  React.useImperativeHandle(ref, () => menuRef.current as HTMLDivElement, [snapshot.present]);
  useFloating({
    open: snapshot.present,
    anchorRef: triggerRef,
    floatingRef: menuRef,
    side,
    align,
    sideOffset,
  });
  useOverlayLayer({
    id: menuId,
    kind: 'menu',
    open: snapshot.open,
    contentRef: menuRef,
    anchorRef: triggerRef,
    onRequestClose: () => send({ type: 'CLOSE' }),
  });
  React.useEffect(() => {
    control.focusHighlighted(snapshot, menuRef.current);
  }, [control, snapshot.open, snapshot.highlightedId]);

  return (
    <>
      <TriggerSlot element={trigger} scope="menu" ref={triggerRef} {...toReactProps(parts.trigger)} />
      {snapshot.present ? (
        <Portal>
          <div
            {...toReactProps(parts.content)}
            ref={menuRef}
            className={className}
            style={FLOATING_STYLE}
          >
            {items.map((entry, index) => {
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
            })}
          </div>
        </Portal>
      ) : null}
    </>
  );
});
