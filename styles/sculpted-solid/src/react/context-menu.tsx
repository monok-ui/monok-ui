'use client';

import * as React from 'react';
import { createMenuMachine } from '@monok-ui/core';
import { createContextMenuArea, createMenuControl, menuLevelActions, resolveMenuLevel, withoutNativeMenu, type FloatingPoint } from '@monok-ui/dom';
import { toPartProps, partClass, useTheme } from './theme.js';
import { FLOATING_STYLE, useFloating, useOverlayLayer } from '@monok-ui/adapters/react';
import {
  MenuEntries,
  type DropdownMenuEntry,
  type DropdownMenuItem,
} from './menu-entries.js';
import { Portal } from './portal.js';
import { mergePartProps, useMergedRef } from '@monok-ui/adapters/react';
import { useMachine } from '@monok-ui/adapters/react';

const useIsomorphicLayoutEffect =
  typeof document !== 'undefined' ? React.useLayoutEffect : React.useEffect;

export interface ContextMenuProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onSelect'> {
  /** Actions, submenus, separators and section labels. */
  items: DropdownMenuEntry[];
  /** The area that opens the menu. */
  children?: React.ReactNode;
  /** Called with the chosen item, after its own `onSelect`. */
  onSelect?: (item: DropdownMenuItem) => void;
  /** Called when the menu opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** Name of the menu for screen readers. Defaults to the built-in word for actions. */
  label?: string;
  /** Leaves the browser's own menu in place. */
  disabled?: boolean;
}

export const ContextMenu = React.forwardRef<HTMLDivElement, ContextMenuProps>(function ContextMenu(
  { items, children, onSelect, onOpenChange, label, disabled, ...rest },
  ref
) {
  const menuId = React.useId();
  const areaRef = React.useRef<HTMLDivElement | null>(null);
  const menuRef = React.useRef<HTMLDivElement | null>(null);
  const mergedRef = useMergedRef(ref, areaRef);
  const __mkTheme = useTheme();
  const { messages } = __mkTheme;
  const [point, setPoint] = React.useState<FloatingPoint>({ x: 0, y: 0 });
  const [path, setPath] = React.useState<string[]>([]);
  const level = React.useMemo(() => resolveMenuLevel(items, path), [items, path]);
  const actions = React.useMemo(() => menuLevelActions(level.items), [level.items]);
  const [snapshot, send] = useMachine(createMenuMachine, {
    items: actions,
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
  const area = React.useMemo(() => createContextMenuArea({ send, onPoint: setPoint }), [send]);
  const control = React.useMemo(
    () =>
      createMenuControl({
        id: menuId,
        send,
        getTrigger: () => null,
        onPathChange: setPath,
      }),
    [menuId, send]
  );
  const parts = control.connect(snapshot, { label: label ?? messages.actions, level, path });

  React.useEffect(() => () => area.destroy(), [area]);
  useFloating({
    open: snapshot.present,
    anchorRef: areaRef,
    floatingRef: menuRef,
    side: 'bottom',
    align: 'start',
    sideOffset: 2,
    point,
  });
  useOverlayLayer({
    id: menuId,
    kind: 'menu',
    open: snapshot.open,
    contentRef: menuRef,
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
    // `point` is new each time the menu opens, also when it moves from one place to the next.
  }, [control, snapshot.open, snapshot.highlightedId, point, level.depth, level.parentId]);

  return (
    <>
      <div {...mergePartProps(toPartProps(area.connect({ disabled })), rest)} ref={mergedRef}>
        {children}
      </div>
      {snapshot.present ? (
        <Portal>
          <div {...toPartProps(withoutNativeMenu(parts.content))} ref={menuRef} style={FLOATING_STYLE}>
            <MenuEntries items={level.items} parts={parts} level={level} />
          </div>
        </Portal>
      ) : null}
    </>
  );
});
