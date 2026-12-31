/**
 * Navigation bar, toolbar, tab bar and search field, written once for every web framework. The
 * `connect` functions are pure and safe on a server. The `bind` functions need a mounted element.
 */
import type { InputEvent, InputSnapshot } from '@monok-ui/core';
import { isImeComposing, type DomPartProps } from './normalize.js';

const part = (scope: string, name: string, attrs: DomPartProps['attrs'] = {}): DomPartProps => ({
  attrs: { ...attrs, 'data-scope': scope, 'data-part': name },
});
const flag = (value: unknown): 'true' | undefined => (value ? 'true' : undefined);
const clamp = (value: number) => Math.min(1, Math.max(0, value));

/** The element that scrolls around another one, or the page. */
function scrollerOf(element: HTMLElement): HTMLElement | Window {
  for (let at = element.parentElement; at && at !== element.ownerDocument.body; at = at.parentElement) {
    if (/auto|scroll|overlay/.test(getComputedStyle(at).overflowY)) return at;
  }
  return element.ownerDocument.defaultView!;
}
const scrollTopOf = (scroller: HTMLElement | Window) => ('scrollY' in scroller ? scroller.scrollY : scroller.scrollTop);

/* Toolbar */

export interface ToolbarItemRef {
  id: string;
  label: string;
  disabled?: boolean;
  /** Marks a button that is switched on. Leave it out for a plain action. */
  pressed?: boolean;
  /** Turns the button into a link. */
  href?: string;
}

/** Arrow keys, Home and End move between the buttons. Tab reaches each of them too. */
function moveInToolbar(event: KeyboardEvent): void {
  if (isImeComposing(event) || event.ctrlKey || event.metaKey || event.altKey) return;
  const bar = event.currentTarget as HTMLElement;
  const items = [
    ...bar.querySelectorAll<HTMLElement>('[data-scope="toolbar"][data-part="item"]:not(:disabled, [aria-disabled="true"])'),
  ];
  const at = items.indexOf(event.target as HTMLElement);
  if (at < 0) return;
  const forward = getComputedStyle(bar).direction === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
  const back = forward === 'ArrowLeft' ? 'ArrowRight' : 'ArrowLeft';
  const to = { [forward]: at + 1, [back]: at - 1, Home: 0, End: items.length - 1 }[event.key];
  const item = to === undefined ? undefined : items[to];
  if (!item) return;
  event.preventDefault();
  item.focus();
}

export function connectToolbar(view: { label: string; placement?: 'top' | 'bottom' }) {
  return {
    root: {
      ...part('toolbar', 'root', { role: 'toolbar', 'aria-label': view.label, 'data-placement': view.placement }),
      events: { keydown: moveInToolbar },
    } satisfies DomPartProps,
    group: part('toolbar', 'group', { role: 'group' }),
    spacer: part('toolbar', 'spacer', { 'aria-hidden': 'true' }),
    icon: part('toolbar', 'icon', { 'aria-hidden': 'true' }),
    getItem(item: ToolbarItemRef, hasIcon: boolean, onSelect: () => void): DomPartProps {
      const link = item.href !== undefined;
      return {
        attrs: {
          ...part('toolbar', 'item').attrs,
          type: link ? undefined : 'button',
          href: item.disabled ? undefined : item.href,
          disabled: link ? undefined : Boolean(item.disabled),
          'aria-disabled': link ? flag(item.disabled) : undefined,
          'aria-label': hasIcon ? item.label : undefined,
          'aria-pressed': link || item.pressed === undefined ? undefined : item.pressed ? 'true' : 'false',
          'data-icon': hasIcon ? '' : undefined,
        },
        events: { click: () => !item.disabled && onSelect() },
      };
    },
  };
}

/* Navigation bar */

export function connectNavigationBar(view: { largeTitle: boolean }) {
  return {
    root: part('navigation-bar', 'root', { 'data-large': view.largeTitle ? '' : undefined }),
    edge: part('navigation-bar', 'edge', { 'aria-hidden': 'true' }),
    row: part('navigation-bar', 'row'),
    leading: part('navigation-bar', 'leading'),
    trailing: part('navigation-bar', 'trailing'),
    group: part('navigation-bar', 'group'),
    heading: part('navigation-bar', 'heading'),
    // The large title is the heading. The small one repeats it while the large one is out of sight.
    title: part('navigation-bar', 'title', { 'aria-hidden': view.largeTitle ? 'true' : undefined }),
    subtitle: part('navigation-bar', 'subtitle'),
    large: part('navigation-bar', 'large-title'),
    below: part('navigation-bar', 'below'),
  };
}

export function connectBackButton(view: { label: string; href?: string; iconOnly: boolean }, onPress?: () => void): DomPartProps {
  return {
    attrs: {
      ...part('navigation-bar', 'back').attrs,
      type: view.href === undefined ? 'button' : undefined,
      href: view.href,
      'aria-label': view.iconOnly ? view.label : undefined,
    },
    events: { click: () => onPress?.() },
  };
}

