'use client';

import * as React from 'react';
import { bindFabOutsidePress, connectFab, type FabPosition } from '@monok-ui/dom';
import { toPartProps, partClass, useTheme } from './theme.js';
import { PlusIcon } from './icons.js';
import { mergePartProps, useIsomorphicLayoutEffect, useMergedRef } from '@monok-ui/adapters/react';

export type { FabPosition };

export interface FabItem {
  /** Identifies the action. */
  id: string;
  /** Accessible name and floating label next to the button. */
  label: string;
  /** Icon shown inside the small button. */
  icon: React.ReactNode;
  /** Called when the action is chosen. */
  onSelect: () => void;
}

export interface FabProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Icon shown inside the main button. Defaults to a plus glyph. */
  icon?: React.ReactNode;
  /** Accessible name of the button; also shown beside the icon when `extended`. */
  label: string;
  /** Shows the label beside the icon in a pill button. */
  extended?: boolean;
  /** Smaller buttons opened above the FAB on press. Turns it into a menu button. */
  items?: readonly FabItem[];
  /** Called when pressed and there are no `items`. */
  onPress?: () => void;
  /** Pins the button to the bottom of the viewport, or leaves it in flow when `null`. */
  position?: FabPosition;
  /** Controlled open state when `items` are given. */
  open?: boolean;
  /** Initial open state when uncontrolled. */
  defaultOpen?: boolean;
  /** Called when the menu opens or closes. */
  onOpenChange?: (open: boolean) => void;
}

export const Fab = React.forwardRef<HTMLDivElement, FabProps>(function Fab(
  {
    icon,
    label,
    extended = false,
    items,
    onPress,
    position = null,
    open,
    defaultOpen = false,
    onOpenChange,
    id,
    ...rest
  },
  ref
) {
  const __mkTheme = useTheme();
  const generatedId = React.useId();
  const fabId = id ?? generatedId;
  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const triggerRef = React.useRef<HTMLButtonElement | null>(null);
  const pendingFocusRef = React.useRef<'first' | 'last' | null>(null);
  const mergedRef = useMergedRef(ref, rootRef);
  const [ownOpen, setOwnOpen] = React.useState(defaultOpen);
  const hasItems = Boolean(items && items.length > 0);
  const isOpen = hasItems && (open ?? ownOpen);

  const setOpen = React.useCallback(
    (next: boolean) => {
      if (open === undefined) setOwnOpen(next);
      onOpenChange?.(next);
    },
    [open, onOpenChange]
  );

  const parts = connectFab(
    { id: fabId, label, extended, open: isOpen, hasItems, position },
    {
      onToggle: (focus?: 'first' | 'last') => {
        if (!isOpen && focus) pendingFocusRef.current = focus;
        setOpen(!isOpen);
      },
      onClose: () => setOpen(false),
      onPress,
      focusTrigger: () => triggerRef.current?.focus(),
    }
  );

  React.useEffect(() => {
    if (!isOpen || !rootRef.current) return;
    return bindFabOutsidePress(rootRef.current, () => setOpen(false));
  }, [isOpen, setOpen]);

  useIsomorphicLayoutEffect(() => {
    if (!isOpen || !pendingFocusRef.current || !rootRef.current) return;
    const menuItems = [...rootRef.current.querySelectorAll<HTMLElement>('[data-scope="fab"][data-part="item"]:not(:disabled)')];
    const target = pendingFocusRef.current === 'first' ? menuItems[0] : menuItems[menuItems.length - 1];
    target?.focus();
    pendingFocusRef.current = null;
  }, [isOpen]);

  return (
    <div {...mergePartProps(toPartProps(parts.root, __mkTheme), rest)} ref={mergedRef}>
      <button {...toPartProps(parts.trigger, __mkTheme)} ref={triggerRef}>
        <span {...toPartProps(parts.icon)}>{icon ?? <PlusIcon />}</span>
        {extended ? <span {...toPartProps(parts.label)}>{label}</span> : null}
      </button>
      {isOpen && items ? (
        <div {...toPartProps(parts.menu)}>
          {items.map((item, index) => (
            <button
              key={item.id}
              {...toPartProps(parts.getItem(item, index, item.onSelect))}
              style={{ '--mk-solid-fab-index': index } as React.CSSProperties}
            >
              <span {...toPartProps(parts.itemLabel)}>{item.label}</span>
              <span {...toPartProps(parts.itemIcon)}>{item.icon}</span>
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
});
