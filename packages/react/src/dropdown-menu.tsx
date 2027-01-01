'use client';

import * as React from 'react';
import { createMenuMachine } from '@monok-ui/core';
import { createMenuControl, menuLevelActions, resolveMenuLevel, toReactProps } from '@monok-ui/dom';
import {
  FLOATING_STYLE,
  useFloating,
  useOverlayLayer,
  type FloatingAlign,
  type FloatingSide,
} from '@monok-ui/adapters/react';
import {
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
  DropdownMenuSubmenu,
} from './internal/menu-entries.js';

const useIsomorphicLayoutEffect =
  typeof document !== 'undefined' ? React.useLayoutEffect : React.useEffect;

export interface DropdownMenuProps {
  /** The button that opens the menu. Text gets wrapped in a button. */
  trigger: React.ReactNode;
  /** Actions, submenus, separators and section labels. */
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
  const [path, setPath] = React.useState<string[]>([]);
  const level = React.useMemo(() => resolveMenuLevel(items, path), [items, path]);
  const actions = React.useMemo(() => menuLevelActions(level.items), [level.items]);
  const [snapshot, send] = useMachine(createMenuMachine, {
    items: actions,
    open,
    defaultOpen,
    onOpenChange: (next) => {
      if (!next) setPath([]);
      onOpenChange?.(next);
    },
    onSelect: (item) => {
      const action = item as DropdownMenuItem;
      action.onSelect?.();
      onSelect?.(action);
    },
  });
  const control = React.useMemo(
    () =>
      createMenuControl({
        id: menuId,
        send,
        getTrigger: () => triggerRef.current,
        onPathChange: setPath,
      }),
    [menuId, send]
  );
  const parts = control.connect(snapshot, { level, path });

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
    onRequestClose: (reason) => {
      if (reason === 'escape' && control.handleEscape()) return;
      send({ type: 'CLOSE' });
    },
  });
  React.useEffect(() => {
    if (!snapshot.open && path.length > 0) setPath([]);
  }, [snapshot.open, path.length]);
  useIsomorphicLayoutEffect(() => {
    control.focusHighlighted(snapshot, menuRef.current);
  }, [control, snapshot.open, snapshot.highlightedId, level.depth, level.parentId]);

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
            <MenuEntries items={level.items} parts={parts} level={level} />
          </div>
        </Portal>
      ) : null}
    </>
  );
});
