import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_PASSWORD_INPUT_TAG = 'mk-wc-password-input';

export interface MonokPasswordVisibilityDetail {
  visible: boolean;
}

function parseBoolAttr(el: Element, name: string): boolean {
  if (!el.hasAttribute(name)) return false;
  return el.getAttribute(name) !== 'false';
}

/**
 * Tier-2 Light DOM Web Component enhancer for `<mk-wc-password-input>`.
 * Links `[data-part="input"]` and `[data-part="toggle"]`, switches input `type`
 * between `password` and `text`, syncs `aria-pressed` / `data-visible`, and emits
 * `visibilitychange` without replacing child DOM nodes.
 */
export class MonokPasswordInputElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['visible', 'disabled', 'show-label', 'hide-label'];
  }

  private attached = false;

  get visible(): boolean {
    return parseBoolAttr(this, 'visible');
  }

  set visible(next: boolean) {
    if (!this.isConnected) {
      if (next) this.setAttribute('visible', '');
      else this.removeAttribute('visible');
      return;
    }
    this.setVisible(next);
  }

  get disabled(): boolean {
    return parseBoolAttr(this, 'disabled');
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
      this.attached = true;
    }
    this.syncState();
  }

  disconnectedCallback(): void {
    if (this.attached) {
      this.removeEventListener('click', this.handleClick);
      this.attached = false;
    }
  }

  attributeChangedCallback(_name: string, oldValue: string | null, newValue: string | null): void {
    if (oldValue === newValue) return;
    if (!this.isConnected) return;
    this.syncState();
  }

  toggle(): boolean {
    if (this.disabled) return this.visible;
    const next = !this.visible;
    this.setVisible(next);
    return next;
  }

  setVisible(next: boolean): void {
    if (this.disabled && next !== this.visible) return;
    const changed = next !== this.visible;
    if (next) {
      this.setAttribute('visible', '');
    } else {
      this.removeAttribute('visible');
    }
    if (this.isConnected) {
      this.syncState();
    }
    if (changed) {
      this.dispatchEvent(
        new CustomEvent<MonokPasswordVisibilityDetail>('visibilitychange', {
          bubbles: true,
          composed: true,
          detail: { visible: next },
        })
      );
    }
  }

  private getInput(): HTMLInputElement | null {
    const candidate = this.querySelector<HTMLInputElement>('[data-part="input"]');
    return candidate && candidate.closest(MONOK_PASSWORD_INPUT_TAG) === this ? candidate : null;
  }

  private getToggle(): HTMLElement | null {
    const candidate = this.querySelector<HTMLElement>('[data-part="toggle"]');
    return candidate && candidate.closest(MONOK_PASSWORD_INPUT_TAG) === this ? candidate : null;
  }

  private readonly handleClick = (event: Event): void => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const toggle = target.closest<HTMLElement>('[data-part="toggle"]');
    if (!toggle || toggle.closest(MONOK_PASSWORD_INPUT_TAG) !== this) return;
    if (this.disabled) return;
    this.toggle();
  };

  private syncState(): void {
    const visible = this.visible;
    const disabled = this.disabled;
    const state = visible ? 'visible' : 'hidden';

    this.setAttribute('data-scope', 'password-input');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }
    this.setAttribute('data-visible', String(visible));
    this.setAttribute('data-state', state);
    this.setAttribute('data-disabled', String(disabled));

    const input = this.getInput();
    if (input) {
      input.setAttribute('data-scope', 'password-input');
      input.type = visible ? 'text' : 'password';
      input.setAttribute('data-visible', String(visible));
      input.disabled = disabled;
      input.setAttribute('aria-disabled', String(disabled));
    }

    const toggle = this.getToggle();
    if (toggle) {
      const showLabel = this.getAttribute('show-label') ?? 'Show password';
      const hideLabel = this.getAttribute('hide-label') ?? 'Hide password';
      toggle.setAttribute('data-scope', 'password-input');
      toggle.setAttribute('aria-pressed', String(visible));
      toggle.setAttribute('aria-label', visible ? hideLabel : showLabel);
      toggle.setAttribute('data-visible', String(visible));
      toggle.setAttribute('aria-disabled', String(disabled));
      if (input?.id && !toggle.hasAttribute('aria-controls')) {
        toggle.setAttribute('aria-controls', input.id);
      }
      if (toggle instanceof HTMLButtonElement) {
        toggle.disabled = disabled;
      }
    }
  }
}

export function registerMonokPasswordInput(): boolean {
  return defineCustomElementOnce(MONOK_PASSWORD_INPUT_TAG, MonokPasswordInputElement);
}
