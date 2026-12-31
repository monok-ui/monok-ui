import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_BUTTON_TAG = 'mk-wc-button';

export interface MonokPressDetail {
  disabled: boolean;
  originalEvent: Event;
}

/**
 * Tier-2 Light DOM Web Component enhancer for `<mk-wc-button>`.
 * Strictly non-destructive: NEVER clears `innerHTML`, moves, wraps, or removes
 * framework-owned child nodes (safe for Angular Hydration NG0500, Svelte 5, Solid, Astro).
 *
 * @attr {boolean} disabled - Blocks the button. A `disabled` attribute on your own `<button>` does the same.
 * @fires {MonokPressDetail} mk-press - The button was pressed with the pointer, Enter or Space.
 * @part root - Your `<button>`. Set `data-variant` and `data-size` on it to change its look.
 */
export class MonokButtonElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['disabled'];
  }

  private target: HTMLElement | null = null;
  private pressed = false;
  private attached = false;

  private readonly handlePointerDown = () => {
    if (this.isDisabled()) return;
    this.setPressed(true);
  };

  private readonly handlePointerUp = () => {
    this.setPressed(false);
  };

  private readonly handlePointerLeave = () => {
    this.setPressed(false);
  };

  private readonly handleClick = (event: Event) => {
    if (this.isDisabled()) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    this.setPressed(false);
    this.dispatchEvent(
      new CustomEvent<MonokPressDetail>('mk-press', {
        bubbles: true,
        composed: true,
        detail: { disabled: false, originalEvent: event },
      })
    );
  };

  private readonly handleKeyDown = (event: KeyboardEvent) => {
    if (this.isDisabled()) return;
    if (event.key === ' ' || event.key === 'Enter') {
      this.setPressed(true);
      if (this.target === this) {
        event.preventDefault();
      }
    }
  };

  private readonly handleKeyUp = (event: KeyboardEvent) => {
    if (event.key === ' ' || event.key === 'Enter') {
      const wasPressed = this.pressed;
      this.setPressed(false);
      if (wasPressed && this.target === this && !this.isDisabled()) {
        this.dispatchEvent(
          new CustomEvent<MonokPressDetail>('mk-press', {
            bubbles: true,
            composed: true,
            detail: { disabled: false, originalEvent: event },
          })
        );
      }
    }
  };

  get disabled(): boolean {
    return this.isDisabled();
  }

  set disabled(value: boolean) {
    if (value) {
      this.setAttribute('disabled', '');
    } else {
      this.removeAttribute('disabled');
    }
    this.syncState();
  }

  connectedCallback(): void {
    this.bindTarget();
    this.syncState();
  }

  disconnectedCallback(): void {
    this.unbindTarget();
  }

  attributeChangedCallback(): void {
    if (this.isConnected) {
      this.syncState();
    }
  }

  private isDisabled(): boolean {
    if (this.hasAttribute('disabled')) return true;
    const childButton = this.querySelector('button');
    return childButton ? childButton.hasAttribute('disabled') : false;
  }

  private resolveTarget(): HTMLElement {
    const childButton = this.querySelector('button');
    return childButton ?? this;
  }

  private bindTarget(): void {
    if (this.attached) return;
    const el = this.resolveTarget();
    this.target = el;
    el.addEventListener('pointerdown', this.handlePointerDown);
    el.addEventListener('pointerup', this.handlePointerUp);
    el.addEventListener('pointercancel', this.handlePointerLeave);
    el.addEventListener('pointerleave', this.handlePointerLeave);
    el.addEventListener('click', this.handleClick);
    el.addEventListener('keydown', this.handleKeyDown);
    el.addEventListener('keyup', this.handleKeyUp);
    this.attached = true;
  }

  private unbindTarget(): void {
    if (!this.attached || !this.target) return;
    const el = this.target;
    el.removeEventListener('pointerdown', this.handlePointerDown);
    el.removeEventListener('pointerup', this.handlePointerUp);
    el.removeEventListener('pointercancel', this.handlePointerLeave);
    el.removeEventListener('pointerleave', this.handlePointerLeave);
    el.removeEventListener('click', this.handleClick);
    el.removeEventListener('keydown', this.handleKeyDown);
    el.removeEventListener('keyup', this.handleKeyUp);
    this.target = null;
    this.attached = false;
  }

  private setPressed(next: boolean): void {
    this.pressed = next && !this.isDisabled();
    this.syncState();
  }

  private syncState(): void {
    const disabled = this.isDisabled();
    const target = this.target ?? this.resolveTarget();
    this.setAttribute('data-scope', 'button');
    target.setAttribute('data-scope', 'button');
    if (!target.hasAttribute('data-part')) {
      target.setAttribute('data-part', 'root');
    }
    target.setAttribute('data-pressed', String(this.pressed && !disabled));
    target.setAttribute('data-disabled', String(disabled));
    this.setAttribute('data-disabled', String(disabled));

    if (target === this) {
      if (!this.hasAttribute('role')) {
        this.setAttribute('role', 'button');
      }
      this.setAttribute('tabindex', disabled ? '-1' : '0');
      this.setAttribute('aria-disabled', String(disabled));
    } else if (disabled) {
      target.setAttribute('aria-disabled', 'true');
    } else {
      target.removeAttribute('aria-disabled');
    }
  }
}

export function registerMonokButton(): boolean {
  return defineCustomElementOnce(MONOK_BUTTON_TAG, MonokButtonElement);
}
