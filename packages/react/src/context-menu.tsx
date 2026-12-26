'use client';

import * as React from 'react';
import { createMenuMachine } from '@monok-ui/core';
import {
  createContextMenuArea,
  createMenuControl,
  toReactProps,
  withoutNativeMenu,
  type FloatingPoint,
} from '@monok-ui/dom';
import { useMonokI18n } from './i18n.js';
import { FLOATING_STYLE, useFloating, useOverlayLayer } from './internal/floating.js';
import {
  isAction,
  MenuEntries,
  type DropdownMenuEntry,
  type DropdownMenuItem,
} from './internal/menu-entries.js';
import { Portal } from './internal/portal.js';
import { mergePartProps, useMergedRef } from './internal/props.js';
import { useMachine } from './use-machine.js';

export interface ContextMenuProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onSelect'> {
  /** Actions, separators and section labels. */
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
  const { messages } = useMonokI18n();
  const [point, setPoint] = React.useState<FloatingPoint>({ x: 0, y: 0 });
  const actions = React.useMemo(() => items.filter(isAction), [items]);
  const [snapshot, send] = useMachine(createMenuMachine, {
    items: actions,
    onOpenChange,
    onSelect: (item) => {
      const action = item as DropdownMenuItem;
      action.onSelect?.();
      onSelect?.(action);
    },
  });
  const area = React.useMemo(() => createContextMenuArea({ send, onPoint: setPoint }), [send]);
  const control = React.useMemo(
    () => createMenuControl({ id: menuId, send, getTrigger: () => null }),
    [menuId, send]
  );
  const parts = control.connect(snapshot, { label: label ?? messages.actions });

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
    onRequestClose: () => send({ type: 'CLOSE' }),
  });
  React.useEffect(() => {
    control.focusHighlighted(snapshot, menuRef.current);
    // `point` is new each time the menu opens, also when it moves from one place to the next.
  }, [control, snapshot.open, snapshot.highlightedId, point]);

  return (
    <>
      <div {...mergePartProps(toReactProps(area.connect({ disabled })), rest)} ref={mergedRef}>
        {children}
      </div>
      {snapshot.present ? (
        <Portal>
          <div {...toReactProps(withoutNativeMenu(parts.content))} ref={menuRef} style={FLOATING_STYLE}>
            <MenuEntries items={items} parts={parts} />
          </div>
        </Portal>
      ) : null}
    </>
  );
});
