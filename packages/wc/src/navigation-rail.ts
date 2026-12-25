import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_NAVIGATION_RAIL_TAG = 'mk-wc-navigation-rail';

export type MonokNavigationRailMode = 'compact' | 'medium' | 'expanded';

export interface MonokNavigationRailChangeDetail {
  activeId: string;
  mode: MonokNavigationRailMode;
  source: 'item' | 'toggle';
}

function normalizeMode(raw: string | null): MonokNavigationRailMode {
  if (raw === 'compact' || raw === 'medium' || raw === 'expanded') {
    return raw;
  }
  return 'medium';
}

function isItemOwnDisabled(el: HTMLElement): boolean {
  if (el instanceof HTMLButtonElement && el.disabled) return true;
  if (el.hasAttribute('disabled') && el.getAttribute('disabled') !== 'false') return true;
  return el.getAttribute('aria-disabled') === 'true';
}

function readItemId(el: HTMLElement, index: number): string {
  return (
    el.getAttribute('data-value')?.trim() ||
    el.getAttribute('data-id')?.trim() ||
    el.id.trim() ||
    String(index)
  );
}

/**
 * Tier-2 Light DOM Web Component enhancer for `<mk-wc-navigation-rail>`.
 * Strictly non-destructive: enhances host `[data-part="toggle"]` and `[data-part="item"]`
 * nodes with `mode` (`compact | medium | expanded`), `aria-expanded`, `aria-current="page"`,
 * single-tab-stop roving Arrow/Home/End focus (RTL-aware in compact horizontal bar mode),
 * `mk-change` CustomEvents, and disconnected `attributeChangedCallback` guard.
 */
