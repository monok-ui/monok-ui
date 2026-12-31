import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_CHECKBOX_TAG = 'mk-wc-checkbox';

export type MonokCheckboxState = boolean | 'indeterminate';

export interface MonokCheckboxChangeDetail {
  checked: MonokCheckboxState;
}

function parseCheckboxState(raw: string | null): MonokCheckboxState {
  if (raw === 'indeterminate' || raw === 'mixed') return 'indeterminate';
  if (raw === 'false') return false;
  return true;
}

/**
 * Tier-2 Light DOM Web Component enhancer for `<mk-wc-checkbox>`.
 * Supports tri-state (`checked`, `unchecked`, `indeterminate`), controlled and uncontrolled
 * modes, and never clears, moves, wraps, or removes framework-owned child DOM nodes.
 *
 * @attr {boolean} default-checked - Checks it at the start. It then keeps its own state.
 * @attr {boolean | 'indeterminate'} checked - Sets the state from outside. It then changes only when you change this attribute.
 * @attr {boolean} indeterminate - Shows a dash, for a parent whose children are only partly checked.
 * @attr {boolean} disabled - Blocks the checkbox and takes it out of the keyboard order.
 * @fires {MonokCheckboxChangeDetail} mk-change - The state changed, or should change when you set `checked` yourself.
 * @part indicator - The mark inside the box, such as a check or a dash. Style it by its `data-state`.
 * @method {() => boolean | 'indeterminate'} toggle - Checks or unchecks it, like a press.
 */
export class MonokCheckboxElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['checked', 'disabled', 'default-checked', 'indeterminate'];
  }

  private internalChecked: MonokCheckboxState = false;
  private controlled = false;
  private pressed = false;
  private attached = false;

  private readonly handlePointerDown = () => {
    if (this.disabled) return;
    this.pressed = true;
    this.syncState();
  };

  private readonly handlePointerUp = () => {
    if (!this.pressed) return;
    this.pressed = false;
    this.syncState();
  };

  private readonly handleClick = (event: Event) => {
    if (this.disabled) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    this.pressed = false;
    this.toggle();
  };

  private readonly handleKeyDown = (event: KeyboardEvent) => {
    if (this.disabled || event.isComposing) return;
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      this.toggle();
    }
  };

  get checked(): MonokCheckboxState {
    if (this.controlled) {
      if (!this.hasAttribute('checked')) return false;
      return parseCheckboxState(this.getAttribute('checked'));
    }
    return this.internalChecked;
  }

  set checked(value: MonokCheckboxState) {
    this.controlled = true;
    if (value === 'indeterminate') {
      this.setAttribute('checked', 'indeterminate');
    } else if (value) {
      this.setAttribute('checked', '');
    } else {
      this.removeAttribute('checked');
    }
    this.syncState();
  }

  get indeterminate(): boolean {
    return this.checked === 'indeterminate';
  }

  set indeterminate(value: boolean) {
    if (value) {
      this.internalChecked = 'indeterminate';
      this.setAttribute('indeterminate', '');
      if (this.controlled) {
        this.setAttribute('checked', 'indeterminate');
      }
    } else {
      this.removeAttribute('indeterminate');
      if (this.checked === 'indeterminate') {
        if (this.controlled) {
          this.removeAttribute('checked');
        } else {
          this.internalChecked = false;
        }
      }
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
      this.internalChecked = parseCheckboxState(this.getAttribute('checked'));
    } else if (this.hasAttribute('indeterminate') && this.getAttribute('indeterminate') !== 'false') {
      this.internalChecked = 'indeterminate';
    } else if (this.hasAttribute('default-checked')) {
      this.internalChecked = parseCheckboxState(this.getAttribute('default-checked'));
    }

    if (!this.attached) {
      this.addEventListener('pointerdown', this.handlePointerDown);
      this.addEventListener('pointerup', this.handlePointerUp);
      this.addEventListener('pointercancel', this.handlePointerUp);
      this.addEventListener('pointerleave', this.handlePointerUp);
      this.addEventListener('click', this.handleClick);
      this.addEventListener('keydown', this.handleKeyDown);
      this.attached = true;
    }
    this.syncState();
  }

  disconnectedCallback(): void {
    if (this.attached) {
      this.removeEventListener('pointerdown', this.handlePointerDown);
      this.removeEventListener('pointerup', this.handlePointerUp);
      this.removeEventListener('pointercancel', this.handlePointerUp);
      this.removeEventListener('pointerleave', this.handlePointerUp);
      this.removeEventListener('click', this.handleClick);
      this.removeEventListener('keydown', this.handleKeyDown);
      this.attached = false;
    }
  }

  attributeChangedCallback(name: string, _oldValue: string | null, newValue: string | null): void {
    if (name === 'checked') {
      if (newValue !== null) {
        this.controlled = true;
        this.internalChecked = parseCheckboxState(newValue);
      } else if (this.controlled) {
        this.internalChecked = false;
      }
    } else if (name === 'indeterminate' && !this.controlled) {
      if (newValue !== null && newValue !== 'false') {
        this.internalChecked = 'indeterminate';
      } else if (this.internalChecked === 'indeterminate') {
        this.internalChecked = false;
      }
    }
    if (this.isConnected) {
      this.syncState();
    }
  }

  toggle(): MonokCheckboxState {
    if (this.disabled) return this.checked;
    const current = this.checked;
    const next: boolean = current === 'indeterminate' ? true : !current;
    if (!this.controlled) {
      this.internalChecked = next;
      if (this.hasAttribute('indeterminate')) {
        this.removeAttribute('indeterminate');
      }
    }
    this.syncState();
    this.dispatchEvent(
      new CustomEvent<MonokCheckboxChangeDetail>('mk-change', {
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
    const state =
      checked === 'indeterminate' ? 'indeterminate' : checked ? 'checked' : 'unchecked';

    this.setAttribute('data-scope', 'checkbox');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'control');
    }
    this.setAttribute('role', 'checkbox');
    this.setAttribute('aria-checked', checked === 'indeterminate' ? 'mixed' : String(checked));
    this.setAttribute('data-state', state);
    this.setAttribute('data-disabled', String(disabled));
    this.setAttribute('data-pressed', String(this.pressed && !disabled));
    this.setAttribute('tabindex', disabled ? '-1' : '0');

    if (disabled) {
      this.setAttribute('aria-disabled', 'true');
    } else {
      this.removeAttribute('aria-disabled');
    }

    const indicator = this.querySelector<HTMLElement>('[data-part="indicator"]');
    if (indicator && indicator.closest(MONOK_CHECKBOX_TAG) === this) {
      indicator.setAttribute('data-scope', 'checkbox');
      indicator.setAttribute('data-state', state);
    }
  }
}

export function registerMonokCheckbox(): boolean {
  return defineCustomElementOnce(MONOK_CHECKBOX_TAG, MonokCheckboxElement);
}
