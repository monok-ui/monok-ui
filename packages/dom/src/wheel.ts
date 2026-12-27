/**
 * Browser markup, scroll snapping, 3D tilt, keyboard navigation and locale-aware date/time
 * helpers for WheelPicker and WheelDatePicker. Pure and SSR-safe at import time.
 */
import { findNearestEnabledWheelIndex, type WheelColumn, type WheelItem, type WheelValue } from '@monok-ui/core';
import { isImeComposing, type DomPartProps } from './normalize.js';

export {
  applyWheelDateSelection,
  buildWheelDatePickerModel,
  daysInMonth,
  findNearestEnabledWheelIndex,
  formatWheelDateValue,
  parseWheelDateValue,
  resolveWheelValue,
  type WheelColumn,
  type WheelDateLabels,
  type WheelDateParts,
  type WheelDatePickerMode,
  type WheelDatePickerModel,
  type WheelItem,
  type WheelValue,
} from '@monok-ui/core';

const part = (scope: string, name: string, attrs: DomPartProps['attrs'] = {}): DomPartProps => ({
  attrs: { ...attrs, 'data-scope': scope, 'data-part': name },
});
const flag = (value: unknown): 'true' | undefined => (value ? 'true' : undefined);
const clamp = (value: number, min: number, max: number): number => Math.min(max, Math.max(min, value));

/* WheelPicker */

export interface WheelPickerView {
  id: string;
  columns: readonly WheelColumn[];
  value: WheelValue;
  disabled?: boolean;
  label: string;
  onSelect: (columnId: string, value: string, index: number) => void;
}

export interface WheelPickerParts {
  root: DomPartProps;
  highlight: DomPartProps;
  getColumn: (column: WheelColumn) => DomPartProps;
  getList: (column: WheelColumn) => DomPartProps;
  getItem: (column: WheelColumn, item: WheelItem, index: number) => DomPartProps;
  getItemLabel: () => DomPartProps;
  getSuffix: () => DomPartProps;
  getActiveIndex: (column: WheelColumn) => number;
}

function findFirstEnabledIndex(items: readonly WheelItem[]): number {
  return items.findIndex((item) => !item.disabled);
}

function findLastEnabledIndex(items: readonly WheelItem[]): number {
  for (let i = items.length - 1; i >= 0; i -= 1) {
    if (!items[i]?.disabled) return i;
  }
  return -1;
}

export function wheelOptionId(baseId: string, columnId: string, index: number): string {
  return `${baseId}-${columnId}-opt-${index}`;
}

export interface WheelTypeaheadState {
  buffer: string;
  timer: ReturnType<typeof setTimeout> | null;
}

export function createWheelTypeahead(): WheelTypeaheadState {
  return { buffer: '', timer: null };
}

export function clearWheelTypeahead(state: WheelTypeaheadState): void {
  if (state.timer !== null) {
    clearTimeout(state.timer);
    state.timer = null;
  }
  state.buffer = '';
}

function matchTypeahead(
  items: readonly WheelItem[],
  query: string,
  startIndex: number
): number {
  const needle = query.toLowerCase();
  const single = needle.length === 1;
  const offset = single ? 1 : 0;
  for (let step = 0; step < items.length; step += 1) {
    const index = (Math.max(0, startIndex) + offset + step) % items.length;
    const item = items[index];
    if (item && !item.disabled && item.label.toLowerCase().startsWith(needle)) {
      return index;
    }
  }
  return -1;
}

