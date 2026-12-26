import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_BUTTON_GROUP_TAG = 'mk-wc-button-group';

export type MonokButtonGroupOrientation = 'horizontal' | 'vertical';

export interface MonokButtonGroupActiveChangeDetail {
  index: number;
  item: HTMLElement | null;
}

function normalizeMinTargetPx(raw: string | null): number {
  if (raw === null || raw.trim() === '') return 32;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed)) return 32;
  return Math.max(24, Math.floor(parsed));
}

function parseIndexAttr(raw: string | null): number | null {
  if (raw === null || raw.trim() === '') return null;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed)) return null;
  return Math.max(0, Math.floor(parsed));
}

function isItemIndividuallyDisabled(el: HTMLElement, autoDisabled: WeakSet<HTMLElement>): boolean {
  if (el.getAttribute('aria-disabled') === 'true' && !autoDisabled.has(el)) return true;
  if (el.getAttribute('data-disabled') === 'true') return true;
  if (typeof HTMLButtonElement !== 'undefined' && el instanceof HTMLButtonElement) {
    return el.disabled && !autoDisabled.has(el);
  }
  return false;
}

/**
 * Tier-2 non-destructive Light DOM Web Component enhancer for `<mk-wc-button-group>`.
 * Enhances host-owned button items (`button`, `[data-part="item"]`, `[role="button"]`)
 * without removing, wrapping, moving, or rewriting framework-owned children.
 *
 * Features:
 * - `role="group"` semantics and `orientation` (`horizontal` | `vertical`)
 * - WCAG 2.2 SC 2.5.8 target-size floor (`data-min-target-px >= 24`)
 * - Roving `tabindex` and keyboard navigation (`ArrowLeft`/`ArrowRight` with RTL mirroring,
 *   `ArrowUp`/`ArrowDown` when vertical, `Home`/`End`), skipping disabled items
 * - Safe disabled propagation that never permanently disables/enables host-disabled buttons
 * - Guarded disconnected `attributeChangedCallback` and full listener cleanup on disconnect
 */
