import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_TOOLBAR_TAG = 'mk-wc-toolbar';

export type MonokToolbarOrientation = 'horizontal' | 'vertical';
export type MonokToolbarToggleMode = 'none' | 'single' | 'multiple';

export interface MonokToolbarChangeDetail {
  value: string | null;
  pressed: string[];
  toggled: string | null;
}

const ITEM_SELECTOR = 'button, a[href], [role="button"], [data-part="item"]';

function isItemDisabled(el: HTMLElement): boolean {
  if (el.hasAttribute('disabled')) return true;
  return el.getAttribute('aria-disabled') === 'true';
}

function getItemValue(el: HTMLElement, fallbackIndex: number): string {
  return (
    el.getAttribute('data-value') ??
    el.getAttribute('value') ??
    el.id ??
    String(fallbackIndex)
  );
}

/**
 * Tier-2 Light DOM Web Component enhancer for `<mk-wc-toolbar>`.
 * Strictly non-destructive: implements WAI-ARIA APG single-tab-stop roving tabindex,
 * horizontal/vertical orientation, RTL `dir="rtl"` arrow mirroring, Home/End jumps,
 * disabled item skipping, and `toggle-mode="none|single|multiple"` with `aria-pressed` sync.
 */
export class MonokToolbarElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['orientation', 'toggle-mode', 'label', 'value'];
  }

  private attached = false;
  private activeItem: HTMLElement | null = null;
  private initializedToggle = false;
  private readonly pressedItems = new Set<HTMLElement>();

  private readonly handleClick = (event: Event): void => {
    const item = this.findOwnItem(event.target);
    if (!item || isItemDisabled(item)) return;
    this.setActiveItem(item, false);
    const mode = this.toggleMode;
    if (mode === 'none') return;
    this.toggleItem(item);
  };

  private readonly handleFocusIn = (event: Event): void => {
    const item = this.findOwnItem(event.target);
    if (!item || isItemDisabled(item)) return;
    this.setActiveItem(item, false);
  };

  private readonly handleKeyDown = (event: KeyboardEvent): void => {
    if (event.isComposing) return;
    const current = this.findOwnItem(event.target);
    if (!current || isItemDisabled(current)) return;

    const enabled = this.getEnabledItems();
    if (enabled.length === 0) return;
    const currentIndex = enabled.indexOf(current);
    if (currentIndex < 0) return;

    const orientation = this.orientation;
    const isRtl = this.isRtl();
    let target: HTMLElement | undefined;

    if (orientation === 'horizontal') {
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        const delta = isRtl ? -1 : 1;
        target = enabled[(currentIndex + delta + enabled.length) % enabled.length];
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        const delta = isRtl ? 1 : -1;
        target = enabled[(currentIndex + delta + enabled.length) % enabled.length];
      }
    } else {
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        target = enabled[(currentIndex + 1) % enabled.length];
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        target = enabled[(currentIndex - 1 + enabled.length) % enabled.length];
      }
    }

    if (event.key === 'Home') {
      event.preventDefault();
      target = enabled[0];
    } else if (event.key === 'End') {
      event.preventDefault();
      target = enabled[enabled.length - 1];
    } else if (
      (event.key === 'Enter' || event.key === ' ') &&
      current.tagName !== 'BUTTON' &&
      current.tagName !== 'A' &&
      this.toggleMode !== 'none'
    ) {
      event.preventDefault();
      this.toggleItem(current);
      return;
    }

    if (target) {
      this.setActiveItem(target, true);
    }
  };

  get orientation(): MonokToolbarOrientation {
    return this.getAttribute('orientation') === 'vertical' ? 'vertical' : 'horizontal';
  }

  set orientation(next: MonokToolbarOrientation) {
    this.setAttribute('orientation', next);
  }

  get toggleMode(): MonokToolbarToggleMode {
    const raw = this.getAttribute('toggle-mode');
    if (raw === 'single' || raw === 'multiple') return raw;
    return 'none';
  }

  set toggleMode(next: MonokToolbarToggleMode) {
    this.setAttribute('toggle-mode', next);
  }

  getPressedValues(): string[] {
    const items = this.getItems();
    const result: string[] = [];
    items.forEach((item, idx) => {
      if (this.pressedItems.has(item)) {
        result.push(getItemValue(item, idx));
      }
    });
    return result;
  }

  connectedCallback(): void {
    if (!this.attached) {
      this.addEventListener('click', this.handleClick);
      this.addEventListener('focusin', this.handleFocusIn);
      this.addEventListener('keydown', this.handleKeyDown);
      this.attached = true;
    }
    this.syncToggleFromDomOrAttr();
    this.syncState();
  }

  disconnectedCallback(): void {
    if (this.attached) {
      this.removeEventListener('click', this.handleClick);
      this.removeEventListener('focusin', this.handleFocusIn);
      this.removeEventListener('keydown', this.handleKeyDown);
      this.attached = false;
    }
  }

  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null): void {
    if (oldValue === newValue) return;
    if (!this.isConnected) return;
    if (name === 'toggle-mode' || name === 'value') {
      this.initializedToggle = false;
      this.syncToggleFromDomOrAttr();
    }
    this.syncState();
  }

  refresh(): void {
    if (!this.isConnected) return;
    this.syncState();
  }

  private isRtl(): boolean {
    const scopedDir = this.closest('[dir]')?.getAttribute('dir')?.toLowerCase();
    if (scopedDir === 'rtl') return true;
    if (scopedDir === 'ltr') return false;
    if (typeof document !== 'undefined') {
      return document.documentElement?.dir?.toLowerCase() === 'rtl';
    }
    return false;
  }

  private getItems(): HTMLElement[] {
    const raw = Array.from(this.querySelectorAll<HTMLElement>(ITEM_SELECTOR)).filter(
      (el) => el.closest(MONOK_TOOLBAR_TAG) === this
    );
    const set = new Set(raw);
    return raw.filter((el) => {
      let parent = el.parentElement;
      while (parent && parent !== this) {
        if (set.has(parent)) return false;
        parent = parent.parentElement;
      }
      return true;
    });
  }

  private getEnabledItems(): HTMLElement[] {
    return this.getItems().filter((el) => !isItemDisabled(el));
  }

  private findOwnItem(target: EventTarget | null): HTMLElement | null {
    if (!(target instanceof HTMLElement)) return null;
    const candidate = target.closest<HTMLElement>(ITEM_SELECTOR);
    if (!candidate || candidate.closest(MONOK_TOOLBAR_TAG) !== this) return null;
    const items = this.getItems();
    if (items.includes(candidate)) return candidate;
    return items.find((item) => item.contains(candidate)) ?? null;
  }

  private syncToggleFromDomOrAttr(): void {
    const mode = this.toggleMode;
    const items = this.getItems();
    if (mode === 'none') {
      this.pressedItems.clear();
      this.initializedToggle = true;
      return;
    }

    const controlledValue = this.getAttribute('value');
    if (mode === 'single' && controlledValue !== null) {
      this.pressedItems.clear();
      const match = items.find(
        (item, idx) => !isItemDisabled(item) && getItemValue(item, idx) === controlledValue
      );
      if (match) this.pressedItems.add(match);
      this.initializedToggle = true;
      return;
    }

    if (!this.initializedToggle) {
      this.pressedItems.clear();
      for (const item of items) {
        if (isItemDisabled(item)) continue;
        if (item.getAttribute('aria-pressed') === 'true') {
          this.pressedItems.add(item);
          if (mode === 'single') break;
        }
      }
      this.initializedToggle = true;
    }
  }

  private toggleItem(item: HTMLElement): void {
    const mode = this.toggleMode;
    if (mode === 'none' || isItemDisabled(item)) return;

    const items = this.getItems();
    const index = items.indexOf(item);
    const toggledValue = getItemValue(item, index >= 0 ? index : 0);

    if (mode === 'single') {
      if (this.pressedItems.has(item)) {
        this.pressedItems.delete(item);
      } else {
        this.pressedItems.clear();
        this.pressedItems.add(item);
      }
    } else {
      if (this.pressedItems.has(item)) {
        this.pressedItems.delete(item);
      } else {
        this.pressedItems.add(item);
      }
    }

    this.syncState();
    const pressed = this.getPressedValues();
    this.dispatchEvent(
      new CustomEvent<MonokToolbarChangeDetail>('mk-change', {
        bubbles: true,
        composed: true,
        detail: {
          value: mode === 'single' ? (pressed[0] ?? null) : null,
          pressed,
          toggled: toggledValue,
        },
      })
    );
  }

  private setActiveItem(next: HTMLElement, focus: boolean): void {
    this.activeItem = next;
    const items = this.getItems();
    for (const item of items) {
      const enabled = !isItemDisabled(item);
      item.setAttribute('tabindex', item === next && enabled ? '0' : '-1');
    }
    if (focus) {
      next.focus();
    }
  }

  private syncState(): void {
    const orientation = this.orientation;
    const mode = this.toggleMode;
    const isRtl = this.isRtl();
    const items = this.getItems();
    const enabled = items.filter((el) => !isItemDisabled(el));

    this.setAttribute('data-scope', 'toolbar');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }
    if (!this.hasAttribute('role')) {
      this.setAttribute('role', 'toolbar');
    }
    this.setAttribute('aria-orientation', orientation);
    this.setAttribute('data-orientation', orientation);
    this.setAttribute('data-toggle-mode', mode);
    this.setAttribute('data-dir', isRtl ? 'rtl' : 'ltr');

    const label = this.getAttribute('label');
    if (label && !this.hasAttribute('aria-label')) {
      this.setAttribute('aria-label', label);
    }

    if (!this.activeItem || !enabled.includes(this.activeItem)) {
      const pressedEnabled = enabled.find((item) => this.pressedItems.has(item));
      this.activeItem = pressedEnabled ?? enabled[0] ?? null;
    }

    for (const item of items) {
      const disabled = isItemDisabled(item);
      item.setAttribute('data-scope', 'toolbar');
      if (!item.hasAttribute('data-part')) {
        item.setAttribute('data-part', 'item');
      }
      if (item.tagName !== 'BUTTON' && item.tagName !== 'A' && !item.hasAttribute('role')) {
        item.setAttribute('role', 'button');
      }
      item.setAttribute('data-disabled', String(disabled));
      item.setAttribute('tabindex', !disabled && item === this.activeItem ? '0' : '-1');

      if (mode === 'none') {
        item.removeAttribute('data-state');
      } else {
        const pressed = !disabled && this.pressedItems.has(item);
        item.setAttribute('aria-pressed', String(pressed));
        item.setAttribute('data-state', pressed ? 'on' : 'off');
      }
    }
  }
}

export function registerMonokToolbar(): boolean {
  return defineCustomElementOnce(MONOK_TOOLBAR_TAG, MonokToolbarElement);
}
