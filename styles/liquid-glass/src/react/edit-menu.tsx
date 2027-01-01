'use client';

import * as React from 'react';
import { bindEditMenuArea, bindEditMenuPosition, computeEditMenuFitCount, connectEditMenu, EDIT_MENU_MAX_WIDTH } from '@monok-ui/dom';
import { toPartProps, partClass, useTheme } from './theme.js';
import { DropdownMenu, type DropdownMenuItem } from './dropdown-menu.js';
import { ChevronRightIcon } from './icons.js';
import { Portal, useHydrated } from './portal.js';
import { isShown, mergePartProps, useIsomorphicLayoutEffect, useMergedRef } from '@monok-ui/adapters/react';

export interface EditMenuItem {
  /** Identifies the action. */
  id: string;
  /** Visible label of the action. */
  label: string;
  /** Optional leading icon. */
  icon?: React.ReactNode;
  /** Marks the action as destructive. */
  destructive?: boolean;
  /** Called when the action is chosen. */
  onSelect: () => void;
}

export interface EditMenuProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Actions shown over the selected text. Overflow moves behind a chevron menu. */
  items: readonly EditMenuItem[];
  /** Area whose text can be selected. */
  children: React.ReactNode;
  /** Controlled open state. */
  open?: boolean;
  /** Called when the bar opens or closes. */
  onOpenChange?: (open: boolean) => void;
}

export const EditMenu = React.forwardRef<HTMLDivElement, EditMenuProps>(function EditMenu(
  { items, children, open, onOpenChange, ...rest },
  ref
) {
  const __mkTheme = useTheme();
  const { messages } = __mkTheme;
  const hydrated = useHydrated();
  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const barRef = React.useRef<HTMLDivElement | null>(null);
  const mergedRef = useMergedRef(ref, rootRef);
  const returnFocusRef = React.useRef<HTMLElement | null>(null);
  const pendingFocusRef = React.useRef(false);
  const [ownOpen, setOwnOpen] = React.useState(false);
  const [menuOpen, setMenuOpen] = React.useState(false);
  const [selRect, setSelRect] = React.useState<DOMRect | null>(null);
  const [fitCount, setFitCount] = React.useState(items.length);
  const [measuring, setMeasuring] = React.useState(true);

  const isOpen = open ?? ownOpen;
  const isOpenRef = React.useRef(isOpen);
  const menuOpenRef = React.useRef(menuOpen);
  isOpenRef.current = isOpen;
  menuOpenRef.current = menuOpen;

  const setOpen = React.useCallback(
    (next: boolean) => {
      if (open === undefined) setOwnOpen(next);
      onOpenChange?.(next);
      if (!next) setMenuOpen(false);
    },
    [open, onOpenChange]
  );

  const closeAndReturn = React.useCallback(() => {
    setOpen(false);
    const back = returnFocusRef.current;
    returnFocusRef.current = null;
    if (back && back.isConnected) back.focus();
  }, [setOpen]);

  React.useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    return bindEditMenuArea({
      root,
      isOpen: () => isOpenRef.current,
      isMenuOpen: () => menuOpenRef.current,
      onSelectionChange: (rect) => {
        setSelRect(rect);
        if (rect) setOpen(true);
        else if (isOpenRef.current) setOpen(false);
      },
      onAltF10: (rect, returnTo) => {
        returnFocusRef.current = returnTo;
        pendingFocusRef.current = true;
        setSelRect(rect);
        if (isOpenRef.current) {
          barRef.current?.querySelector<HTMLElement>('button:not(:disabled)')?.focus();
          pendingFocusRef.current = false;
        } else {
          setOpen(true);
        }
      },
    });
  }, [setOpen]);

  const itemsKey = items.map((item) => `${item.id}:${item.label}`).join('|');

  // Re-measure when items or open state change so overflowing items move behind the chevron.
  useIsomorphicLayoutEffect(() => {
    if (!isOpen) return;
    setMeasuring(true);
    setFitCount(items.length);
  }, [isOpen, itemsKey]);

  useIsomorphicLayoutEffect(() => {
    const bar = barRef.current;
    if (!isOpen || !hydrated || !bar || !measuring) return;
    const buttons = [...bar.querySelectorAll<HTMLElement>('[data-scope="edit-menu"][data-part="item"]')];
    const widths = buttons.map((button) => button.getBoundingClientRect().width);
    const vw = bar.ownerDocument.documentElement.clientWidth || window.innerWidth;
    const maxWidth = Math.min(EDIT_MENU_MAX_WIDTH, Math.max(120, vw - 16));
    setFitCount(computeEditMenuFitCount(widths, maxWidth));
    setMeasuring(false);
  }, [isOpen, hydrated, measuring, itemsKey]);

  useIsomorphicLayoutEffect(() => {
    const bar = barRef.current;
    const root = rootRef.current;
    if (!isOpen || !hydrated || !bar || !root) return;
    return bindEditMenuPosition(bar, root, selRect);
  }, [isOpen, hydrated, selRect, fitCount]);

  useIsomorphicLayoutEffect(() => {
    if (!isOpen || !pendingFocusRef.current || !barRef.current) return;
    const first = barRef.current.querySelector<HTMLElement>('button:not(:disabled)');
    if (first) {
      first.focus();
      pendingFocusRef.current = false;
    }
  }, [isOpen, measuring]);

  const parts = connectEditMenu(
    { label: messages.editActions, moreLabel: messages.moreActions },
    closeAndReturn
  );

  const visibleItems = measuring ? items : items.slice(0, fitCount);
  const overflowItems: DropdownMenuItem[] = measuring
    ? []
    : items.slice(fitCount).map((item) => ({
        id: item.id,
        label: item.label,
        destructive: item.destructive,
        onSelect: () => {
          item.onSelect();
          setOpen(false);
        },
      }));

  return (
    <div {...mergePartProps(toPartProps(parts.root, __mkTheme), rest)} ref={mergedRef}>
      {children}
      {isOpen ? (
        <Portal>
          <div {...toPartProps(parts.bar)} ref={barRef}>
            {visibleItems.map((item, index) => (
              <React.Fragment key={item.id}>
                {index > 0 ? <span {...toPartProps(parts.divider)} /> : null}
                <button
                  {...toPartProps(
                    parts.getItem(item, () => {
                      item.onSelect();
                      setOpen(false);
                    })
                  )}
                >
                  {isShown(item.icon) ? <span {...toPartProps(parts.icon)}>{item.icon}</span> : null}
                  <span>{item.label}</span>
                </button>
              </React.Fragment>
            ))}
            {overflowItems.length > 0 ? (
              <>
                <span {...toPartProps(parts.divider)} />
                <DropdownMenu
                  open={menuOpen}
                  onOpenChange={setMenuOpen}
                  side="bottom"
                  align="end"
                  items={overflowItems}
                  trigger={
                    <button {...toPartProps(parts.more)}>
                      <ChevronRightIcon />
                    </button>
                  }
                />
              </>
            ) : null}
          </div>
        </Portal>
      ) : null}
    </div>
  );
});