export class MonokButtonGroupElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['orientation', 'attached', 'disabled', 'min-target-px', 'active-index', 'dir'];
  }

  private attachedListeners = false;
  private internalActiveIndex = 0;
  private autoRole = false;
  private autoAriaDisabled = false;
  private readonly autoDisabledItems = new WeakSet<HTMLElement>();
  private readonly autoAriaDisabledItems = new WeakSet<HTMLElement>();

  get orientation(): MonokButtonGroupOrientation {
    return this.getAttribute('orientation') === 'vertical' ? 'vertical' : 'horizontal';
  }

  set orientation(next: MonokButtonGroupOrientation) {
    this.setAttribute('orientation', next === 'vertical' ? 'vertical' : 'horizontal');
  }

  get attached(): boolean {
    return this.getAttribute('attached') !== 'false';
  }

  set attached(next: boolean) {
    if (next) {
      this.removeAttribute('attached');
    } else {
      this.setAttribute('attached', 'false');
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

  get minTargetPx(): number {
    return normalizeMinTargetPx(this.getAttribute('min-target-px'));
  }

  set minTargetPx(next: number) {
    const safe = Number.isFinite(next) ? Math.max(24, Math.floor(next)) : 32;
    this.setAttribute('min-target-px', String(safe));
  }

  get activeIndex(): number {
    const items = this.getOwnedItems();
    const controlled = parseIndexAttr(this.getAttribute('active-index'));
    const raw = controlled ?? this.internalActiveIndex;
    if (items.length === 0) return 0;
    return Math.max(0, Math.min(items.length - 1, raw));
  }

  set activeIndex(next: number) {
    if (!Number.isFinite(next)) return;
    const clamped = Math.max(0, Math.floor(next));
    this.internalActiveIndex = clamped;
    this.setAttribute('active-index', String(clamped));
  }

  connectedCallback(): void {
    if (!this.attachedListeners) {
      this.addEventListener('keydown', this.handleKeyDown);
      this.addEventListener('focusin', this.handleFocusIn);
      this.attachedListeners = true;
    }
    this.syncState();
  }

  disconnectedCallback(): void {
    if (this.attachedListeners) {
      this.removeEventListener('keydown', this.handleKeyDown);
      this.removeEventListener('focusin', this.handleFocusIn);
      this.attachedListeners = false;
    }
  }

  attributeChangedCallback(_name: string, oldValue: string | null, newValue: string | null): void {
    if (oldValue === newValue) return;
    if (!this.isConnected) return;
    this.syncState();
  }

  /** Re-sync roving attributes after external child additions or removals. */
  refresh(): void {
    if (!this.isConnected) return;
    this.syncState();
  }

  private getOwnedItems(): HTMLElement[] {
    return Array.from(
      this.querySelectorAll<HTMLElement>('button, [data-part="item"], [role="button"]')
    ).filter((el) => el.closest(MONOK_BUTTON_GROUP_TAG) === this);
  }

  private getEffectiveDir(): 'ltr' | 'rtl' {
    const explicit = this.getAttribute('dir');
    if (explicit === 'rtl') return 'rtl';
    if (explicit === 'ltr') return 'ltr';
    const ancestor = this.closest('[dir]')?.getAttribute('dir');
    if (ancestor === 'rtl') return 'rtl';
    if (typeof document !== 'undefined' && document.documentElement?.dir === 'rtl') {
      return 'rtl';
    }
    return 'ltr';
  }

  private findNextEnabledIndex(
    items: HTMLElement[],
    start: number,
    delta: 1 | -1
  ): number | null {
    const len = items.length;
    if (len === 0) return null;
    for (let step = 1; step <= len; step += 1) {
      const idx = (start + delta * step + len * 2) % len;
      const candidate = items[idx];
      if (candidate && !isItemIndividuallyDisabled(candidate, this.autoDisabledItems)) {
        return idx;
      }
    }
    return null;
  }

  private findBoundaryEnabledIndex(items: HTMLElement[], fromEnd: boolean): number | null {
    if (fromEnd) {
      for (let i = items.length - 1; i >= 0; i -= 1) {
        const candidate = items[i];
        if (candidate && !isItemIndividuallyDisabled(candidate, this.autoDisabledItems)) {
          return i;
        }
      }
      return null;
    }
    for (let i = 0; i < items.length; i += 1) {
      const candidate = items[i];
      if (candidate && !isItemIndividuallyDisabled(candidate, this.autoDisabledItems)) {
        return i;
      }
    }
    return null;
  }

  private readonly handleFocusIn = (event: FocusEvent): void => {
    if (this.disabled) return;
    if (!(event.target instanceof HTMLElement)) return;
    const items = this.getOwnedItems();
    const idx = items.indexOf(event.target);
    if (idx === -1) return;
    if (isItemIndividuallyDisabled(items[idx]!, this.autoDisabledItems)) return;

    const controlled = parseIndexAttr(this.getAttribute('active-index'));
    if (controlled === null && idx !== this.internalActiveIndex) {
      this.internalActiveIndex = idx;
      this.syncState();
    }
  };

  private readonly handleKeyDown = (event: KeyboardEvent): void => {
    if (this.disabled || event.isComposing || event.altKey || event.ctrlKey || event.metaKey) {
      return;
    }

    const items = this.getOwnedItems();
    if (items.length === 0) return;

    const targetEl = event.target instanceof HTMLElement ? event.target : null;
    const focusedIdx = targetEl ? items.indexOf(targetEl) : -1;
    const currentIdx = focusedIdx !== -1 ? focusedIdx : this.activeIndex;

    let nextIdx: number | null = null;
    const orientation = this.orientation;
    const isRtl = this.getEffectiveDir() === 'rtl';

    if (event.key === 'Home') {
      nextIdx = this.findBoundaryEnabledIndex(items, false);
    } else if (event.key === 'End') {
      nextIdx = this.findBoundaryEnabledIndex(items, true);
    } else if (orientation === 'vertical') {
      if (event.key === 'ArrowDown') {
        nextIdx = this.findNextEnabledIndex(items, currentIdx, 1);
      } else if (event.key === 'ArrowUp') {
        nextIdx = this.findNextEnabledIndex(items, currentIdx, -1);
      } else {
        return;
      }
    } else {
      if (event.key === 'ArrowRight') {
        nextIdx = this.findNextEnabledIndex(items, currentIdx, isRtl ? -1 : 1);
      } else if (event.key === 'ArrowLeft') {
        nextIdx = this.findNextEnabledIndex(items, currentIdx, isRtl ? 1 : -1);
      } else {
        return;
      }
    }

    if (nextIdx === null) return;
    event.preventDefault();

    const target = items[nextIdx] ?? null;
    const isControlled = parseIndexAttr(this.getAttribute('active-index')) !== null;
    const prevIdx = this.activeIndex;

    if (!isControlled) {
      this.internalActiveIndex = nextIdx;
      this.syncState();
    }

    target?.focus();

    if (nextIdx !== prevIdx) {
      this.dispatchEvent(
        new CustomEvent<MonokButtonGroupActiveChangeDetail>('mk-active-change', {
          bubbles: true,
          composed: true,
          detail: { index: nextIdx, item: target },
        })
      );
    }
  };

  private syncState(): void {
    const orientation = this.orientation;
    const attached = this.attached;
    const groupDisabled = this.disabled;
    const minTargetPx = this.minTargetPx;
    const items = this.getOwnedItems();

    this.setAttribute('data-scope', 'button-group');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }
    if (!this.hasAttribute('role')) {
      this.setAttribute('role', 'group');
      this.autoRole = true;
    } else if (this.autoRole && this.getAttribute('role') !== 'group') {
      this.autoRole = false;
    }

    this.setAttribute('data-orientation', orientation);
    this.setAttribute('aria-orientation', orientation);
    this.setAttribute('data-attached', String(attached));
    this.setAttribute('data-disabled', String(groupDisabled));
    this.setAttribute('data-min-target-px', String(minTargetPx));

    if (groupDisabled) {
      if (!this.hasAttribute('aria-disabled')) {
        this.setAttribute('aria-disabled', 'true');
        this.autoAriaDisabled = true;
      }
    } else if (this.autoAriaDisabled && this.getAttribute('aria-disabled') === 'true') {
      this.removeAttribute('aria-disabled');
      this.autoAriaDisabled = false;
    }

    const controlled = parseIndexAttr(this.getAttribute('active-index'));
    let activeIdx = items.length === 0 ? 0 : Math.max(0, Math.min(items.length - 1, controlled ?? this.internalActiveIndex));

    if (controlled === null) {
      this.internalActiveIndex = activeIdx;
      const candidate = items[activeIdx];
      if (candidate && isItemIndividuallyDisabled(candidate, this.autoDisabledItems)) {
        const firstEnabled = this.findBoundaryEnabledIndex(items, false);
        if (firstEnabled !== null) {
          activeIdx = firstEnabled;
          this.internalActiveIndex = firstEnabled;
        }
      }
    }

    for (let i = 0; i < items.length; i += 1) {
      const item = items[i]!;
      item.setAttribute('data-scope', 'button-group');
      if (!item.hasAttribute('data-part')) {
        item.setAttribute('data-part', 'item');
      }
      item.setAttribute('data-min-target-px', String(minTargetPx));
      item.setAttribute('data-active', String(i === activeIdx));

      const hostDisabled = isItemIndividuallyDisabled(item, this.autoDisabledItems);
      const effectiveDisabled = groupDisabled || hostDisabled;

      if (typeof HTMLButtonElement !== 'undefined' && item instanceof HTMLButtonElement) {
        if (groupDisabled && !item.disabled) {
          item.disabled = true;
          this.autoDisabledItems.add(item);
        } else if (!groupDisabled && this.autoDisabledItems.has(item)) {
          item.disabled = false;
          this.autoDisabledItems.delete(item);
        }
      }

      if (groupDisabled && !item.hasAttribute('aria-disabled')) {
        item.setAttribute('aria-disabled', 'true');
        this.autoAriaDisabledItems.add(item);
      } else if (!groupDisabled && this.autoAriaDisabledItems.has(item)) {
        if (item.getAttribute('aria-disabled') === 'true') {
          item.removeAttribute('aria-disabled');
        }
        this.autoAriaDisabledItems.delete(item);
      }

      item.setAttribute('tabindex', effectiveDisabled ? '-1' : i === activeIdx ? '0' : '-1');
    }
  }
}

export function registerMonokButtonGroup(): boolean {
  return defineCustomElementOnce(MONOK_BUTTON_GROUP_TAG, MonokButtonGroupElement);
}
