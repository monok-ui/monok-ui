import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_SEGMENT_GROUP_TAG = 'mk-wc-segment-group';

export type MonokSegmentGroupOrientation = 'horizontal' | 'vertical';
export type MonokSegmentGroupDir = 'ltr' | 'rtl';

export interface MonokSegmentGroupValueChangeDetail {
  value: string;
}

function isItemDisabled(item: HTMLElement): boolean {
  return (
    item.hasAttribute('disabled') ||
    item.getAttribute('aria-disabled') === 'true' ||
    item.getAttribute('data-disabled') === 'true'
  );
}

/**
 * Tier-2 Light DOM Web Component enhancer for `<mk-wc-segment-group>`.
 * Strictly non-destructive WAI-ARIA radiogroup enhancer for `[data-part="item"]`
 * (`data-value`, optional `disabled`/`aria-disabled`). Supports `value`,
 * `orientation="horizontal|vertical"`, `dir="ltr|rtl"`, and `disabled`.
 * Mirrors horizontal Arrow keys in RTL, handles `Home`/`End`, skips disabled
 * items, syncs `aria-checked`, `data-state="checked|unchecked"`, and roving
 * `tabindex`, emits `mk-value-change` `{ value }`, and guards disconnected
 * `attributeChangedCallback`.
 */
