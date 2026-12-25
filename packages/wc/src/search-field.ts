import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_SEARCH_FIELD_TAG = 'mk-wc-search-field';

export interface MonokSearchSubmitDetail {
  value: string;
}

export interface MonokSearchClearDetail {
  previousValue: string;
}

/**
 * Tier-2 Light DOM Web Component enhancer for `<mk-wc-search-field>`.
 * Strictly non-destructive enhancer for a host-owned `<input type="search">`
 * and optional `[data-part="clear"]` button: supports IME-safe `Enter` submit
 * (`mk-submit`), `Escape` clear (`mk-clear` + focus return), `data-has-value`
 * sync, disabled/readonly guards, and disconnected `attributeChangedCallback` guard.
 */
export class MonokSearchFieldElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['value', 'disabled', 'readonly', 'label'];
  }

  private attached = false;
  private initializedFromAttr = false;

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

  get readOnly(): boolean {
    return this.hasAttribute('readonly') && this.getAttribute('readonly') !== 'false';
  }

  set readOnly(next: boolean) {
    if (next) {
      this.setAttribute('readonly', '');
    } else {
      this.removeAttribute('readonly');
    }
  }

  get value(): string {
    const input = this.findInput();
    if (input) return input.value;
    return this.getAttribute('value') ?? '';
  }

  set value(next: string) {
    const str = String(next ?? '');
    const input = this.findInput();
    if (input) {
      input.value = str;
    }
    this.setAttribute('value', str);
    if (this.isConnected) {
      this.syncState();
    }
  }

  connectedCallback(): void {
    if (!this.attached) {
      this.addEventListener('input', this.handleInput);
      this.addEventListener('keydown', this.handleKeyDown);
      this.addEventListener('click', this.handleClick);
      this.attached = true;
    }

    if (!this.initializedFromAttr && this.hasAttribute('value')) {
      const input = this.findInput();
      if (input) {
        input.value = this.getAttribute('value') ?? '';
      }
    }
    this.initializedFromAttr = true;

    this.syncState();
  }

  disconnectedCallback(): void {
    if (this.attached) {
      this.removeEventListener('input', this.handleInput);
      this.removeEventListener('keydown', this.handleKeyDown);
      this.removeEventListener('click', this.handleClick);
      this.attached = false;
    }
  }

  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null): void {
    if (oldValue === newValue) return;
    if (!this.isConnected) return;

    if (name === 'value') {
      const input = this.findInput();
      if (input) {
        const nextVal = newValue ?? '';
        if (input.value !== nextVal) {
          input.value = nextVal;
        }
      }
      this.initializedFromAttr = true;
    }

    this.syncState();
  }

  /** Re-sync attributes and clear button visibility after external DOM mutations. */
  refresh(): void {
    if (!this.isConnected) return;
    this.syncState();
  }

  /** Programmatically submit the trimmed current query (guarded by disabled). */
  submit(): boolean {
    if (this.disabled) return false;
    const trimmed = this.value.trim();
    this.dispatchEvent(
      new CustomEvent<MonokSearchSubmitDetail>('mk-submit', {
        bubbles: true,
        composed: true,
        detail: { value: trimmed },
      })
    );
    return true;
  }

  /** Programmatically clear the query, emit `mk-clear`, and restore input focus. */
  clear(restoreFocus = true): boolean {
    if (this.disabled || this.readOnly) return false;
    const input = this.findInput();
    const previousValue = input ? input.value : this.getAttribute('value') ?? '';
    if (previousValue.length === 0) return false;

    if (input) {
      input.value = '';
    }
    if (this.hasAttribute('value')) {
      this.setAttribute('value', '');
    }
    this.syncState();
    this.dispatchEvent(
      new CustomEvent<MonokSearchClearDetail>('mk-clear', {
        bubbles: true,
        composed: true,
        detail: { previousValue },
      })
    );
    if (restoreFocus && input) {
      input.focus();
    }
    return true;
  }

  private findInput(): HTMLInputElement | null {
    const candidates = Array.from(
      this.querySelectorAll<HTMLInputElement>('input[type="search"], [data-part="input"]')
    ).filter((el) => el instanceof HTMLInputElement && el.closest(MONOK_SEARCH_FIELD_TAG) === this);
    return candidates[0] ?? null;
  }

  private findClearButton(): HTMLElement | null {
    const buttons = Array.from(this.querySelectorAll<HTMLElement>('[data-part="clear"]')).filter(
      (el) => el.closest(MONOK_SEARCH_FIELD_TAG) === this
    );
    return buttons[0] ?? null;
  }

  private readonly handleInput = (event: Event): void => {
    const input = this.findInput();
    if (!input || event.target !== input) return;
    if (this.disabled || this.readOnly) return;
    this.syncState();
  };

  private readonly handleKeyDown = (event: KeyboardEvent): void => {
    if (this.disabled || event.isComposing || event.keyCode === 229) return;
    const input = this.findInput();
    if (!input || event.target !== input) return;

    if (event.key === 'Enter') {
      event.preventDefault();
      this.submit();
      return;
    }

    if (event.key === 'Escape') {
      if (this.readOnly) return;
      if (input.value.length > 0) {
        event.preventDefault();
        this.clear(true);
      }
    }
  };

  private readonly handleClick = (event: Event): void => {
    if (this.disabled || this.readOnly) return;
    const clearBtn = this.findClearButton();
    if (!clearBtn || !(event.target instanceof Node)) return;
    if (event.target !== clearBtn && !clearBtn.contains(event.target)) return;

    const input = this.findInput();
    const previousValue = input ? input.value : '';
    if (previousValue.length > 0) {
      this.clear(true);
    } else if (input) {
      input.focus();
    }
  };

  private syncState(): void {
    const input = this.findInput();
    const clearBtn = this.findClearButton();
    const disabled = this.disabled;
    const readOnly = this.readOnly;
    const hasValue = (input ? input.value : this.getAttribute('value') ?? '').length > 0;

    this.setAttribute('data-scope', 'search-field');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }
    if (!this.hasAttribute('role')) {
      this.setAttribute('role', 'search');
    }

    const customLabel = this.getAttribute('label')?.trim();
    if (customLabel) {
      this.setAttribute('aria-label', customLabel);
    } else if (!this.hasAttribute('aria-label') && !this.hasAttribute('aria-labelledby')) {
      this.setAttribute('aria-label', 'Search');
    }

    this.setAttribute('data-has-value', String(hasValue));
    this.setAttribute('data-disabled', String(disabled));
    this.setAttribute('data-readonly', String(readOnly));

    if (input) {
      input.setAttribute('data-scope', 'search-field');
      if (!input.hasAttribute('data-part')) {
        input.setAttribute('data-part', 'input');
      }
      if (!input.hasAttribute('type')) {
        input.setAttribute('type', 'search');
      }
      input.disabled = disabled;
      input.readOnly = readOnly;
      if (customLabel && !input.hasAttribute('aria-labelledby')) {
        input.setAttribute('aria-label', customLabel);
      }
      if (disabled) {
        input.setAttribute('aria-disabled', 'true');
      } else {
        input.removeAttribute('aria-disabled');
      }
    }

    if (clearBtn) {
      clearBtn.setAttribute('data-scope', 'search-field');
      if (!clearBtn.hasAttribute('aria-label')) {
        clearBtn.setAttribute('aria-label', 'Clear search');
      }
      if (clearBtn instanceof HTMLButtonElement) {
        if (!clearBtn.hasAttribute('type')) {
          clearBtn.setAttribute('type', 'button');
        }
        clearBtn.disabled = disabled || readOnly;
      }
      clearBtn.hidden = !hasValue || disabled || readOnly;
      if (disabled || readOnly) {
        clearBtn.setAttribute('aria-disabled', 'true');
      } else {
        clearBtn.removeAttribute('aria-disabled');
      }
    }
  }
}

export function registerMonokSearchField(): boolean {
  return defineCustomElementOnce(MONOK_SEARCH_FIELD_TAG, MonokSearchFieldElement);
}