/** Tells the styles how far the large title has scrolled away, and whether anything is under the bar. */
export function bindNavigationBar(bar: HTMLElement): () => void {
  const scroller = scrollerOf(bar);
  const large = bar.querySelector<HTMLElement>('[data-part="large-title"]');
  // The browser reports scrolling once per frame, so there is nothing to put off.
  const update = () => {
    const top = Math.max(0, scrollTopOf(scroller));
    const height = large?.offsetHeight || 0;
    bar.style.setProperty('--mk-collapsed', height ? clamp(top / height).toFixed(3) : top > 0 ? '1' : '0');
    bar.toggleAttribute('data-scrolled', top > 0);
  };
  update();
  scroller.addEventListener('scroll', update, { passive: true });
  return () => scroller.removeEventListener('scroll', update);
}

/* Tab bar */

/**
 * - `capsule`: a floating capsule with the chosen tab filled
 * - `line`: a line on the edge slides to the chosen tab
 * - `pill`: a pill slides behind the chosen icon
 * - `swap`: the chosen icon turns into its label
 * - `expand`: the chosen tab widens and shows its label
 * - `curve`: the edge dips under the chosen icon, which rises
 * - `notch`: a cutout in the middle holds the action
 * - `bump`: the edge swells around the action in the middle
 */
export type TabBarVariant = 'capsule' | 'line' | 'pill' | 'swap' | 'expand' | 'curve' | 'notch' | 'bump';

export interface TabBarItemRef {
  value: string;
  label: string;
  disabled?: boolean;
  href?: string;
  /** A count or a short text on the icon, or `true` for a dot. */
  badge?: string | number | boolean;
  /** What screen readers say for the badge. */
  badgeLabel?: string;
}