export class MonokSegmentGroupElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['value', 'orientation', 'dir', 'disabled'];
  }

  private attached = false;
  private initialized = false;
  private reflecting = false;
  private currentValue: string | null = null;

  get value(): string | null {
    if (!this.initialized && !this.isConnected) {
      return this.getAttribute('value');
    }
    return this.currentValue;
  }

  set value(next: string | null) {
    if (next === null) {
      this.currentValue = null;
      this.reflectAttr('value', null);
      if (this.isConnected) {
        this.syncState();
      }
      return;
    }
    this.applyValue(String(next), false);
  }

  get orientation(): MonokSegmentGroupOrientation {
    return this.getAttribute('orientation') === 'vertical' ? 'vertical' : 'horizontal';
  }

  set orientation(next: MonokSegmentGroupOrientation) {
    this.setAttribute('orientation', next === 'vertical' ? 'vertical' : 'horizontal');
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
    if (!this.initialized) {
      const items = this.getItems();
      const rawValue = this.getAttribute('value');
      const matched =
        rawValue !== null
          ? items.find((item, idx) => this.getItemValue(item, idx) === rawValue && !isItemDisabled(item))
          : undefined;
      const firstEnabled = items.find((item) => !isItemDisabled(item));
      if (matched) {
        this.currentValue = this.getItemValue(matched, items.indexOf(matched));
      } else if (firstEnabled) {
        this.currentValue = this.getItemValue(firstEnabled, items.indexOf(firstEnabled));
      } else {
        this.currentValue = null;
      }
      this.initialized = true;
    }

    if (!this.attached) {
      this.addEventListener('click', this.handleClick);
      this.addEventListener('keydown', this.handleKeyDown);
      this.attached = true;
    }

    this.syncState();
  }

  disconnectedCallback(): void {
    if (this.attached) {
      this.removeEventListener('click', this.handleClick);
      this.removeEventListener('keydown', this.handleKeyDown);
      this.attached = false;
    }
  }

  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null): void {
    if (oldValue === newValue) return;
    if (!this.isConnected) return;
    if (this.reflecting) return;

    if (name === 'value') {
      if (newValue === null) {
        this.currentValue = null;
      } else {
        const items = this.getItems();
        const match = items.find(
          (item, idx) => this.getItemValue(item, idx) === newValue && !isItemDisabled(item)
        );
        if (match) {
          this.currentValue = newValue;
        }
      }
    }

    this.syncState();
  }

  select(value: string): boolean {
    if (this.disabled) return false;
    return this.applyValue(value, true);
  }

  refresh(): void {
    if (!this.isConnected) return;
    this.syncState();
  }

  private getEffectiveDir(): MonokSegmentGroupDir {
    const own = this.getAttribute('dir')?.trim().toLowerCase();
    if (own === 'rtl' || own === 'ltr') return own;
    const inherited =
      this.closest<HTMLElement>('[dir]')?.getAttribute('dir')?.trim().toLowerCase() ??
      (typeof document !== 'undefined'
        ? document.documentElement?.getAttribute('dir')?.trim().toLowerCase()
        : null);
    return inherited === 'rtl' ? 'rtl' : 'ltr';
  }

  private getItems(): HTMLElement[] {
    return Array.from(this.querySelectorAll<HTMLElement>('[data-part="item"]')).filter(
      (el) => el.closest(MONOK_SEGMENT_GROUP_TAG) === this
    );
  }

  private getItemValue(item: HTMLElement, index: number): string {
    const explicit = item.getAttribute('data-value')?.trim();
    return explicit && explicit.length > 0 ? explicit : String(index);
  }

  private reflectAttr(name: string, value: string | null): void {
    this.reflecting = true;
    try {
      if (value === null) {
        if (this.hasAttribute(name)) {
          this.removeAttribute(name);
        }
      } else if (this.getAttribute(name) !== value) {
        this.setAttribute(name, value);
      }
    } finally {
      this.reflecting = false;
    }
  }

  private applyValue(value: string, emitEvent: boolean, focusTarget?: HTMLElement): boolean {
    const items = this.getItems();
    const matchIndex = items.findIndex((item, idx) => this.getItemValue(item, idx) === value);
    if (matchIndex < 0) return false;

    const item = items[matchIndex]!;
    if (isItemDisabled(item)) return false;

    const changed = this.currentValue !== value;
    this.currentValue = value;
    this.reflectAttr('value', value);

    if (this.isConnected) {
      this.syncState();
    }

    if (focusTarget) {
      focusTarget.focus();
    }

    if (emitEvent && changed) {
      this.dispatchEvent(
        new CustomEvent<MonokSegmentGroupValueChangeDetail>('mk-value-change', {
          bubbles: true,
          composed: true,
          detail: { value },
        })
      );
    }

    return changed;
  }

  private readonly handleClick = (event: MouseEvent): void => {
    if (this.disabled) return;
    const target = event.target;
    if (!(target instanceof Element)) return;

    const item = target.closest<HTMLElement>('[data-part="item"]');
    if (!item || item.closest(MONOK_SEGMENT_GROUP_TAG) !== this) return;
    if (isItemDisabled(item)) return;

    const items = this.getItems();
    const idx = items.indexOf(item);
    if (idx < 0) return;

    this.applyValue(this.getItemValue(item, idx), true);
  };

  private readonly handleKeyDown = (event: KeyboardEvent): void => {
    if (this.disabled) return;
    if (event.isComposing || event.keyCode === 229) return;
    const target = event.target;
    if (!(target instanceof Element)) return;

    const item = target.closest<HTMLElement>('[data-part="item"]');
    if (!item || item.closest(MONOK_SEGMENT_GROUP_TAG) !== this) return;
    if (isItemDisabled(item)) return;

    const items = this.getItems();
    const enabled = items.filter((entry) => !isItemDisabled(entry));
    if (enabled.length === 0) return;

    const currentIdx = Math.max(0, enabled.indexOf(item));
    const orientation = this.orientation;
    const isRtl = this.getEffectiveDir() === 'rtl';

    let nextItem: HTMLElement | null = null;

    if (event.key === 'Home') {
      nextItem = enabled[0]!;
    } else if (event.key === 'End') {
      nextItem = enabled[enabled.length - 1]!;
    } else if (orientation === 'horizontal') {
      if (event.key === 'ArrowRight') {
        const delta = isRtl ? -1 : 1;
        nextItem = enabled[(currentIdx + delta + enabled.length) % enabled.length]!;
      } else if (event.key === 'ArrowLeft') {
        const delta = isRtl ? 1 : -1;
        nextItem = enabled[(currentIdx + delta + enabled.length) % enabled.length]!;
      }
    } else if (event.key === 'ArrowDown') {
      nextItem = enabled[(currentIdx + 1) % enabled.length]!;
    } else if (event.key === 'ArrowUp') {
      nextItem = enabled[(currentIdx - 1 + enabled.length) % enabled.length]!;
    }

    if (nextItem) {
      event.preventDefault();
      const idx = items.indexOf(nextItem);
      this.applyValue(this.getItemValue(nextItem, idx), true, nextItem);
      return;
    }

    if (
      (event.key === 'Enter' || event.key === ' ') &&
      item.tagName.toUpperCase() !== 'BUTTON'
    ) {
      event.preventDefault();
      const idx = items.indexOf(item);
      if (idx >= 0) {
        this.applyValue(this.getItemValue(item, idx), true);
      }
    }
  };

  private syncState(): void {
    const groupDisabled = this.disabled;
    const orientation = this.orientation;
    const dir = this.getEffectiveDir();
    const items = this.getItems();

    this.setAttribute('data-scope', 'segment-group');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }
    if (!this.hasAttribute('role')) {
      this.setAttribute('role', 'radiogroup');
    }
    this.setAttribute('aria-orientation', orientation);
    this.setAttribute('data-orientation', orientation);
    this.setAttribute('data-dir', dir);
    this.setAttribute('data-disabled', String(groupDisabled));

    const firstEnabledItem = items.find((entry) => !isItemDisabled(entry)) ?? null;
    const hasCheckedEnabled = items.some(
      (entry, idx) => !isItemDisabled(entry) && this.getItemValue(entry, idx) === this.currentValue
    );

    if (this.currentValue !== null) {
      this.setAttribute('data-value', this.currentValue);
    } else {
      this.removeAttribute('data-value');
    }

    for (let idx = 0; idx < items.length; idx += 1) {
      const item = items[idx]!;
      const itemValue = this.getItemValue(item, idx);
      const itemDisabled = groupDisabled || isItemDisabled(item);
      const isChecked = this.currentValue !== null && itemValue === this.currentValue;
      const isTabStop =
        !itemDisabled && (isChecked || (!hasCheckedEnabled && item === firstEnabledItem));

      item.setAttribute('data-scope', 'segment-group');
      if (!item.hasAttribute('role')) {
        item.setAttribute('role', 'radio');
      }
      item.setAttribute('aria-checked', String(isChecked));
      item.setAttribute('data-state', isChecked ? 'checked' : 'unchecked');
      item.setAttribute('data-disabled', String(itemDisabled));
      item.setAttribute('tabindex', isTabStop ? '0' : '-1');

      if (itemDisabled) {
        item.setAttribute('aria-disabled', 'true');
      } else {
        item.removeAttribute('aria-disabled');
      }
    }
  }
}

export function registerMonokSegmentGroup(): boolean {
  return defineCustomElementOnce(MONOK_SEGMENT_GROUP_TAG, MonokSegmentGroupElement);
}