export function connectWheelPicker(
  view: WheelPickerView,
  typeahead?: WheelTypeaheadState
): WheelPickerParts {
  const disabled = Boolean(view.disabled);
  const activeIndices = new Map<string, number>();

  for (const column of view.columns) {
    const rawIndex = column.items.findIndex((item) => item.value === view.value[column.id]);
    const idx = rawIndex >= 0 ? rawIndex : Math.max(0, findFirstEnabledIndex(column.items));
    activeIndices.set(column.id, idx);
  }

  return {
    root: part('wheel-picker', 'root', {
      role: 'group',
      'aria-label': view.label,
      'aria-disabled': flag(disabled),
      'data-disabled': flag(disabled),
    }),
    highlight: part('wheel-picker', 'highlight', { 'aria-hidden': 'true' }),
    getActiveIndex(column) {
      return activeIndices.get(column.id) ?? 0;
    },
    getColumn(column) {
      return part('wheel-picker', 'column', {
        'data-column': column.id,
      });
    },
    getList(column) {
      const activeIndex = activeIndices.get(column.id) ?? 0;
      const activeId =
        column.items.length > 0 ? wheelOptionId(view.id, column.id, activeIndex) : undefined;
      return {
        attrs: {
          role: 'listbox',
          'aria-label': column.label,
          'aria-activedescendant': activeId,
          'aria-disabled': flag(disabled),
          tabindex: disabled ? -1 : 0,
          'data-scope': 'wheel-picker',
          'data-part': 'list',
          'data-column': column.id,
        },
        events: {
          keydown: (event: KeyboardEvent) => {
            if (disabled || isImeComposing(event) || event.ctrlKey || event.metaKey || event.altKey) return;
            const items = column.items;
            if (items.length === 0) return;
            const current = activeIndices.get(column.id) ?? 0;
            let next = -1;

            if (event.key === 'ArrowDown') {
              event.preventDefault();
              next = findNearestEnabledWheelIndex(items, current + 1, 1);
            } else if (event.key === 'ArrowUp') {
              event.preventDefault();
              next = findNearestEnabledWheelIndex(items, current - 1, -1);
            } else if (event.key === 'PageDown') {
              event.preventDefault();
              next = findNearestEnabledWheelIndex(items, Math.min(items.length - 1, current + 5), -1);
            } else if (event.key === 'PageUp') {
              event.preventDefault();
              next = findNearestEnabledWheelIndex(items, Math.max(0, current - 5), 1);
            } else if (event.key === 'Home') {
              event.preventDefault();
              next = findFirstEnabledIndex(items);
            } else if (event.key === 'End') {
              event.preventDefault();
              next = findLastEnabledIndex(items);
            } else if (event.key.length === 1 && event.key !== ' ') {
              event.preventDefault();
              if (typeahead) {
                if (typeahead.timer !== null) clearTimeout(typeahead.timer);
                typeahead.buffer += event.key;
                typeahead.timer = setTimeout(() => {
                  typeahead.buffer = '';
                  typeahead.timer = null;
                }, 500);
                next = matchTypeahead(items, typeahead.buffer, current);
                if (next < 0 && typeahead.buffer.length > 1) {
                  typeahead.buffer = event.key;
                  next = matchTypeahead(items, typeahead.buffer, current);
                }
              } else {
                next = matchTypeahead(items, event.key, current);
              }
            }

            if (next >= 0 && next !== current) {
              const target = items[next];
              if (target && !target.disabled) {
                view.onSelect(column.id, target.value, next);
              }
            }
          },
        },
      };
    },
    getItem(column, item, index) {
      const activeIndex = activeIndices.get(column.id) ?? 0;
      const selected = index === activeIndex;
      const itemDisabled = disabled || Boolean(item.disabled);
      return {
        attrs: {
          id: wheelOptionId(view.id, column.id, index),
          role: 'option',
          'aria-selected': selected ? 'true' : 'false',
          'aria-disabled': flag(itemDisabled),
          'data-scope': 'wheel-picker',
          'data-part': 'item',
          'data-value': item.value,
          'data-selected': flag(selected),
          'data-disabled': flag(itemDisabled),
        },
        events: {
          click: () => {
            if (itemDisabled) return;
            view.onSelect(column.id, item.value, index);
          },
        },
      };
    },
    getItemLabel() {
      return part('wheel-picker', 'item-label');
    },
    getSuffix() {
      return part('wheel-picker', 'suffix', { 'aria-hidden': 'true' });
    },
  };
}

/** Measures the rendered row height of a wheel column, defaulting to 36 px. */
export function getWheelItemHeight(listEl: HTMLElement): number {
  const first = listEl.querySelector<HTMLElement>('[data-part="item"]');
  if (first && first.offsetHeight > 0) return first.offsetHeight;
  const win = listEl.ownerDocument.defaultView;
  if (win) {
    const raw = Number.parseFloat(win.getComputedStyle(listEl).getPropertyValue('--mk-wheel-item-height'));
    if (Number.isFinite(raw) && raw > 0) return raw;
  }
  return 36;
}

/** Applies scroll-linked 3D cylinder rotation and fading to every item in a wheel column. */
export function updateWheelTransforms(listEl: HTMLElement, reducedMotion: boolean): void {
  const itemHeight = getWheelItemHeight(listEl);
  // Measure the real column height rather than an unset property.
  const colHeight = listEl.clientHeight || 216;
  const scrollTop = listEl.scrollTop;
  const itemsFit = Math.ceil(colHeight / itemHeight / 2) + 1;
  const items = listEl.querySelectorAll<HTMLElement>('[data-part="item"]');

  for (let i = 0; i < items.length; i += 1) {
    const itemEl = items[i]!;
    const labelEl = itemEl.firstElementChild as HTMLElement | null;
    const itemOffset = itemEl.offsetTop - (colHeight - itemHeight) / 2 - scrollTop;
    const percentage = itemOffset / itemHeight;
    const absPct = Math.abs(percentage);
    itemEl.toggleAttribute('data-far', absPct > itemsFit);
    if (!labelEl) continue;

    if (reducedMotion) {
      labelEl.style.transform = '';
      labelEl.style.opacity = '';
    } else {
      const angle = clamp(-24 * percentage, -180, 180);
      labelEl.style.transform = `translate3d(0, ${-percentage * itemHeight}px, -100px) rotateX(${angle}deg)`;
      labelEl.style.opacity = String(Math.max(0.35, 1 - absPct * 0.2));
    }
  }
}

