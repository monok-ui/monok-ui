/**
 * Floating action button, tip, edit menu and list index, written once for every web framework.
 * The `connect` functions are pure and safe on a server. The `bind` functions need a mounted element.
 */
import type { FloatingSide } from '@monok-ui/core';
import { bindFloating } from './floating.js';
import { isImeComposing, type DomPartProps } from './normalize.js';

const part = (scope: string, name: string, attrs: DomPartProps['attrs'] = {}): DomPartProps => ({
  attrs: { ...attrs, 'data-scope': scope, 'data-part': name },
});
const flag = (value: unknown): 'true' | undefined => (value ? 'true' : undefined);
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/* Fab */

export type FabPosition = 'bottom-end' | 'bottom-start' | 'bottom-center' | null;

export interface FabItemRef {
  id: string;
  label: string;
  onSelect?: () => void;
}

export interface FabView {
  id: string;
  label: string;
  extended: boolean;
  open: boolean;
  hasItems: boolean;
  position: FabPosition;
}

function fabMenuItems(root: HTMLElement): HTMLElement[] {
  return [...root.querySelectorAll<HTMLElement>('[data-scope="fab"][data-part="item"]:not(:disabled)')];
}

export function connectFab(
  view: FabView,
  actions: {
    onToggle: (focus?: 'first' | 'last') => void;
    onClose: () => void;
    onPress?: () => void;
    focusTrigger: () => void;
  }
) {
  const menuId = `${view.id}-menu`;
  const onRootKeyDown = (event: KeyboardEvent) => {
    if (isImeComposing(event) || !view.hasItems) return;
    if (event.key === 'Escape' && view.open) {
      event.preventDefault();
      event.stopPropagation();
      actions.onClose();
      actions.focusTrigger();
      return;
    }
    const items = fabMenuItems(event.currentTarget as HTMLElement);
    const target = event.target as HTMLElement;
    const isTrigger = target.matches('[data-scope="fab"][data-part="trigger"]');
    const index = items.indexOf(target);
    if (!view.open) {
      if (isTrigger && event.key === 'ArrowUp') {
        event.preventDefault();
        actions.onToggle('first');
      } else if (isTrigger && event.key === 'ArrowDown') {
        event.preventDefault();
        actions.onToggle('last');
      }
      return;
    }
    if (items.length === 0) return;
    if (isTrigger) {
      if (event.key === 'ArrowUp') {
        event.preventDefault();
        items[0]?.focus();
      } else if (event.key === 'ArrowDown') {
        event.preventDefault();
        items[items.length - 1]?.focus();
      } else if (event.key === 'Home') {
        event.preventDefault();
        items[items.length - 1]?.focus();
      } else if (event.key === 'End') {
        event.preventDefault();
        items[0]?.focus();
      }
      return;
    }
    if (index < 0) return;
    // Items are stacked bottom-to-top (index 0 closest above the trigger).
    const move: Record<string, number> = {
      ArrowUp: Math.min(items.length - 1, index + 1),
      ArrowDown: Math.max(0, index - 1),
      Home: items.length - 1,
      End: 0,
    };
    const next = move[event.key];
    if (next === undefined) return;
    event.preventDefault();
    items[next]?.focus();
  };

  return {
    root: {
      ...part('fab', 'root', {
        'data-position': view.position ?? undefined,
        'data-open': view.open && view.hasItems ? '' : undefined,
        'data-extended': view.extended ? '' : undefined,
      }),
      events: { keydown: onRootKeyDown },
    } satisfies DomPartProps,
    trigger: {
      attrs: {
        ...part('fab', 'trigger').attrs,
        type: 'button',
        'aria-label': view.extended ? undefined : view.label,
        'aria-haspopup': view.hasItems ? 'menu' : undefined,
        'aria-expanded': view.hasItems ? (view.open ? 'true' : 'false') : undefined,
        'aria-controls': view.hasItems && view.open ? menuId : undefined,
      },
      events: {
        click: () => {
          if (view.hasItems) actions.onToggle();
          else actions.onPress?.();
        },
      },
    } satisfies DomPartProps,
    icon: part('fab', 'icon', { 'aria-hidden': 'true' }),
    label: part('fab', 'label'),
    menu: part('fab', 'menu', { id: menuId, role: 'menu', 'aria-label': view.label }),
    itemIcon: part('fab', 'item-icon', { 'aria-hidden': 'true' }),
    itemLabel: part('fab', 'item-label'),
    getItem(item: FabItemRef, index: number, onSelect: () => void): DomPartProps {
      return {
        attrs: {
          ...part('fab', 'item').attrs,
          type: 'button',
          role: 'menuitem',
          'data-index': String(index),
        },
        events: {
          click: () => {
            onSelect();
            actions.onClose();
            actions.focusTrigger();
          },
        },
      };
    },
  };
}

