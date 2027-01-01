'use client';

import * as React from 'react';
import { connectSidebar, SIDEBAR_OVERLAY_QUERY } from '@monok-ui/dom';
import { toPartProps, partClass, useTheme } from './theme.js';
import { useOverlayLayer } from '@monok-ui/adapters/react';
import { ChevronRightIcon } from './icons.js';
import { isShown, mergePartProps, useMergedRef } from '@monok-ui/adapters/react';

export interface SidebarItem {
  /** Identifies the row. */
  value: string;
  /** Text of the row. */
  label: string;
  /** Icon at the start. */
  icon?: React.ReactNode;
  /** Small text at the end, such as a count. */
  badge?: string | number;
  /** Address of the page. The row is then a link. */
  href?: string;
  /** Shows the row, but it cannot be chosen. */
  disabled?: boolean;
}

export interface SidebarGroup {
  /** Heading of the group. */
  label?: string;
  /** Rows in order. */
  items: readonly SidebarItem[];
  /** Lets the heading fold the group. */
  collapsible?: boolean;
  /** Starts folded. */
  defaultCollapsed?: boolean;
}

export interface SidebarProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'defaultValue' | 'onChange'> {
  /** Name for screen readers. */
  label: string;
  /** Rows, in groups. */
  groups: readonly SidebarGroup[];
  /** Controlled chosen row. */
  value?: string;
  /** Initially chosen row. */
  defaultValue?: string;
  /** Called with the chosen row. */
  onValueChange?: (value: string) => void;
  /** Controlled open state. */
  open?: boolean;
  /** Whether it starts open. On a small screen it always starts closed. */
  defaultOpen?: boolean;
  /** Called when it opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** Side of the content it is on. */
  side?: 'start' | 'end';
  /** Stays above the rows. */
  header?: React.ReactNode;
  /** Stays below the rows. */
  footer?: React.ReactNode;
  /** The page beside the sidebar. */
  children?: React.ReactNode;
}

export const Sidebar = React.forwardRef<HTMLDivElement, SidebarProps>(function Sidebar(
  { label, groups, value, defaultValue, onValueChange, open, defaultOpen = true, onOpenChange, side = 'start', header, footer, children, ...rest },
  ref
) {
  const __mkTheme = useTheme();
  const id = React.useId();
  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const mergedRef = useMergedRef(ref, rootRef);
  const panelRef = React.useRef<HTMLElement | null>(null);
  const [ownValue, setOwnValue] = React.useState(defaultValue);
  const [ownOpen, setOwnOpen] = React.useState(defaultOpen);
  const [folded, setFolded] = React.useState<ReadonlySet<number>>(
    () => new Set(groups.flatMap((group, index) => (group.collapsible && group.defaultCollapsed ? [index] : [])))
  );
  const [overlay, setOverlay] = React.useState(false);
  const isOpen = open ?? ownOpen;
  const changeOpen = (next: boolean) => {
    setOwnOpen(next);
    if (next !== isOpen) onOpenChange?.(next);
  };
  const latest = React.useRef(changeOpen);
  latest.current = changeOpen;

  React.useEffect(() => {
    const query = window.matchMedia(SIDEBAR_OVERLAY_QUERY);
    const update = () => {
      setOverlay(query.matches);
      if (query.matches) latest.current(false);
    };
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  useOverlayLayer({
    id: `${id}-sidebar`,
    kind: 'popover',
    open: overlay && isOpen,
    contentRef: panelRef as React.RefObject<HTMLElement>,
    anchorRef: panelRef as React.RefObject<HTMLElement>,
    onRequestClose: () => changeOpen(false),
  });

  const parts = connectSidebar({
    id,
    label,
    value: value ?? ownValue,
    open: isOpen,
    side,
    onSelect: (next) => {
      setOwnValue(next);
      onValueChange?.(next);
      if (overlay) changeOpen(false);
    },
  });
  return (
    <div {...mergePartProps(toPartProps(parts.root, __mkTheme), rest)} ref={mergedRef}>
      <div {...toPartProps(parts.scrim)} onClick={() => changeOpen(false)} />
      <nav {...toPartProps(parts.panel)} ref={panelRef}>
        {isShown(header) ? <div {...toPartProps(parts.header)}>{header}</div> : null}
        <div {...toPartProps(parts.content)}>
          {groups.map((group, index) => {
            const shown = !folded.has(index);
            const toggle = () =>
              setFolded((previous) => {
                const next = new Set(previous);
                if (!next.delete(index)) next.add(index);
                return next;
              });
            return (
              <div key={index} {...toPartProps(parts.group)}>
                {group.label && group.collapsible ? (
                  <button {...toPartProps(parts.getGroupTrigger(index, shown, toggle))}>
                    <span>{group.label}</span>
                    <span {...toPartProps(parts.chevron)}>
                      <ChevronRightIcon />
                    </span>
                  </button>
                ) : group.label ? (
                  <div {...toPartProps(parts.getGroupLabel())}>{group.label}</div>
                ) : null}
                <ul {...toPartProps(parts.list)} id={parts.getGroupId(index)} aria-label={group.label} hidden={!shown}>
                  {group.items.map((item) => {
                    const Row = item.href === undefined ? 'button' : 'a';
                    return (
                      <li key={item.value} {...toPartProps(parts.row)}>
                        <Row {...toPartProps(parts.getItem(item))}>
                          {isShown(item.icon) ? <span {...toPartProps(parts.icon)}>{item.icon}</span> : null}
                          <span {...toPartProps(parts.label)}>{item.label}</span>
                          {item.badge === undefined ? null : <span {...toPartProps(parts.badge)}>{item.badge}</span>}
                        </Row>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </div>
        {isShown(footer) ? <div {...toPartProps(parts.footer)}>{footer}</div> : null}
      </nav>
      <div {...toPartProps(parts.main)}>{children}</div>
    </div>
  );
});