export function connectTabBar(view: {
  items: readonly TabBarItemRef[];
  value: string | undefined;
  label?: string;
  variant?: TabBarVariant;
  floating?: boolean;
  /** Whether there is an action. Without one, `notch` and `bump` have nothing to hold and look like `line`. */
  hasAction?: boolean;
  onSelect: (value: string) => void;
  onReselect?: (value: string) => void;
  onAction?: () => void;
}) {
  const { items, value, hasAction = false } = view;
  const holds = view.variant === 'notch' || view.variant === 'bump';
  const variant = view.variant === 'capsule' ? undefined : holds && !hasAction ? 'line' : view.variant;
  const middleAt = holds && hasAction ? Math.floor(items.length / 2) : undefined;
  const at = middleAt ?? items.findIndex((item) => item.value === value);
  // Every part names the variant, so that one stylesheet also fits mini-programs, which cannot match ancestors.
  const piece = (name: string, attrs: DomPartProps['attrs'] = {}) => part('tab-bar', name, { ...attrs, 'data-variant': variant });
  const active = (item: TabBarItemRef) => (variant && item.value === value ? 'true' : undefined);
  const drawn = (name: string) => piece(name, { 'aria-hidden': 'true' });
  return {
    // Not `data-floating`, which is what popups have.
    root: piece('root', { 'aria-label': view.label, 'data-detached': variant && view.floating ? '' : undefined }),
    /** Where the mark and the shape are. Set it as the style of the root. */
    place: variant ? { '--mk-tab-count': items.length + (middleAt === undefined ? 0 : 1), '--mk-tab-at': at < 0 ? -2 : at } : undefined,
    bar: piece('bar', { 'data-detached': variant && view.floating ? '' : undefined }),
    /** What the tabs lie on, with `surface` inside it. The capsule needs none. */
    ground: variant ? drawn('ground') : undefined,
    surface: drawn('surface'),
    mark: variant === 'line' || variant === 'pill' || variant === 'curve' ? piece('mark', { 'aria-hidden': 'true', 'data-none': at < 0 ? '' : undefined }) : undefined,
    /** `middle` is a button before the tab with this index: `disc` with the icon, then `middleLabel`. Without it, the action is beside the bar, in `action`. */
    middleAt,
    middle: { ...piece('middle', { type: 'button' }), events: { click: () => view.onAction?.() } } satisfies DomPartProps,
    disc: drawn('disc'),
    middleLabel: piece('middle-label'),
    action: piece('action'),
    getIcon: (item: TabBarItemRef) => piece('icon', { 'aria-hidden': 'true', 'data-active': active(item) }),
    getLabel: (item: TabBarItemRef) => piece('label', { 'data-active': active(item) }),
    /** The badge and its text, or `undefined` when there is none. */
    getBadge(item: TabBarItemRef): { part: DomPartProps; text: string } | undefined {
      const { badge, badgeLabel } = item;
      if (badge === undefined || badge === false) return undefined;
      return {
        part: piece('badge', {
          role: badgeLabel ? 'img' : undefined,
          'aria-label': badgeLabel,
          'data-dot': badge === true ? 'true' : undefined,
          'data-active': active(item),
        }),
        text: badge === true ? '' : typeof badge === 'number' && badge > 99 ? '99+' : String(badge),
      };
    },
    getTab(item: TabBarItemRef): DomPartProps {
      const link = item.href !== undefined;
      const selected = item.value === value;
      return {
        attrs: {
          ...piece('tab').attrs,
          type: link ? undefined : 'button',
          href: item.disabled ? undefined : item.href,
          disabled: link ? undefined : Boolean(item.disabled),
          'aria-disabled': link ? flag(item.disabled) : undefined,
          'aria-current': selected ? 'page' : undefined,
          'data-active': active(item),
          'data-value': item.value,
        },
        events: {
          click: (event: MouseEvent) => {
            // A click that opens a new tab leaves this page alone.
            if (item.disabled || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
            if (selected) view.onReselect?.(item.value);
            else view.onSelect(item.value);
          },
        },
      };
    },
  };
}

/** Scrolling this far down makes the bar small, and this far up brings it back. */
const MINIMIZE = 20;
const EXPAND = 12;

/** Makes the tab bar small while the page scrolls down. */
export function bindTabBarMinimize(bar: HTMLElement): () => void {
  const scroller = scrollerOf(bar);
  let last = scrollTopOf(scroller);
  let travelled = 0;
  const onScroll = () => {
    const top = Math.max(0, scrollTopOf(scroller));
    const by = top - last;
    last = top;
    if (Math.sign(by) !== Math.sign(travelled)) travelled = 0;
    travelled += by;
    if (travelled > MINIMIZE) bar.setAttribute('data-minimized', '');
    else if (travelled < -EXPAND || top === 0) bar.removeAttribute('data-minimized');
  };
  const expand = () => bar.removeAttribute('data-minimized');
  scroller.addEventListener('scroll', onScroll, { passive: true });
  bar.addEventListener('focusin', expand);
  return () => {
    scroller.removeEventListener('scroll', onScroll);
    bar.removeEventListener('focusin', expand);
  };
}

/* Search field */

export interface SearchFieldView {
  id: string;
  label: string;
  placeholder: string;
  clearLabel: string;
  name?: string;
}

export function createSearchFieldControl(config: {
  send: (event: InputEvent) => void;
  getInput: () => HTMLInputElement | null;
  onSubmit?: (value: string) => void;
  onCancel?: () => void;
}) {
  const { send, getInput, onSubmit, onCancel } = config;
  const clear = () => {
    send({ type: 'CLEAR' });
    getInput()?.focus();
  };
  return {
    connect(snapshot: InputSnapshot, view: SearchFieldView) {
      return {
        root: part('search-field', 'root', { role: 'search', 'data-focused': snapshot.focused ? '' : undefined }),
        field: {
          ...part('search-field', 'field', { 'data-disabled': flag(snapshot.disabled) }),
          events: {
            // A press on the icon or the edge is a press on the field.
            pointerdown: (event: PointerEvent) => {
              if ((event.target as Element).closest('input, button')) return;
              event.preventDefault();
              getInput()?.focus();
            },
          },
        } satisfies DomPartProps,
        icon: part('search-field', 'icon', { 'aria-hidden': 'true' }),
        input: {
          attrs: {
            ...part('search-field', 'control').attrs,
            id: view.id,
            type: 'search',
            enterkeyhint: 'search',
            autocomplete: 'off',
            name: view.name,
            value: snapshot.value,
            placeholder: view.placeholder,
            'aria-label': view.label,
            disabled: snapshot.disabled,
          },
          events: {
            input: (event: Event) => send({ type: 'CHANGE', value: (event.target as HTMLInputElement).value }),
            focus: () => send({ type: 'FOCUS' }),
            blur: () => send({ type: 'BLUR' }),
            keydown: (event: KeyboardEvent) => {
              if (isImeComposing(event)) return;
              if (event.key === 'Enter' && onSubmit) {
                event.preventDefault();
                onSubmit((event.target as HTMLInputElement).value);
              } else if (event.key === 'Escape' && snapshot.value) {
                event.preventDefault();
                event.stopPropagation();
                clear();
              }
            },
          },
        } satisfies DomPartProps,
        clear: {
          attrs: { ...part('search-field', 'clear').attrs, type: 'button', 'aria-label': view.clearLabel, tabindex: -1 },
          events: { click: clear },
        } satisfies DomPartProps,
        cancel: {
          attrs: { ...part('search-field', 'cancel').attrs, type: 'button' },
          events: {
            click: () => {
              send({ type: 'CLEAR' });
              getInput()?.blur();
              onCancel?.();
            },
          },
        } satisfies DomPartProps,
      };
    },
  };
}
