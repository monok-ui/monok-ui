/**
 * Browser markup, pointer drag reordering, and swatch radio-grid contracts for ReorderList and
 * ColorWell. Pure and SSR-safe at import time.
 */
import type { ReorderEvent, ReorderItemSnapshot, ReorderSnapshot } from '@monok-ui/core';
import { isImeComposing, type DomPartProps } from './normalize.js';
import { normalizeHexColor } from '@monok-ui/core';

export {
  DEFAULT_COLOR_SWATCHES,
  normalizeHexColor,
} from '@monok-ui/core';

const part = (scope: string, name: string, attrs: DomPartProps['attrs'] = {}): DomPartProps => ({
  attrs: { ...attrs, 'data-scope': scope, 'data-part': name },
});
const flag = (value: unknown): 'true' | undefined => (value ? 'true' : undefined);

/* ReorderList */

let stopKeepingFocus: (() => void) | undefined;

/**
 * Frameworks move rows in the document, some of them a frame later, and a moved button loses the focus.
 * This gives it back when the list changes. Only the latest move counts.
 */
function keepFocus(event: Event): void {
  stopKeepingFocus?.();
  const button = event.currentTarget as HTMLElement | null;
  const list = button?.closest('[data-scope="reorder-list"][data-part="list"]');
  const doc = button?.ownerDocument;
  const win = doc?.defaultView;
  if (!button || !list || !win || doc.activeElement !== button) return;
  const observer = new win.MutationObserver(() => {
    if (doc.activeElement === doc.body && button.isConnected) button.focus();
    else if (doc.activeElement !== button) stop();
  });
  const timer = win.setTimeout(() => stop(), 1000);
  const stop = () => {
    observer.disconnect();
    win.clearTimeout(timer);
    stopKeepingFocus = undefined;
  };
  stopKeepingFocus = stop;
  observer.observe(list, { childList: true });
}

export interface ReorderListItemData {
  id: string;
  label: string;
  description?: string;
  disabled?: boolean;
}

export interface ReorderListView {
  label: string;
  instructionsId: string;
  gripLabel: (itemLabel: string) => string;
  moveUpLabel: (itemLabel: string) => string;
  moveDownLabel: (itemLabel: string) => string;
}

export interface ReorderListParts {
  root: DomPartProps;
  instructions: DomPartProps;
  list: DomPartProps;
  announcer: DomPartProps;
  getItem: (item: ReorderItemSnapshot) => DomPartProps;
  getContent: () => DomPartProps;
  getIcon: () => DomPartProps;
  getText: () => DomPartProps;
  getLabel: () => DomPartProps;
  getDescription: () => DomPartProps;
  /** Button that moves the row one place without dragging. */
  getMove: (item: ReorderItemSnapshot, delta: -1 | 1) => DomPartProps;
  getGrip: (item: ReorderItemSnapshot) => DomPartProps;
}

export function connectReorderList(
  snapshot: ReorderSnapshot,
  send: (event: ReorderEvent) => void,
  view: ReorderListView
): ReorderListParts {
  return {
    root: part('reorder-list', 'root', {
      'data-dragging': flag(snapshot.activeId !== null),
      'data-disabled': flag(snapshot.disabled),
    }),
    instructions: part('reorder-list', 'instructions', { id: view.instructionsId }),
    list: part('reorder-list', 'list', { 'aria-label': view.label }),
    announcer: part('reorder-list', 'announcer', {
      role: 'status',
      'aria-live': 'polite',
      'aria-atomic': 'true',
    }),
    getItem(item) {
      return part('reorder-list', 'item', {
        'data-id': item.id,
        'data-active': flag(item.isActive),
        'data-disabled': flag(item.disabled),
      });
    },
    getContent() {
      return part('reorder-list', 'content');
    },
    getIcon() {
      return part('reorder-list', 'icon', { 'aria-hidden': 'true' });
    },
    getText() {
      return part('reorder-list', 'text');
    },
    getLabel() {
      return part('reorder-list', 'label');
    },
    getDescription() {
      return part('reorder-list', 'description');
    },
    getMove(item, delta) {
      const possible = delta < 0 ? item.canMoveUp : item.canMoveDown;
      return {
        attrs: {
          type: 'button',
          'aria-label': delta < 0 ? view.moveUpLabel(item.label) : view.moveDownLabel(item.label),
          disabled: item.disabled,
          // Not `disabled` at the ends of the list, so that the focus can stay on the button.
          'aria-disabled': flag(!possible),
          'data-scope': 'reorder-list',
          'data-part': 'move',
          'data-direction': delta < 0 ? 'up' : 'down',
        },
        events: {
          click: (event: Event) => {
            if (!possible) return;
            keepFocus(event);
            send({ type: 'MOVE_ITEM', id: item.id, delta });
          },
        },
      };
    },
    getGrip(item) {
      return {
        attrs: {
          type: 'button',
          'aria-label': view.gripLabel(item.label),
          'aria-pressed': item.isActive ? 'true' : 'false',
          'aria-describedby': view.instructionsId,
          disabled: item.disabled,
          'data-scope': 'reorder-list',
          'data-part': 'grip',
          'data-id': item.id,
          'data-active': flag(item.isActive),
        },
        events: {
          keydown: (event: KeyboardEvent) => {
            if (item.disabled || isImeComposing(event)) return;
            if (event.key === ' ' || event.key === 'Enter') {
              event.preventDefault();
              send(item.isActive ? { type: 'DROP' } : { type: 'PICK_UP', id: item.id });
            } else if (item.isActive && event.key === 'ArrowUp') {
              event.preventDefault();
              keepFocus(event);
              send({ type: 'MOVE_PREV' });
            } else if (item.isActive && event.key === 'ArrowDown') {
              event.preventDefault();
              keepFocus(event);
              send({ type: 'MOVE_NEXT' });
            } else if (item.isActive && event.key === 'Escape') {
              event.preventDefault();
              send({ type: 'CANCEL' });
            }
          },
        },
      };
    },
  };
}