/** Closes the FAB menu when pressing outside its root element. */
export function bindFabOutsidePress(root: HTMLElement, onClose: () => void): () => void {
  const onPointerDown = (event: PointerEvent) => {
    const target = event.target as Node | null;
    if (target && root.contains(target)) return;
    onClose();
  };
  root.ownerDocument.addEventListener('pointerdown', onPointerDown, true);
  return () => root.ownerDocument.removeEventListener('pointerdown', onPointerDown, true);
}

/* Tip */

export const TIP_ARROW_HEIGHT = 13;
export const TIP_RADIUS = 24;
export const TIP_ARROW_HALF_BASE = 15;

export interface TipActionRef {
  id: string;
  label: string;
  onSelect?: () => void;
}

export interface TipView {
  id: string;
  title?: string;
  closeLabel: string;
  inline: boolean;
  actionCount: number;
}

export function connectTip(view: TipView, onClose: () => void) {
  const titleId = `${view.id}-title`;
  return {
    panel: part('tip', 'panel', {
      id: view.id,
      role: 'region',
      'aria-labelledby': view.title ? titleId : undefined,
      'data-inline': view.inline ? '' : undefined,
    }),
    frame: part('tip', 'frame', { 'aria-hidden': 'true' }),
    body: part('tip', 'body'),
    icon: part('tip', 'icon', { 'aria-hidden': 'true' }),
    text: part('tip', 'text'),
    title: part('tip', 'title', { id: titleId }),
    description: part('tip', 'description'),
    close: {
      attrs: {
        ...part('tip', 'close').attrs,
        type: 'button',
        'aria-label': view.closeLabel,
      },
      events: { click: onClose },
    } satisfies DomPartProps,
    actions: part('tip', 'actions', { 'data-count': String(view.actionCount) }),
    getAction(action: TipActionRef, onSelect: () => void): DomPartProps {
      return {
        attrs: {
          ...part('tip', 'action').attrs,
          type: 'button',
        },
        events: { click: onSelect },
      };
    },
  };
}

/**
 * Builds a single closed SVG path for a rounded rectangle with a seamless arrow on one side.
 * The arrow height is reserved inside the box dimensions `[0..width] × [0..height]`.
 */
