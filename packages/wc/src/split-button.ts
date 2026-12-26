import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_SPLIT_BUTTON_TAG = 'mk-wc-split-button';

export interface MonokSplitButtonOpenChangeDetail {
  open: boolean;
}

export interface MonokSplitButtonPrimaryActionDetail {
  label: string;
}

/**
 * Tier-2 Light DOM Web Component enhancer for `<mk-wc-split-button>`.
 * Strictly non-destructive enhancer for `[data-part="primary"]`, `[data-part="toggle"]`,
 * and `[data-part="menu"]`. Sets `aria-haspopup="menu"` and `aria-expanded`,
 * handles `ArrowDown` open and `Escape` close (IME-safe), emits `mk-primary-action`
 * and `mk-open-change`, and guards disconnected `attributeChangedCallback`.
 */
export class MonokSplitButtonElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['open', 'disabled', 'label'];
  }

  private attached = false;
  private reflecting = false;

  get open(): boolean {
    return this.hasAttribute('open') && this.getAttribute('open') !== 'false';
  }

  set open(next: boolean) {
    if (next && !this.disabled) {
      this.setAttribute('open', '');
    } else {
      this.removeAttribute('open');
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
      this.addEventListener('focusout', this.handleFocusOut);
      this.attached = true;
    }
    this.syncState();
  }

  disconnectedCallback(): void {
    if (this.attached) {
      this.removeEventListener('click', this.handleClick);
      this.removeEventListener('keydown', this.handleKeyDown);
      this.removeEventListener('focusout', this.handleFocusOut);
      this.attached = false;
    }
  }

  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null): void {
    if (oldValue === newValue) return;
    if (!this.isConnected) return;
    if (this.reflecting) return;

    if (name === 'disabled' && this.disabled && this.open) {
      this.reflectAttr('open', false);
    }

    this.syncState();
  }

  openMenu(): boolean {
    if (this.disabled || this.open) return false;
    this.reflectAttr('open', true);
    this.syncState();
    this.emitOpenChange(true);
    return true;
  }

  closeMenu(): boolean {
    if (!this.open) return false;
    this.reflectAttr('open', false);
    this.syncState();
    this.emitOpenChange(false);
    return true;
  }

  toggleMenu(): boolean {
    if (this.disabled) return false;
    return this.open ? this.closeMenu() : this.openMenu();
  }

  private reflectAttr(name: string, present: boolean): void {
    this.reflecting = true;
    try {
      if (present) {
        if (!this.hasAttribute(name) || this.getAttribute(name) === 'false') {
          this.setAttribute(name, '');
        }
      } else if (this.hasAttribute(name)) {
        this.removeAttribute(name);
      }
    } finally {
      this.reflecting = false;
    }
  }

  private getPart(part: string): HTMLElement | null {
    const el = this.querySelector<HTMLElement>(`[data-part="${part}"]`);
    return el && el.closest(MONOK_SPLIT_BUTTON_TAG) === this ? el : null;
  }

  private getMenuItems(menu: HTMLElement): HTMLElement[] {
    const nodes = menu.querySelectorAll<HTMLElement>(
      '[role="menuitem"], button, a[href]'
    );
    const items: HTMLElement[] = [];
    for (const node of nodes) {
      if (node.closest(MONOK_SPLIT_BUTTON_TAG) !== this) continue;
      if (node.closest('[data-part="menu"]') !== menu) continue;
      const isDisabled =
        ('disabled' in node && Boolean((node as HTMLButtonElement).disabled)) ||
        node.getAttribute('aria-disabled') === 'true';
      if (!isDisabled) {
        items.push(node);
      }
    }
    return items;
  }

  private emitOpenChange(open: boolean): void {
    this.dispatchEvent(
      new CustomEvent<MonokSplitButtonOpenChangeDetail>('mk-open-change', {
        bubbles: true,
        composed: true,
        detail: { open },
      })
    );
  }

  private readonly handleClick = (event: MouseEvent): void => {
    if (this.disabled) return;
    const target = event.target;
    if (!(target instanceof Element)) return;

    const primary = target.closest<HTMLElement>('[data-part="primary"]');
    if (primary && primary.closest(MONOK_SPLIT_BUTTON_TAG) === this) {
      this.dispatchEvent(
        new CustomEvent<MonokSplitButtonPrimaryActionDetail>('mk-primary-action', {
          bubbles: true,
          composed: true,
          detail: { label: primary.textContent?.trim() ?? '' },
        })
      );
      if (this.open) {
        this.closeMenu();
      }
      return;
    }

    const toggle = target.closest<HTMLElement>('[data-part="toggle"]');
    if (toggle && toggle.closest(MONOK_SPLIT_BUTTON_TAG) === this) {
      this.toggleMenu();
      return;
    }

    const menu = this.getPart('menu');
    if (menu && this.open) {
      const item = target.closest<HTMLElement>('[role="menuitem"], button, a[href]');
      if (
        item &&
        item.closest(MONOK_SPLIT_BUTTON_TAG) === this &&
        item.closest('[data-part="menu"]') === menu
      ) {
        this.closeMenu();
      }
    }
  };

  private readonly handleKeyDown = (event: KeyboardEvent): void => {
    if (this.disabled) return;
    if (event.isComposing || event.keyCode === 229) return;

    const target = event.target;
    const menu = this.getPart('menu');
    const toggle = this.getPart('toggle');

    if (event.key === 'Escape' && this.open) {
      event.preventDefault();
      this.closeMenu();
      if (toggle && typeof toggle.focus === 'function') {
        toggle.focus();
      }
      return;
    }

    if (event.key === 'ArrowDown') {
      const insideMenu =
        menu && target instanceof Node && menu.contains(target);
      if (!this.open) {
        const onControl =
          target instanceof Element &&
          Boolean(
            target.closest('[data-part="toggle"], [data-part="primary"]') ||
              target === this
          );
        if (onControl) {
          event.preventDefault();
          this.openMenu();
          if (menu) {
            const firstItem = this.getMenuItems(menu)[0];
            if (firstItem && typeof firstItem.focus === 'function') {
              firstItem.focus();
            }
          }
        }
        return;
      }

      if (menu) {
        const items = this.getMenuItems(menu);
        if (items.length === 0) return;
        event.preventDefault();
        if (!insideMenu) {
          items[0]?.focus();
        } else {
          const idx = items.findIndex((el) => el === target);
          const next = items[(idx + 1) % items.length];
          next?.focus();
        }
      }
      return;
    }

    if (event.key === 'ArrowUp' && this.open && menu && target instanceof Node && menu.contains(target)) {
      const items = this.getMenuItems(menu);
      if (items.length === 0) return;
      event.preventDefault();
      const idx = items.findIndex((el) => el === target);
      const prev = items[(idx - 1 + items.length) % items.length];
      prev?.focus();
    }
  };

  private readonly handleFocusOut = (event: FocusEvent): void => {
    if (!this.open) return;
    const nextTarget = event.relatedTarget;
    if (nextTarget instanceof Node && !this.contains(nextTarget)) {
      this.closeMenu();
    }
  };

  private setDisabledState(el: HTMLElement, disabled: boolean): void {
    if ('disabled' in el) {
      (el as HTMLButtonElement).disabled = disabled;
    } else if (disabled) {
      el.setAttribute('aria-disabled', 'true');
      el.setAttribute('tabindex', '-1');
    } else {
      el.removeAttribute('aria-disabled');
      if (el.getAttribute('tabindex') === '-1') {
        el.setAttribute('tabindex', '0');
      }
    }
  }

  private syncState(): void {
    const disabled = this.disabled;
    const isOpen = !disabled && this.open;

    this.setAttribute('data-scope', 'split-button');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }
    if (!this.hasAttribute('role')) {
      this.setAttribute('role', 'group');
    }
    const label = this.getAttribute('label')?.trim();
    if (label && !this.hasAttribute('aria-label')) {
      this.setAttribute('aria-label', label);
    }
    this.setAttribute('data-state', isOpen ? 'open' : 'closed');
    this.setAttribute('data-disabled', String(disabled));

    const primary = this.getPart('primary');
    if (primary) {
      primary.setAttribute('data-scope', 'split-button');
      this.setDisabledState(primary, disabled);
    }

    const menu = this.getPart('menu');
    const toggle = this.getPart('toggle');

    if (toggle) {
      toggle.setAttribute('data-scope', 'split-button');
      toggle.setAttribute('aria-haspopup', 'menu');
      toggle.setAttribute('aria-expanded', String(isOpen));
      if (menu?.id && !toggle.hasAttribute('aria-controls')) {
        toggle.setAttribute('aria-controls', menu.id);
      }
      this.setDisabledState(toggle, disabled);
    }

    if (menu) {
      menu.setAttribute('data-scope', 'split-button');
      if (!menu.hasAttribute('role')) {
        menu.setAttribute('role', 'menu');
      }
      menu.setAttribute('data-state', isOpen ? 'open' : 'closed');
      menu.hidden = !isOpen;
    }
  }
}

export function registerMonokSplitButton(): boolean {
  return defineCustomElementOnce(MONOK_SPLIT_BUTTON_TAG, MonokSplitButtonElement);
}