export class MonokNavigationRailElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['mode', 'active', 'disabled', 'label'];
  }

  private attached = false;
  private initialized = false;
  private reflecting = false;
  private currentMode: MonokNavigationRailMode = 'medium';
  private activeItemId = '';
  private focusedIndex = 0;

  get mode(): MonokNavigationRailMode {
    return this.currentMode;
  }

  set mode(next: MonokNavigationRailMode) {
    const normalized = normalizeMode(next);
    this.currentMode = normalized;
    this.reflectAttr('mode', normalized);
    if (this.isConnected) {
      this.syncState();
    }
  }

  get active(): string {
    return this.activeItemId;
  }

  set active(next: string) {
    this.activeItemId = next;
    this.reflectAttr('active', next || null);
    if (this.isConnected) {
      const items = this.getItems();
      const idx = items.findIndex((el, i) => readItemId(el, i) === next);
      if (idx >= 0 && !isItemOwnDisabled(items[idx]!)) {
        this.focusedIndex = idx;
      }
      this.syncState();
    }
  }

  get disabled(): boolean {
    return this.hasAttribute('disabled') && this.getAttribute('disabled') !== 'false';
  }

  set disabled(next: boolean) {
    if (next) {
      this.setAttribute('disabled', '');
    } else {
      this.removeAttribute('disabled');
    }
  }

  connectedCallback(): void {
    if (!this.attached) {
      this.addEventListener('click', this.handleClick);
      this.addEventListener('keydown', this.handleKeyDown);
      this.addEventListener('focusin', this.handleFocusIn);
      this.attached = true;
    }

    if (!this.initialized) {
      this.currentMode = normalizeMode(this.getAttribute('mode'));
      const items = this.getItems();
      const attrActive = this.getAttribute('active')?.trim() ?? '';
      if (attrActive) {
        this.activeItemId = attrActive;
      } else {
        const currentElIdx = items.findIndex(
          (el) => el.getAttribute('aria-current') === 'page' && !isItemOwnDisabled(el)
        );
        const firstEnabledIdx = items.findIndex((el) => !isItemOwnDisabled(el));
        const resolvedIdx = currentElIdx >= 0 ? currentElIdx : firstEnabledIdx;
        if (resolvedIdx >= 0) {
          this.activeItemId = readItemId(items[resolvedIdx]!, resolvedIdx);
          this.focusedIndex = resolvedIdx;
        }
      }
      const matchedIdx = items.findIndex((el, i) => readItemId(el, i) === this.activeItemId);
      if (matchedIdx >= 0 && !isItemOwnDisabled(items[matchedIdx]!)) {
        this.focusedIndex = matchedIdx;
      } else {
        this.focusedIndex = Math.max(0, items.findIndex((el) => !isItemOwnDisabled(el)));
      }
      this.initialized = true;
    }

    this.syncState();
  }

  disconnectedCallback(): void {
    if (this.attached) {
      this.removeEventListener('click', this.handleClick);
      this.removeEventListener('keydown', this.handleKeyDown);
      this.removeEventListener('focusin', this.handleFocusIn);
      this.attached = false;
    }
  }

  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null): void {
    if (oldValue === newValue) return;
    if (!this.isConnected) return;
    if (this.reflecting) return;

    if (name === 'mode') {
      this.currentMode = normalizeMode(newValue);
    } else if (name === 'active') {
      this.activeItemId = newValue?.trim() ?? '';
      const items = this.getItems();
      const idx = items.findIndex((el, i) => readItemId(el, i) === this.activeItemId);
      if (idx >= 0 && !isItemOwnDisabled(items[idx]!)) {
        this.focusedIndex = idx;
      }
    }

    this.syncState();
  }

  /** Re-sync roving tabindex, RTL direction, and ARIA attributes after DOM updates. */
  refresh(): void {
    if (!this.isConnected) return;
    this.syncState();
  }

  /** Programmatically select a navigation item by id / data-value. */
  select(id: string): boolean {
    if (this.disabled) return false;
    const items = this.getItems();
    const idx = items.findIndex((el, i) => readItemId(el, i) === id);
    if (idx < 0 || isItemOwnDisabled(items[idx]!)) return false;
    return this.selectAt(idx, items);
  }

  /** Toggle between `medium` and `expanded` (no-op when `compact` or `disabled`). */
  toggleExpanded(): boolean {
    if (this.disabled || this.currentMode === 'compact') return false;
    const nextMode: MonokNavigationRailMode = this.currentMode === 'expanded' ? 'medium' : 'expanded';
    this.currentMode = nextMode;
    this.reflectAttr('mode', nextMode);
    this.syncState();
    this.dispatchEvent(
      new CustomEvent<MonokNavigationRailChangeDetail>('mk-change', {
        bubbles: true,
        composed: true,
        detail: { activeId: this.activeItemId, mode: nextMode, source: 'toggle' },
      })
    );
    return true;
  }

  private reflectAttr(name: string, value: string | null): void {
    this.reflecting = true;
    try {
      if (value === null) {
        this.removeAttribute(name);
      } else if (this.getAttribute(name) !== value) {
        this.setAttribute(name, value);
      }
    } finally {
      this.reflecting = false;
    }
  }

  private isRtl(): boolean {
    const dirHost = this.closest<HTMLElement>('[dir]');
    const dir =
      dirHost?.getAttribute('dir') ??
      (typeof document !== 'undefined' ? document.documentElement?.getAttribute('dir') : null);
    return dir?.toLowerCase() === 'rtl';
  }

  private getToggle(): HTMLElement | null {
    const el = this.querySelector<HTMLElement>('[data-part="toggle"]');
    return el && el.closest(MONOK_NAVIGATION_RAIL_TAG) === this ? el : null;
  }

  private getItems(): HTMLElement[] {
    return Array.from(this.querySelectorAll<HTMLElement>('[data-part="item"]')).filter(
      (el) => el.closest(MONOK_NAVIGATION_RAIL_TAG) === this
    );
  }

  private findOwnItem(target: EventTarget | null): { el: HTMLElement; index: number } | null {
    if (!(target instanceof Element)) return null;
    const item = target.closest<HTMLElement>('[data-part="item"]');
    if (!item || item.closest(MONOK_NAVIGATION_RAIL_TAG) !== this) return null;
    const items = this.getItems();
    const index = items.indexOf(item);
    return index >= 0 ? { el: item, index } : null;
  }

  private findNextEnabled(items: HTMLElement[], start: number, step: -1 | 1): number {
    if (items.length === 0) return -1;
    let idx = start;
    for (let i = 0; i < items.length; i += 1) {
      idx = (idx + step + items.length) % items.length;
      if (!isItemOwnDisabled(items[idx]!)) return idx;
    }
    return start;
  }

  private selectAt(idx: number, items: HTMLElement[]): boolean {
    if (this.disabled) return false;
    const item = items[idx];
    if (!item || isItemOwnDisabled(item)) return false;
    const id = readItemId(item, idx);
    this.activeItemId = id;
    this.focusedIndex = idx;
    this.reflectAttr('active', id);
    this.syncState();
    this.dispatchEvent(
      new CustomEvent<MonokNavigationRailChangeDetail>('mk-change', {
        bubbles: true,
        composed: true,
        detail: { activeId: id, mode: this.currentMode, source: 'item' },
      })
    );
    return true;
  }

  private readonly handleClick = (event: Event): void => {
    if (this.disabled) return;
    if (event.target instanceof Element) {
      const toggle = event.target.closest<HTMLElement>('[data-part="toggle"]');
      if (toggle && toggle.closest(MONOK_NAVIGATION_RAIL_TAG) === this) {
        this.toggleExpanded();
        return;
      }
    }
    const found = this.findOwnItem(event.target);
    if (!found) return;
    const items = this.getItems();
    if (this.selectAt(found.index, items)) {
      found.el.focus();
    }
  };

  private readonly handleFocusIn = (event: Event): void => {
    const found = this.findOwnItem(event.target);
    if (!found || isItemOwnDisabled(found.el)) return;
    if (this.focusedIndex !== found.index) {
      this.focusedIndex = found.index;
      this.syncState();
    }
  };

  private readonly handleKeyDown = (event: KeyboardEvent): void => {
    if (this.disabled || event.isComposing || event.keyCode === 229) return;
    if (event.target instanceof Element) {
      const toggle = event.target.closest<HTMLElement>('[data-part="toggle"]');
      if (toggle && toggle.closest(MONOK_NAVIGATION_RAIL_TAG) === this) {
        if (event.key === 'Enter' || event.key === ' ') {
          if (toggle.tagName !== 'BUTTON') {
            event.preventDefault();
            this.toggleExpanded();
          }
        }
        return;
      }
    }

    const found = this.findOwnItem(event.target);
    if (!found) return;
    const items = this.getItems();
    if (items.length === 0) return;

    const rtl = this.isRtl();
    let nextIdx = found.index;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      nextIdx = this.findNextEnabled(items, found.index, 1);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      nextIdx = this.findNextEnabled(items, found.index, -1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      const step: -1 | 1 = this.currentMode === 'compact' && rtl ? -1 : 1;
      nextIdx = this.findNextEnabled(items, found.index, step);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      const step: -1 | 1 = this.currentMode === 'compact' && rtl ? 1 : -1;
      nextIdx = this.findNextEnabled(items, found.index, step);
    } else if (event.key === 'Home') {
      event.preventDefault();
      const first = items.findIndex((el) => !isItemOwnDisabled(el));
      nextIdx = first >= 0 ? first : found.index;
    } else if (event.key === 'End') {
      event.preventDefault();
      for (let i = items.length - 1; i >= 0; i -= 1) {
        if (!isItemOwnDisabled(items[i]!)) {
          nextIdx = i;
          break;
        }
      }
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.selectAt(found.index, items);
      return;
    } else {
      return;
    }

    this.focusedIndex = nextIdx;
    this.syncState();
    items[nextIdx]?.focus();
  };

  private syncState(): void {
    const mode = this.currentMode;
    const disabled = this.disabled;
    const dir = this.isRtl() ? 'rtl' : 'ltr';
    const items = this.getItems();
    const toggle = this.getToggle();

    this.setAttribute('data-scope', 'navigation-rail');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }
    if (!this.hasAttribute('role')) {
      this.setAttribute('role', 'navigation');
    }

    const label = this.getAttribute('label')?.trim();
    if (label) {
      this.setAttribute('aria-label', label);
    } else if (!this.hasAttribute('aria-label') && !this.hasAttribute('aria-labelledby')) {
      this.setAttribute('aria-label', 'Primary navigation');
    }

    this.setAttribute('data-mode', mode);
    this.setAttribute('data-dir', dir);
    this.setAttribute('data-disabled', String(disabled));
    this.setAttribute('data-show-labels', String(mode !== 'medium'));
    if (this.activeItemId) {
      this.setAttribute('data-active', this.activeItemId);
    } else {
      this.removeAttribute('data-active');
    }

    if (toggle) {
      toggle.setAttribute('data-scope', 'navigation-rail');
      toggle.setAttribute('aria-expanded', String(mode === 'expanded'));
      if (toggle instanceof HTMLButtonElement && !toggle.hasAttribute('type')) {
        toggle.setAttribute('type', 'button');
      }
      const toggleDisabled = disabled || mode === 'compact';
      toggle.hidden = mode === 'compact';
      if (toggle instanceof HTMLButtonElement) {
        toggle.disabled = toggleDisabled;
      }
      if (toggleDisabled) {
        toggle.setAttribute('aria-disabled', 'true');
      } else {
        toggle.removeAttribute('aria-disabled');
      }
    }

    let activeFocusIdx = this.focusedIndex;
    if (
      items.length === 0 ||
      activeFocusIdx < 0 ||
      activeFocusIdx >= items.length ||
      isItemOwnDisabled(items[activeFocusIdx]!)
    ) {
      activeFocusIdx = items.findIndex((el) => !isItemOwnDisabled(el));
    }
    this.focusedIndex = Math.max(0, activeFocusIdx);

    items.forEach((item, idx) => {
      const id = readItemId(item, idx);
      const isCurrent = this.activeItemId !== '' && id === this.activeItemId;
      const itemDisabled = disabled || isItemOwnDisabled(item);

      item.setAttribute('data-scope', 'navigation-rail');
      if (item instanceof HTMLButtonElement && !item.hasAttribute('type')) {
        item.setAttribute('type', 'button');
      }
      item.setAttribute('data-active', String(isCurrent));
      if (isCurrent) {
        item.setAttribute('aria-current', 'page');
      } else {
        item.removeAttribute('aria-current');
      }
      item.setAttribute('tabindex', itemDisabled ? '-1' : idx === activeFocusIdx ? '0' : '-1');
      if (itemDisabled) {
        item.setAttribute('aria-disabled', 'true');
      } else {
        item.removeAttribute('aria-disabled');
      }
    });
  }
}

export function registerMonokNavigationRail(): boolean {
  return defineCustomElementOnce(MONOK_NAVIGATION_RAIL_TAG, MonokNavigationRailElement);
}