export function buildTipPath(
  width: number,
  height: number,
  side: FloatingSide,
  arrowPos: number,
  radius = TIP_RADIUS,
  arrowHeight = TIP_ARROW_HEIGHT,
  halfBase = TIP_ARROW_HALF_BASE
): string {
  const a = arrowHeight;
  const x0 = side === 'right' ? a : 0;
  const y0 = side === 'bottom' ? a : 0;
  const x1 = side === 'left' ? width - a : width;
  const y1 = side === 'top' ? height - a : height;
  const bw = Math.max(0, x1 - x0);
  const bh = Math.max(0, y1 - y0);
  const r = Math.min(radius, bw / 2, bh / 2);
  const hb = Math.min(halfBase, Math.max(6, (side === 'top' || side === 'bottom' ? bw : bh) / 2 - r));
  const f = (n: number) => Number(n.toFixed(2));
  const tipR = 2.6;

  // Arrow center clamped clear of the corner arcs.
  const cx = clamp(arrowPos, x0 + r + hb, x1 - r - hb);
  const cy = clamp(arrowPos, y0 + r + hb, y1 - r - hb);

  const segs: string[] = [];
  segs.push(`M ${f(x0 + r)} ${f(y0)}`);

  if (side === 'bottom') {
    segs.push(`L ${f(cx - hb)} ${f(y0)}`);
    segs.push(`Q ${f(cx - hb * 0.6)} ${f(y0)} ${f(cx - tipR)} ${f(y0 - a + tipR)}`);
    segs.push(`Q ${f(cx)} ${f(y0 - a)} ${f(cx + tipR)} ${f(y0 - a + tipR)}`);
    segs.push(`Q ${f(cx + hb * 0.6)} ${f(y0)} ${f(cx + hb)} ${f(y0)}`);
  }
  segs.push(`L ${f(x1 - r)} ${f(y0)}`);
  segs.push(`A ${f(r)} ${f(r)} 0 0 1 ${f(x1)} ${f(y0 + r)}`);

  if (side === 'left') {
    segs.push(`L ${f(x1)} ${f(cy - hb)}`);
    segs.push(`Q ${f(x1)} ${f(cy - hb * 0.6)} ${f(x1 + a - tipR)} ${f(cy - tipR)}`);
    segs.push(`Q ${f(x1 + a)} ${f(cy)} ${f(x1 + a - tipR)} ${f(cy + tipR)}`);
    segs.push(`Q ${f(x1)} ${f(cy + hb * 0.6)} ${f(x1)} ${f(cy + hb)}`);
  }
  segs.push(`L ${f(x1)} ${f(y1 - r)}`);
  segs.push(`A ${f(r)} ${f(r)} 0 0 1 ${f(x1 - r)} ${f(y1)}`);

  if (side === 'top') {
    segs.push(`L ${f(cx + hb)} ${f(y1)}`);
    segs.push(`Q ${f(cx + hb * 0.6)} ${f(y1)} ${f(cx + tipR)} ${f(y1 + a - tipR)}`);
    segs.push(`Q ${f(cx)} ${f(y1 + a)} ${f(cx - tipR)} ${f(y1 + a - tipR)}`);
    segs.push(`Q ${f(cx - hb * 0.6)} ${f(y1)} ${f(cx - hb)} ${f(y1)}`);
  }
  segs.push(`L ${f(x0 + r)} ${f(y1)}`);
  segs.push(`A ${f(r)} ${f(r)} 0 0 1 ${f(x0)} ${f(y1 - r)}`);

  if (side === 'right') {
    segs.push(`L ${f(x0)} ${f(cy + hb)}`);
    segs.push(`Q ${f(x0)} ${f(cy + hb * 0.6)} ${f(x0 - a + tipR)} ${f(cy + tipR)}`);
    segs.push(`Q ${f(x0 - a)} ${f(cy)} ${f(x0 - a + tipR)} ${f(cy - tipR)}`);
    segs.push(`Q ${f(x0)} ${f(cy - hb * 0.6)} ${f(x0)} ${f(cy - hb)}`);
  }
  segs.push(`L ${f(x0)} ${f(y0 + r)}`);
  segs.push(`A ${f(r)} ${f(r)} 0 0 1 ${f(x0 + r)} ${f(y0)}`);
  segs.push('Z');
  return segs.join(' ');
}

