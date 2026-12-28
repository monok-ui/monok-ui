/** Lists and sidebars, written once for every web framework. Safe on a server. */
import { isImeComposing, type DomPartProps } from './normalize.js';

const part = (scope: string, name: string, attrs: DomPartProps['attrs'] = {}): DomPartProps => ({
  attrs: { ...attrs, 'data-scope': scope, 'data-part': name },
});
const flag = (value: unknown): 'true' | undefined => (value ? 'true' : undefined);

/* List */

export function connectList(view: { id: string; hasHeader: boolean; label?: string; inset: boolean }) {
  const headerId = `${view.id}-header`;
  return {
    root: part('list', 'root', { 'data-inset': view.inset ? '' : undefined }),
    header: part('list', 'header', { id: headerId }),
    rows: part('list', 'rows', {
      role: 'list',
      'aria-label': view.label,
      'aria-labelledby': view.hasHeader && !view.label ? headerId : undefined,
    }),
    footer: part('list', 'footer'),
  };
}

export interface ListItemView {
  href?: string;
  /** The row does something when it is pressed. */
  pressable: boolean;
  disabled?: boolean;
  selected?: boolean;
  destructive?: boolean;
}

export function connectListItem(view: ListItemView, onPress?: () => void) {
  const link = view.href !== undefined;
  const acts = link || view.pressable;
  return {
    /** The element of the row: a link, a button, or plain content. */
    tag: (link ? 'a' : view.pressable ? 'button' : 'div') as 'a' | 'button' | 'div',
    item: part('list', 'item'),
    row: {
      attrs: {
        ...part('list', 'row').attrs,
        type: !link && acts ? 'button' : undefined,
        href: view.disabled ? undefined : view.href,
        disabled: !link && acts ? Boolean(view.disabled) : undefined,
        'aria-disabled': link ? flag(view.disabled) : undefined,
        'aria-current': view.selected ? 'true' : undefined,
        'data-pressable': acts ? '' : undefined,
        'data-destructive': flag(view.destructive),
        'data-disabled': flag(view.disabled),
      },
      events: acts ? { click: () => !view.disabled && onPress?.() } : undefined,
    } satisfies DomPartProps,
    icon: part('list', 'icon', { 'aria-hidden': 'true' }),
    text: part('list', 'text'),
    title: part('list', 'title'),
    description: part('list', 'description'),
    value: part('list', 'value'),
    chevron: part('list', 'chevron', { 'aria-hidden': 'true' }),
  };
}

/* Sidebar */

export interface SidebarItemRef {
  value: string;
  label: string;
  href?: string;
  disabled?: boolean;
}

/** Arrow keys, Home and End move between the rows. */
function moveInSidebar(event: KeyboardEvent): void {
  if (isImeComposing(event) || event.ctrlKey || event.metaKey || event.altKey) return;
  const rows = [
    ...(event.currentTarget as HTMLElement).querySelectorAll<HTMLElement>(
      '[data-scope="sidebar"]:is([data-part="item"], [data-part="group-trigger"]):not(:disabled, [aria-disabled="true"])'
    ),
  ].filter((row) => row.offsetParent !== null);
  const at = rows.indexOf(event.target as HTMLElement);
  if (at < 0) return;
  const to = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: rows.length - 1 }[event.key];
  const row = to === undefined ? undefined : rows[to];
  if (!row) return;
  event.preventDefault();
  row.focus();
}

export function connectSidebar(view: {
  id: string;
  label: string;
  value: string | undefined;
  open: boolean;
  side: 'start' | 'end';
  onSelect: (value: string) => void;
}) {
  return {
    root: part('sidebar', 'root', { 'data-state': view.open ? 'open' : 'closed', 'data-side': view.side }),
    scrim: part('sidebar', 'scrim', { 'aria-hidden': 'true' }),
    panel: {
      ...part('sidebar', 'panel', { id: view.id, 'aria-label': view.label }),
      events: { keydown: moveInSidebar },
    } satisfies DomPartProps,
    header: part('sidebar', 'header'),
    content: part('sidebar', 'content'),
    footer: part('sidebar', 'footer'),
    group: part('sidebar', 'group'),
    list: part('sidebar', 'list', { role: 'list' }),
    row: part('sidebar', 'row'),
    icon: part('sidebar', 'icon', { 'aria-hidden': 'true' }),
    label: part('sidebar', 'label'),
    badge: part('sidebar', 'badge'),
    chevron: part('sidebar', 'chevron', { 'aria-hidden': 'true' }),
    main: part('sidebar', 'main'),
    getGroupTrigger(index: number, open: boolean, toggle: () => void): DomPartProps {
      return {
        attrs: {
          ...part('sidebar', 'group-trigger').attrs,
          type: 'button',
          'aria-expanded': open ? 'true' : 'false',
          'aria-controls': `${view.id}-group-${index}`,
        },
        events: { click: toggle },
      };
    },
    getGroupLabel: () => part('sidebar', 'group-label'),
    getGroupId: (index: number) => `${view.id}-group-${index}`,
    getItem(item: SidebarItemRef): DomPartProps {
      const link = item.href !== undefined;
      return {
        attrs: {
          ...part('sidebar', 'item').attrs,
          type: link ? undefined : 'button',
          href: item.disabled ? undefined : item.href,
          disabled: link ? undefined : Boolean(item.disabled),
          'aria-disabled': link ? flag(item.disabled) : undefined,
          'aria-current': item.value === view.value ? 'page' : undefined,
        },
        events: { click: () => !item.disabled && view.onSelect(item.value) },
      };
    },
  };
}

/** Below this width the sidebar lies over the content, and closes when something is chosen. */
export const SIDEBAR_OVERLAY_QUERY = '(max-width: 767px)';

/* Scroll edge */

/** Blur of each layer in pixels, and how far it reaches into the edge. They add up smoothly. */
export const SCROLL_EDGE_LAYERS: readonly (readonly [blur: number, reach: number])[] = [
  [1, 100],
  [2, 82],
  [4, 66],
  [8, 50],
];

export function connectScrollEdge(view: { side: 'top' | 'bottom'; size: number | string }) {
  return {
    root: part('scroll-edge', 'root', { 'aria-hidden': 'true', 'data-side': view.side }),
    size: typeof view.size === 'number' ? `${view.size}px` : view.size,
    getLayer: () => part('scroll-edge', 'layer'),
  };
}
