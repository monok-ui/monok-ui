import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_SWITCH_TAG = 'mk-wc-switch';

export interface MonokSwitchChangeDetail {
  checked: boolean;
}

/**
 * Tier-2 Light DOM Web Component enhancer for `<mk-wc-switch>`.
 * Supports controlled (`checked` attribute/property updated by parent) and uncontrolled modes
 * without clearing, moving, wrapping, or deleting any child DOM nodes.
 *
 * @attr {boolean} default-checked - Turns it on at the start. It then keeps its own state.
 * @attr {boolean} checked - Sets the state from outside. It then changes only when you change this attribute.
 * @attr {boolean} disabled - Blocks the switch and takes it out of the keyboard order.
 * @fires {MonokSwitchChangeDetail} mk-change - It was turned on or off, or should be when you set `checked` yourself.
 * @part thumb - The knob that slides along the track.
 * @method {() => boolean} toggle - Turns it on or off, like a press.
 */
export class MonokSwitchElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['checked', 'disabled', 'default-checked'];
  }

  private internalChecked = false;
  private controlled = false;
  private attached = false;

  private readonly handleClick = (event: Event) => {
    if (this.disabled) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    this.toggle();
  };

  private readonly handleKeyDown = (event: KeyboardEvent) => {
    if (this.disabled) return;
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      this.toggle();
    }
  };

  get checked(): boolean {
    if (this.controlled) {
      return this.hasAttribute('checked') && this.getAttribute('checked') !== 'false';
    }
    return this.internalChecked;
  }

  set checked(value: boolean) {
    this.controlled = true;
    if (value) {
      this.setAttribute('checked', '');
    } else {
      this.removeAttribute('checked');
    }
    this.syncState();
  }

  get disabled(): boolean {
    return this.hasAttribute('disabled') && this.getAttribute('disabled') !== 'false';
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
    if (this.hasAttribute('checked')) {
      this.controlled = true;
      this.internalChecked = this.getAttribute('checked') !== 'false';
    } else if (this.hasAttribute('default-checked')) {
      this.internalChecked = this.getAttribute('default-checked') !== 'false';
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

  attributeChangedCallback(name: string, _oldValue: string | null, newValue: string | null): void {
    if (name === 'checked') {
      if (newValue !== null) {
        this.controlled = true;
        this.internalChecked = newValue !== 'false';
      } else if (this.controlled) {
        this.internalChecked = false;
      }
    }
    if (this.isConnected) {
      this.syncState();
    }
  }

  toggle(): boolean {
    if (this.disabled) return this.checked;
    const next = !this.checked;
    if (!this.controlled) {
      this.internalChecked = next;
    }
    this.syncState();
    this.dispatchEvent(
      new CustomEvent<MonokSwitchChangeDetail>('mk-change', {
        bubbles: true,
        composed: true,
        detail: { checked: next },
      })
    );
    return next;
  }

  private syncState(): void {
    const checked = this.checked;
    const disabled = this.disabled;
    const state = checked ? 'checked' : 'unchecked';

    this.setAttribute('data-scope', 'switch');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'track');
    }
    this.setAttribute('role', 'switch');
    this.setAttribute('aria-checked', String(checked));
    this.setAttribute('data-state', state);
    this.setAttribute('data-disabled', String(disabled));
    this.setAttribute('tabindex', disabled ? '-1' : '0');

    if (disabled) {
      this.setAttribute('aria-disabled', 'true');
    } else {
      this.removeAttribute('aria-disabled');
    }

    const thumb = this.querySelector<HTMLElement>('[data-part="thumb"]');
    if (thumb && thumb.closest(MONOK_SWITCH_TAG) === this) {
      thumb.setAttribute('data-scope', 'switch');
    }
  }
}

export function registerMonokSwitch(): boolean {
  return defineCustomElementOnce(MONOK_SWITCH_TAG, MonokSwitchElement);
}