/** Positions a floating tip with `bindFloating` and shapes its glass and arrow outline as one piece. */
export function bindTip(options: {
  anchor: HTMLElement;
  panel: HTMLElement;
  side: FloatingSide;
  onEscape?: () => void;
}): () => void {
  const { anchor, panel, side, onEscape } = options;
  const stopFloating = bindFloating({
    anchor,
    floating: panel,
    side,
    align: 'center',
    sideOffset: 0,
  });

  const updateShape = () => {
    const actualSide = (panel.getAttribute('data-side') as FloatingSide) || side;
    const width = panel.offsetWidth;
    const height = panel.offsetHeight;
    if (width <= 0 || height <= 0) return;
    const aRect = anchor.getBoundingClientRect();
    const pRect = panel.getBoundingClientRect();
    const arrowPos =
      actualSide === 'top' || actualSide === 'bottom'
        ? aRect.left + aRect.width / 2 - pRect.left
        : aRect.top + aRect.height / 2 - pRect.top;
    const d = buildTipPath(width, height, actualSide, arrowPos);
    const maskSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><path d="${d}" fill="white"/></svg>`;
    const maskUrl = `url("data:image/svg+xml,${encodeURIComponent(maskSvg)}")`;
    panel.style.clipPath = '';
    panel.style.maskImage = maskUrl;
    panel.style.webkitMaskImage = maskUrl;
    panel.style.maskRepeat = 'no-repeat';
    panel.style.webkitMaskRepeat = 'no-repeat';
    panel.style.maskSize = '100% 100%';
    panel.style.webkitMaskSize = '100% 100%';
    const svg = panel.querySelector<SVGSVGElement>('[data-scope="tip"][data-part="frame"]');
    if (svg) {
      svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
      svg.setAttribute('width', String(width));
      svg.setAttribute('height', String(height));
      const pathEl = svg.querySelector('path');
      if (pathEl) pathEl.setAttribute('d', d);
    }
  };

  updateShape();
  const attrObserver = new MutationObserver(updateShape);
  attrObserver.observe(panel, { attributes: true, attributeFilter: ['data-side'] });
  const resizeObserver = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(updateShape);
  resizeObserver?.observe(anchor);
  resizeObserver?.observe(panel);
  window.addEventListener('scroll', updateShape, { capture: true, passive: true });
  window.addEventListener('resize', updateShape);

  const onKeyDown = (event: KeyboardEvent) => {
    if (!onEscape || isImeComposing(event) || event.defaultPrevented) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      onEscape();
    }
  };
  panel.ownerDocument.defaultView?.addEventListener('keydown', onKeyDown);

  return () => {
    stopFloating();
    attrObserver.disconnect();
    resizeObserver?.disconnect();
    window.removeEventListener('scroll', updateShape, { capture: true });
    window.removeEventListener('resize', updateShape);
    panel.ownerDocument.defaultView?.removeEventListener('keydown', onKeyDown);
  };
}

/* EditMenu */

export const EDIT_MENU_MAX_WIDTH = 356;
export const EDIT_MENU_GAP = 15;
export const EDIT_MENU_EDGE_PADDING = 8;

export interface EditMenuItemRef {
  id: string;
  label: string;
  destructive?: boolean;
  onSelect?: () => void;
}

/** Keeps the selection alive when the edit bar is pressed. */
function keepSelection(event: Event): void {
  event.preventDefault();
}

function moveInEditBar(event: KeyboardEvent, onEscape: () => void): void {
  if (isImeComposing(event)) return;
  if (event.key === 'Escape') {
    if (event.defaultPrevented) return;
    event.preventDefault();
    event.stopPropagation();
    onEscape();
    return;
  }
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  const bar = event.currentTarget as HTMLElement;
  const buttons = [
    ...bar.querySelectorAll<HTMLElement>(
      '[data-scope="edit-menu"]:is([data-part="item"], [data-part="more"]):not(:disabled)'
    ),
  ];
  const at = buttons.indexOf(event.target as HTMLElement);
  if (at < 0) return;
  const forward = getComputedStyle(bar).direction === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
  const back = forward === 'ArrowLeft' ? 'ArrowRight' : 'ArrowLeft';
  const to = { [forward]: at + 1, [back]: at - 1, Home: 0, End: buttons.length - 1 }[event.key];
  const next = to === undefined ? undefined : buttons[to];
  if (!next) return;
  event.preventDefault();
  next.focus();
}

export function connectEditMenu(
  view: { label: string; moreLabel: string },
  onEscape: () => void
) {
  return {
    root: part('edit-menu', 'root'),
    bar: {
      ...part('edit-menu', 'bar', { role: 'toolbar', 'aria-label': view.label }),
      events: {
        pointerdown: keepSelection,
        mousedown: keepSelection,
        keydown: (event: KeyboardEvent) => moveInEditBar(event, onEscape),
      },
    } satisfies DomPartProps,
    divider: part('edit-menu', 'divider', { 'aria-hidden': 'true' }),
    icon: part('edit-menu', 'icon', { 'aria-hidden': 'true' }),
    more: {
      attrs: {
        ...part('edit-menu', 'more').attrs,
        type: 'button',
        'aria-label': view.moreLabel,
      },
      events: {
        pointerdown: keepSelection,
        mousedown: keepSelection,
      },
    } satisfies DomPartProps,
    getItem(item: EditMenuItemRef, onSelect: () => void): DomPartProps {
      return {
        attrs: {
          ...part('edit-menu', 'item').attrs,
          type: 'button',
          'data-destructive': flag(item.destructive),
        },
        events: {
          pointerdown: keepSelection,
          mousedown: keepSelection,
          click: onSelect,
        },
      };
    },
  };
}

/** How many items fit inside `maxWidth`; the rest move behind the chevron button. */
export function computeEditMenuFitCount(
  widths: readonly number[],
  maxWidth: number,
  dividerWidth = 1,
  chevronSlotWidth = 44,
  outerInset = 4
): number {
  if (widths.length === 0) return 0;
  const totalAll =
    widths.reduce((sum, w) => sum + w, 0) + Math.max(0, widths.length - 1) * dividerWidth + outerInset;
  if (totalAll <= maxWidth) return widths.length;
  const budget = maxWidth - outerInset - chevronSlotWidth;
  let used = 0;
  let count = 0;
  for (let i = 0; i < widths.length; i++) {
    const next = used + widths[i]! + (i > 0 ? dividerWidth : 0) + dividerWidth;
    if (count > 0 && next > budget) break;
    used += widths[i]! + (i > 0 ? dividerWidth : 0);
    count += 1;
  }
  return Math.max(1, count);
}

export function getSelectionRectInside(root: HTMLElement): DOMRect | null {
  const selection = root.ownerDocument.getSelection();
  if (!selection || selection.isCollapsed || selection.rangeCount === 0) return null;
  if (!selection.toString().trim()) return null;
  const range = selection.getRangeAt(0);
  if (!root.contains(range.startContainer) || !root.contains(range.endContainer)) return null;
  const rect = range.getBoundingClientRect();
  if (rect.width > 0 || rect.height > 0) return rect;
  return range.getClientRects()[0] ?? null;
}

/** Places the edit menu bar above the selection, or below when there is no room. */
export function positionEditMenuBar(bar: HTMLElement, rect: DOMRect): void {
  const docEl = bar.ownerDocument.documentElement;
  const vw = docEl.clientWidth || window.innerWidth;
  const vh = docEl.clientHeight || window.innerHeight;
  const bw = bar.offsetWidth;
  const bh = bar.offsetHeight;
  const x = clamp(rect.left + rect.width / 2 - bw / 2, EDIT_MENU_EDGE_PADDING, Math.max(EDIT_MENU_EDGE_PADDING, vw - EDIT_MENU_EDGE_PADDING - bw));
  const above = rect.top - EDIT_MENU_GAP - bh;
  const side = above >= EDIT_MENU_EDGE_PADDING ? 'top' : 'bottom';
  const y =
    side === 'top'
      ? above
      : clamp(rect.bottom + EDIT_MENU_GAP, EDIT_MENU_EDGE_PADDING, Math.max(EDIT_MENU_EDGE_PADDING, vh - EDIT_MENU_EDGE_PADDING - bh));
  bar.style.position = 'fixed';
  bar.style.left = `${Math.round(x)}px`;
  bar.style.top = `${Math.round(y)}px`;
  bar.style.right = 'auto';
  bar.style.bottom = 'auto';
  bar.setAttribute('data-side', side);
}

/** Watches text selection inside `root` and handles `Alt+F10` focus entry. */
export function bindEditMenuArea(options: {
  root: HTMLElement;
  isOpen: () => boolean;
  isMenuOpen: () => boolean;
  onSelectionChange: (rect: DOMRect | null) => void;
  onAltF10: (rect: DOMRect | null, returnTo: HTMLElement | null) => void;
}): () => void {
  const { root, isOpen, isMenuOpen, onSelectionChange, onAltF10 } = options;
  const doc = root.ownerDocument;
  let timer = 0;

  const insideBar = (target: EventTarget | null) =>
    target instanceof Element && Boolean(target.closest('[data-scope="edit-menu"][data-part="bar"], [data-scope="menu"]'));

  const syncSelection = () => {
    const rect = getSelectionRectInside(root);
    onSelectionChange(rect);
  };

  const onPointerUp = (event: PointerEvent) => {
    if (insideBar(event.target)) return;
    clearTimeout(timer);
    timer = window.setTimeout(syncSelection, 0);
  };

  const onKeyUp = (event: KeyboardEvent) => {
    if (insideBar(event.target) || event.key === 'Escape' || event.altKey) return;
    if (!event.shiftKey && !event.ctrlKey && !event.metaKey) return;
    syncSelection();
  };

  const onSelection = () => {
    if (!isOpen() || isMenuOpen() || insideBar(doc.activeElement)) return;
    const rect = getSelectionRectInside(root);
    if (!rect) onSelectionChange(null);
    else onSelectionChange(rect);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (isImeComposing(event)) return;
    if (event.altKey && event.key === 'F10') {
      const rect = getSelectionRectInside(root);
      if (!rect && !root.contains(doc.activeElement) && !isOpen()) return;
      event.preventDefault();
      const active = doc.activeElement instanceof HTMLElement ? doc.activeElement : null;
      onAltF10(rect ?? root.getBoundingClientRect(), active);
    }
  };

  doc.addEventListener('pointerup', onPointerUp, true);
  doc.addEventListener('keyup', onKeyUp, true);
  doc.addEventListener('selectionchange', onSelection);
  doc.addEventListener('keydown', onKeyDown, true);
  return () => {
    clearTimeout(timer);
    doc.removeEventListener('pointerup', onPointerUp, true);
    doc.removeEventListener('keyup', onKeyUp, true);
    doc.removeEventListener('selectionchange', onSelection);
    doc.removeEventListener('keydown', onKeyDown, true);
  };
}

/** Keeps the open edit menu bar anchored to the current selection while scrolling or resizing. */
export function bindEditMenuPosition(bar: HTMLElement, root: HTMLElement, fallbackRect: DOMRect | null): () => void {
  const update = () => {
    const rect = getSelectionRectInside(root) ?? fallbackRect ?? root.getBoundingClientRect();
    positionEditMenuBar(bar, rect);
  };
  update();
  window.addEventListener('scroll', update, { capture: true, passive: true });
  window.addEventListener('resize', update);
  const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(update);
  observer?.observe(bar);
  return () => {
    window.removeEventListener('scroll', update, { capture: true });
    window.removeEventListener('resize', update);
    observer?.disconnect();
  };
}

/* ListIndex */

export const LIST_INDEX_ITEM_HEIGHT = 14;

export interface ListIndexItem {
  id: string;
  label: string;
}

export type ListIndexDisplayEntry =
  | { kind: 'item'; item: ListIndexItem; index: number }
  | { kind: 'dot'; key: string };

/**
 * When every letter fits at `itemHeight`, shows all of them.
 * Otherwise shows every second one (or fewer in very short containers) with a dot between.
 */
export function buildListIndexEntries(
  items: readonly ListIndexItem[],
  height: number,
  itemHeight = LIST_INDEX_ITEM_HEIGHT
): ListIndexDisplayEntry[] {
  const total = items.length;
  if (total === 0) return [];
  const maxSlots = Math.max(1, Math.floor(height / itemHeight));
  if (height <= 0 || total <= maxSlots) {
    return items.map((item, index) => ({ kind: 'item', item, index }));
  }
  const maxShown = Math.max(2, Math.floor((maxSlots + 1) / 2));
  const step = Math.max(2, Math.ceil((total - 1) / Math.max(1, maxShown - 1)));
  const entries: ListIndexDisplayEntry[] = [];
  for (let i = 0; i < total; i += step) {
    if (entries.length > 0) entries.push({ kind: 'dot', key: `dot-${i}` });
    entries.push({ kind: 'item', item: items[i]!, index: i });
  }
  const last = entries[entries.length - 1];
  if (last?.kind === 'item' && last.index !== total - 1) {
    entries.push({ kind: 'dot', key: `dot-end` });
    entries.push({ kind: 'item', item: items[total - 1]!, index: total - 1 });
  }
  return entries;
}

export function listIndexFromClientY(
  clientY: number,
  rect: DOMRect,
  count: number
): { index: number; ratio: number } {
  if (count <= 0) return { index: 0, ratio: 0 };
  const span = Math.max(1, rect.height - LIST_INDEX_ITEM_HEIGHT);
  const start = rect.top + LIST_INDEX_ITEM_HEIGHT / 2;
  const ratio = clamp((clientY - start) / span, 0, 1);
  return { index: Math.round(ratio * (count - 1)), ratio };
}

export function connectListIndex(view: {
  items: readonly ListIndexItem[];
  activeId?: string;
  label: string;
}) {
  const found = view.activeId === undefined ? -1 : view.items.findIndex((item) => item.id === view.activeId);
  const activeIndex = found >= 0 ? found : 0;
  const activeItem = view.items[activeIndex];
  return {
    root: part('list-index', 'root', {
      role: 'slider',
      tabindex: '0',
      'aria-orientation': 'vertical',
      'aria-label': view.label,
      'aria-valuemin': '0',
      'aria-valuemax': String(Math.max(0, view.items.length - 1)),
      'aria-valuenow': String(activeIndex),
      'aria-valuetext': activeItem?.label ?? '',
    }),
    letter: part('list-index', 'letter', { 'aria-hidden': 'true' }),
    dot: part('list-index', 'dot', { 'aria-hidden': 'true' }),
    bubble: part('list-index', 'bubble', { 'aria-hidden': 'true' }),
    activeIndex,
  };
}

/** Handles pointer scrub (updating bubble style directly) and keyboard slider navigation. */
export function bindListIndex(options: {
  element: HTMLElement;
  getItems: () => readonly ListIndexItem[];
  getActiveIndex: () => number;
  onSelect: (id: string, index: number) => void;
  onHeightChange?: (height: number) => void;
}): () => void {
  const { element, getItems, getActiveIndex, onSelect, onHeightChange } = options;
  let dragging = false;
  let pointerId = -1;
  let lastIndex = -1;

  const updateBubble = (ratio: number, label: string) => {
    const rect = element.getBoundingClientRect();
    const y = LIST_INDEX_ITEM_HEIGHT / 2 + ratio * Math.max(0, rect.height - LIST_INDEX_ITEM_HEIGHT);
    element.style.setProperty('--mk-list-index-y', `${Math.round(y)}px`);
    const bubble = element.querySelector<HTMLElement>('[data-scope="list-index"][data-part="bubble"]');
    if (bubble) bubble.textContent = label;
  };

  const selectAt = (clientY: number, force = false) => {
    const items = getItems();
    if (items.length === 0) return;
    const { index, ratio } = listIndexFromClientY(clientY, element.getBoundingClientRect(), items.length);
    const item = items[index]!;
    updateBubble(ratio, item.label);
    if (force || index !== lastIndex) {
      lastIndex = index;
      onSelect(item.id, index);
    }
  };

  const onPointerDown = (event: PointerEvent) => {
    if (event.button !== 0 || !event.isPrimary) return;
    event.preventDefault();
    dragging = true;
    pointerId = event.pointerId;
    lastIndex = -1;
    element.setAttribute('data-scrubbing', '');
    try {
      element.setPointerCapture(pointerId);
    } catch {
      // Synthetic events without a real pointer cannot capture.
    }
    selectAt(event.clientY, true);
  };

  const onPointerMove = (event: PointerEvent) => {
    if (!dragging || event.pointerId !== pointerId) return;
    selectAt(event.clientY);
  };

  const endDrag = (event: PointerEvent) => {
    if (!dragging || event.pointerId !== pointerId) return;
    dragging = false;
    pointerId = -1;
    element.removeAttribute('data-scrubbing');
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (isImeComposing(event)) return;
    const items = getItems();
    if (items.length === 0) return;
    const current = getActiveIndex();
    const moves: Record<string, number> = {
      ArrowDown: Math.min(items.length - 1, current + 1),
      ArrowUp: Math.max(0, current - 1),
      PageDown: Math.min(items.length - 1, current + 5),
      PageUp: Math.max(0, current - 5),
      Home: 0,
      End: items.length - 1,
    };
    const next = moves[event.key];
    if (next === undefined) return;
    event.preventDefault();
    const item = items[next]!;
    const ratio = items.length > 1 ? next / (items.length - 1) : 0;
    updateBubble(ratio, item.label);
    if (next !== current) onSelect(item.id, next);
  };

  element.addEventListener('pointerdown', onPointerDown);
  element.addEventListener('pointermove', onPointerMove);
  element.addEventListener('pointerup', endDrag);
  element.addEventListener('pointercancel', endDrag);
  element.addEventListener('keydown', onKeyDown);

  const reportHeight = () => onHeightChange?.(element.clientHeight);
  reportHeight();
  const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(reportHeight);
  observer?.observe(element);

  return () => {
    element.removeEventListener('pointerdown', onPointerDown);
    element.removeEventListener('pointermove', onPointerMove);
    element.removeEventListener('pointerup', endDrag);
    element.removeEventListener('pointercancel', endDrag);
    element.removeEventListener('keydown', onKeyDown);
    observer?.disconnect();
  };
}