function findScrollParent(el: HTMLElement): HTMLElement | null {
  const win = el.ownerDocument.defaultView;
  let current = el.parentElement;
  while (current && current !== el.ownerDocument.body) {
    if (win) {
      const overflowY = win.getComputedStyle(current).overflowY;
      if ((overflowY === 'auto' || overflowY === 'scroll') && current.scrollHeight > current.clientHeight) {
        return current;
      }
    }
    current = current.parentElement;
  }
  return null;
}

export interface ReorderDragOptions {
  isDisabled: () => boolean;
  onMove: (id: string, toIndex: number) => void;
}

/** Pointer-drag controller: lifts immediately from the grip, springs siblings out of the way, and edge-scrolls. */
export function attachReorderDrag(listEl: HTMLElement, options: ReorderDragOptions) {
  let active: {
    pointerId: number;
    id: string;
    originIndex: number;
    targetIndex: number;
    startY: number;
    startScrollTop: number;
    scrollParent: HTMLElement | null;
    dragEl: HTMLElement;
    gripEl: HTMLElement;
    rows: HTMLElement[];
    tops: number[];
    heights: number[];
    dragHeight: number;
    minTranslate: number;
    maxTranslate: number;
  } | null = null;

  const doc = listEl.ownerDocument;
  const win = doc.defaultView;

  const getRows = () =>
    Array.from(listEl.children).filter(
      (el): el is HTMLElement => el.getAttribute('data-scope') === 'reorder-list' && el.getAttribute('data-part') === 'item'
    );

  const resetStyles = (rows: HTMLElement[]) => {
    for (const row of rows) {
      row.style.transform = '';
      row.style.transition = '';
      row.style.zIndex = '';
      row.removeAttribute('data-lifting');
    }
    listEl.removeAttribute('data-pointer-dragging');
  };

  const scrollTopOf = () => (active?.scrollParent ? active.scrollParent.scrollTop : win?.scrollY ?? 0);
  let lastY = 0;
  let edgeFrame = 0;

  /** Scrolls for as long as the finger rests near an edge, and there is something left to scroll. */
  const scrollAtEdge = () => {
    edgeFrame = 0;
    if (!active || !win) return;
    const { scrollParent } = active;
    const edgeMargin = 44;
    const rect = scrollParent?.getBoundingClientRect();
    const past = {
      top: (rect?.top ?? 0) + edgeMargin - lastY,
      bottom: lastY - ((rect?.bottom ?? win.innerHeight) - edgeMargin),
    };
    const by = past.top > 0 ? -Math.max(2, past.top * 0.25) : past.bottom > 0 ? Math.max(2, past.bottom * 0.25) : 0;
    if (by === 0) return;
    const before = scrollTopOf();
    (scrollParent ?? win).scrollBy(0, by);
    if (scrollTopOf() === before) return;
    applyDragPosition(lastY);
    edgeFrame = win.requestAnimationFrame(scrollAtEdge);
  };

  const applyDragPosition = (clientY: number) => {
    if (!active) return;
    const { startScrollTop, startY, originIndex, rows, tops, heights, dragHeight, dragEl } = active;
    const currentScrollTop = scrollTopOf();

    const scrollDelta = currentScrollTop - startScrollTop;
    const rawTranslate = clientY - startY + scrollDelta;
    const translate = Math.max(active.minTranslate, Math.min(active.maxTranslate, rawTranslate));
    dragEl.style.transform = `translate3d(0, ${translate}px, 0) scale(1.035)`;

    const draggedCenter = tops[originIndex]! + translate + dragHeight / 2;
    let targetIndex = originIndex;

    for (let i = 0; i < rows.length; i += 1) {
      if (i === originIndex) continue;
      const row = rows[i]!;
      const rowCenter = tops[i]! + heights[i]! / 2;
      if (i > originIndex) {
        if (draggedCenter >= rowCenter) {
          row.style.transform = `translate3d(0, ${-dragHeight}px, 0)`;
          targetIndex = Math.max(targetIndex, i);
        } else {
          row.style.transform = '';
        }
      } else {
        if (draggedCenter <= rowCenter) {
          row.style.transform = `translate3d(0, ${dragHeight}px, 0)`;
          targetIndex = Math.min(targetIndex, i);
        } else {
          row.style.transform = '';
        }
      }
    }

    active.targetIndex = targetIndex;
  };

  const onPointerMove = (event: PointerEvent) => {
    if (!active || event.pointerId !== active.pointerId) return;
    event.preventDefault();
    lastY = event.clientY;
    applyDragPosition(lastY);
    if (!edgeFrame) scrollAtEdge();
  };

  const finish = (commit: boolean, event?: PointerEvent) => {
    if (!active) return;
    if (event && event.pointerId !== active.pointerId) return;
    const current = active;
    active = null;
    win?.cancelAnimationFrame(edgeFrame);
    edgeFrame = 0;
    try {
      current.gripEl.releasePointerCapture(current.pointerId);
    } catch {
      // Synthetic pointer events do not hold capture.
    }
    doc.removeEventListener('pointermove', onPointerMove);
    doc.removeEventListener('pointerup', onPointerUp);
    doc.removeEventListener('pointercancel', onPointerCancel);
    resetStyles(current.rows);

    if (commit && current.targetIndex !== current.originIndex) {
      options.onMove(current.id, current.targetIndex);
    }
  };

  const onPointerUp = (event: PointerEvent) => finish(true, event);
  const onPointerCancel = (event: PointerEvent) => finish(false, event);

  const onPointerDown = (event: PointerEvent) => {
    if (options.isDisabled() || active) return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    const target = event.target as HTMLElement | null;
    const gripEl = target?.closest<HTMLElement>('[data-scope="reorder-list"][data-part="grip"]');
    if (!gripEl || !listEl.contains(gripEl) || gripEl.hasAttribute('disabled')) return;
    const dragEl = gripEl.closest<HTMLElement>('[data-scope="reorder-list"][data-part="item"]');
    if (!dragEl) return;

    const rows = getRows();
    const originIndex = rows.indexOf(dragEl);
    const id = dragEl.getAttribute('data-id');
    if (originIndex < 0 || !id) return;

    event.preventDefault();
    const tops = rows.map((row) => row.offsetTop);
    const heights = rows.map((row) => row.offsetHeight);
    const dragTop = tops[originIndex]!;
    const dragHeight = heights[originIndex]!;
    const lastIndex = rows.length - 1;
    const minTop = tops[0]!;
    const maxBottom = tops[lastIndex]! + heights[lastIndex]!;
    const scrollParent = findScrollParent(listEl);

    active = {
      pointerId: event.pointerId,
      id,
      originIndex,
      targetIndex: originIndex,
      startY: event.clientY,
      startScrollTop: scrollParent ? scrollParent.scrollTop : win?.scrollY ?? 0,
      scrollParent,
      dragEl,
      gripEl,
      rows,
      tops,
      heights,
      dragHeight,
      minTranslate: minTop - dragTop,
      maxTranslate: maxBottom - dragHeight - dragTop,
    };

    try {
      gripEl.setPointerCapture(event.pointerId);
    } catch {
      // Ignore when pointerId is synthetic.
    }

    listEl.setAttribute('data-pointer-dragging', 'true');
    dragEl.setAttribute('data-lifting', 'true');
    dragEl.style.zIndex = '2';
    dragEl.style.transition = 'box-shadow 180ms ease';
    dragEl.style.transform = 'translate3d(0, 0, 0) scale(1.035)';
    for (const row of rows) {
      if (row !== dragEl) {
        row.style.transition = 'transform var(--mk-glass-spring-glide-dur, 260ms) var(--mk-glass-spring-glide, cubic-bezier(0.22, 1, 0.36, 1))';
      }
    }

    doc.addEventListener('pointermove', onPointerMove);
    doc.addEventListener('pointerup', onPointerUp);
    doc.addEventListener('pointercancel', onPointerCancel);
  };

  listEl.addEventListener('pointerdown', onPointerDown);

  return {
    destroy() {
      finish(false);
      listEl.removeEventListener('pointerdown', onPointerDown);
    },
  };
}