export function scrollWheelColumnToIndex(listEl: HTMLElement, index: number, smooth = false): void {
  const itemHeight = getWheelItemHeight(listEl);
  const targetTop = Math.max(0, index * itemHeight);
  if (Math.abs(listEl.scrollTop - targetTop) < 0.5) {
    updateWheelTransforms(listEl, prefersReducedMotion(listEl));
    return;
  }
  if (smooth && typeof listEl.scrollTo === 'function') {
    listEl.scrollTo({ top: targetTop, behavior: 'smooth' });
  } else {
    listEl.scrollTop = targetTop;
  }
  updateWheelTransforms(listEl, prefersReducedMotion(listEl));
}

function prefersReducedMotion(el: HTMLElement): boolean {
  const win = el.ownerDocument.defaultView;
  return Boolean(win?.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
}

export interface WheelColumnControllerOptions {
  getItems: () => readonly WheelItem[];
  onSnap: (value: string, index: number) => void;
}

/** Wires scroll-linked 3D rotation and settle-time disabled-item snapping on a column list element. */
export function attachWheelColumn(listEl: HTMLElement, options: WheelColumnControllerOptions) {
  let rafId: number | null = null;
  let settleTimer: ReturnType<typeof setTimeout> | null = null;
  let destroyed = false;
  let programmatic = false;
  let programmaticTimer: ReturnType<typeof setTimeout> | null = null;

  const scheduleTransforms = () => {
    if (destroyed || rafId !== null) return;
    const win = listEl.ownerDocument.defaultView;
    const run = () => {
      rafId = null;
      if (!destroyed) updateWheelTransforms(listEl, prefersReducedMotion(listEl));
    };
    if (win?.requestAnimationFrame) rafId = win.requestAnimationFrame(run);
    else run();
  };

  const settle = () => {
    if (destroyed) return;
    if (settleTimer !== null) {
      clearTimeout(settleTimer);
      settleTimer = null;
    }
    if (programmatic) return;
    const items = options.getItems();
    if (items.length === 0) return;
    const itemHeight = getWheelItemHeight(listEl);
    const rawIndex = clamp(Math.round(listEl.scrollTop / itemHeight), 0, items.length - 1);
    const safeIndex = findNearestEnabledWheelIndex(items, rawIndex);
    if (safeIndex < 0) return;
    if (safeIndex !== rawIndex) {
      programmatic = true;
      listEl.scrollTop = safeIndex * itemHeight;
      updateWheelTransforms(listEl, prefersReducedMotion(listEl));
      if (programmaticTimer !== null) clearTimeout(programmaticTimer);
      programmaticTimer = setTimeout(() => {
        programmatic = false;
        programmaticTimer = null;
      }, 60);
    }
    const item = items[safeIndex];
    if (item) options.onSnap(item.value, safeIndex);
  };

  const onScroll = () => {
    scheduleTransforms();
    if (settleTimer !== null) clearTimeout(settleTimer);
    settleTimer = setTimeout(settle, 120);
  };

  const onScrollEnd = () => {
    settle();
  };

  const win = listEl.ownerDocument.defaultView;
  const motionQuery = win?.matchMedia?.('(prefers-reduced-motion: reduce)') ?? null;
  const onMotionChange = () => scheduleTransforms();

  listEl.addEventListener('scroll', onScroll, { passive: true });
  listEl.addEventListener('scrollend', onScrollEnd);
  motionQuery?.addEventListener?.('change', onMotionChange);
  updateWheelTransforms(listEl, prefersReducedMotion(listEl));
  scheduleTransforms();

  return {
    syncIndex(index: number) {
      if (destroyed) return;
      const itemHeight = getWheelItemHeight(listEl);
      const targetTop = Math.max(0, index * itemHeight);
      if (Math.abs(listEl.scrollTop - targetTop) >= 0.5) {
        programmatic = true;
        if (settleTimer !== null) {
          clearTimeout(settleTimer);
          settleTimer = null;
        }
        listEl.scrollTop = targetTop;
        if (programmaticTimer !== null) clearTimeout(programmaticTimer);
        programmaticTimer = setTimeout(() => {
          programmatic = false;
          programmaticTimer = null;
        }, 160);
      }
      updateWheelTransforms(listEl, prefersReducedMotion(listEl));
      scheduleTransforms();
    },
    destroy() {
      destroyed = true;
      if (rafId !== null) listEl.ownerDocument.defaultView?.cancelAnimationFrame?.(rafId);
      if (settleTimer !== null) clearTimeout(settleTimer);
      if (programmaticTimer !== null) clearTimeout(programmaticTimer);
      listEl.removeEventListener('scroll', onScroll);
      listEl.removeEventListener('scrollend', onScrollEnd);
      motionQuery?.removeEventListener?.('change', onMotionChange);
    },
  };
}
