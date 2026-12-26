'use client';

import * as React from 'react';
import { createMenuMachine } from '@monok-ui/core';
import { createMenuControl, toReactProps } from '@monok-ui/dom';
import {
  FLOATING_STYLE,
  useFloating,
  useOverlayLayer,
  type FloatingAlign,
  type FloatingSide,
} from './internal/floating.js';
import {
  isAction,
  MenuEntries,
  type DropdownMenuEntry,
  type DropdownMenuItem,
} from './internal/menu-entries.js';
import { Portal } from './internal/portal.js';
import { TriggerSlot } from './internal/trigger.js';
import { useMachine } from './use-machine.js';

export type {
  DropdownMenuEntry,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from './internal/menu-entries.js';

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
            <MenuEntries items={items} parts={parts} />
          </div>
        </Portal>
      ) : null}
    </>
  );
});