/* ColorWell */

export interface ColorWellView {
  value: string;
  label: string;
  customLabel: string;
  disabled?: boolean;
  swatches: readonly string[];
  columns?: number;
  direction?: 'ltr' | 'rtl';
  onSelect: (hex: string) => void;
}

export interface ColorWellParts {
  trigger: DomPartProps;
  ring: DomPartProps;
  swatchPreview: DomPartProps;
  panel: DomPartProps;
  grid: DomPartProps;
  getSwatch: (hex: string, index: number) => DomPartProps;
  customRow: DomPartProps;
  customLabel: DomPartProps;
  customInput: DomPartProps;
  normalizedSwatches: string[];
  checkedIndex: number;
}

function isRtlElement(el: HTMLElement | null, fallback?: 'ltr' | 'rtl'): boolean {
  if (el) {
    if (el.closest('[dir="rtl"]') !== null) return true;
    if (el.closest('[dir="ltr"]') !== null) return false;
    const win = el.ownerDocument.defaultView;
    const dir = win?.getComputedStyle(el).direction;
    if (dir === 'rtl' || dir === 'ltr') return dir === 'rtl';
  }
  return fallback === 'rtl';
}

export function connectColorWell(view: ColorWellView): ColorWellParts {
  const disabled = Boolean(view.disabled);
  const current = normalizeHexColor(view.value);
  const normalizedSwatches = view.swatches.map((hex) => normalizeHexColor(hex, '#000000'));
  const checkedIndex = normalizedSwatches.findIndex((hex) => hex === current);
  const activeTabIndex = checkedIndex >= 0 ? checkedIndex : 0;
  const cols = Math.max(1, view.columns ?? Math.min(5, normalizedSwatches.length || 1));

  const moveFocus = (event: KeyboardEvent, targetIndex: number) => {
    const el = event.currentTarget as HTMLElement | null;
    const grid = el?.closest('[data-scope="color-well"][data-part="grid"]');
    const radios = grid ? Array.from(grid.querySelectorAll<HTMLElement>('[role="radio"]')) : [];
    const target = radios[targetIndex];
    const hex = normalizedSwatches[targetIndex];
    if (hex) view.onSelect(hex);
    if (target) target.focus();
  };

  return {
    normalizedSwatches,
    checkedIndex,
    trigger: {
      attrs: {
        type: 'button',
        'aria-label': `${view.label}: ${current}`,
        disabled,
        'data-scope': 'color-well',
        'data-part': 'trigger',
        'data-disabled': flag(disabled),
      },
    },
    ring: part('color-well', 'ring', { 'aria-hidden': 'true' }),
    swatchPreview: part('color-well', 'preview', { 'aria-hidden': 'true' }),
    panel: part('color-well', 'panel'),
    grid: part('color-well', 'grid', {
      role: 'radiogroup',
      'aria-label': view.label,
    }),
    getSwatch(hex, index) {
      const checked = index === checkedIndex;
      const tabIndex = index === activeTabIndex ? 0 : -1;
      return {
        attrs: {
          type: 'button',
          role: 'radio',
          'aria-checked': checked ? 'true' : 'false',
          'aria-label': hex,
          tabindex: tabIndex,
          'data-scope': 'color-well',
          'data-part': 'swatch',
          'data-value': hex,
          'data-checked': flag(checked),
        },
        events: {
          click: () => {
            if (!disabled) view.onSelect(hex);
          },
          keydown: (event: KeyboardEvent) => {
            if (disabled || isImeComposing(event)) return;
            const total = normalizedSwatches.length;
            if (total === 0) return;
            const rtl = isRtlElement(event.currentTarget as HTMLElement | null, view.direction);
            let next = -1;
            if (event.key === 'ArrowRight') next = (index + (rtl ? -1 : 1) + total) % total;
            else if (event.key === 'ArrowLeft') next = (index + (rtl ? 1 : -1) + total) % total;
            else if (event.key === 'ArrowDown') next = (index + cols) % total;
            else if (event.key === 'ArrowUp') next = (index - cols + total) % total;
            else if (event.key === 'Home') next = 0;
            else if (event.key === 'End') next = total - 1;
            else if (event.key === ' ' || event.key === 'Enter') {
              event.preventDefault();
              view.onSelect(hex);
              return;
            }
            if (next >= 0) {
              event.preventDefault();
              moveFocus(event, next);
            }
          },
        },
      };
    },
    customRow: part('color-well', 'custom'),
    customLabel: part('color-well', 'custom-label'),
    customInput: {
      attrs: {
        type: 'color',
        value: current,
        disabled,
        'aria-label': view.customLabel,
        'data-scope': 'color-well',
        'data-part': 'custom-input',
      },
      events: {
        input: (event: Event) => {
          const target = event.target as HTMLInputElement;
          view.onSelect(normalizeHexColor(target.value, current));
        },
        change: (event: Event) => {
          const target = event.target as HTMLInputElement;
          view.onSelect(normalizeHexColor(target.value, current));
        },
      },
    },
  };
}
