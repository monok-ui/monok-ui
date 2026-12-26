import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_INPUT_GROUP_TAG = 'mk-wc-input-group';

export interface MonokInputGroupValueChangeDetail {
  value: string;
}

export interface MonokInputGroupClearDetail {
  previousValue: string;
}

/**
 * Tier-2 Light DOM Web Component enhancer for `<mk-wc-input-group>`.
 * Enhances a host-owned `<input>` and optional `[data-part="prefix"]`, `[data-part="suffix"]`,
 * and `[data-part="clear"]` elements without moving, wrapping, or deleting framework-owned children.
 *
 * Tracks: `data-focused`, `data-filled`, `data-disabled`, `data-readonly`, `data-invalid`,
 * `data-has-prefix`, `data-has-suffix`, clear button eligibility/action, and disconnected cleanup.
 */
export class MonokInputGroupElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['value', 'disabled', 'readonly', 'invalid', 'clearable'];
  }

  private attached = false;
  private initializedFromAttr = false;
  private hasFocusWithin = false;
  private autoInputDisabled = false;
  private autoInputReadOnly = false;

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

  get invalid(): boolean {
    return this.hasAttribute('invalid') && this.getAttribute('invalid') !== 'false';
  }

  set invalid(next: boolean) {
    if (next) {
      this.setAttribute('invalid', '');
    } else {
      this.removeAttribute('invalid');
    }
  }

  get clearable(): boolean {
    return this.getAttribute('clearable') !== 'false';
  }

  set clearable(next: boolean) {
    if (next) {
      this.setAttribute('clearable', '');
    } else {
      this.setAttribute('clearable', 'false');
    }
  }

  get focused(): boolean {
    return !this.disabled && this.hasFocusWithin;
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

  get filled(): boolean {
    return this.value.length > 0;
  }

  connectedCallback(): void {
    if (!this.attached) {
      this.addEventListener('focusin', this.handleFocusIn);
      this.addEventListener('focusout', this.handleFocusOut);
      this.addEventListener('input', this.handleInput);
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

    if (typeof document !== 'undefined' && document.activeElement instanceof Node) {
      this.hasFocusWithin = this.contains(document.activeElement);
    }

    this.syncState();
  }

  disconnectedCallback(): void {
    if (this.attached) {
      this.removeEventListener('focusin', this.handleFocusIn);
      this.removeEventListener('focusout', this.handleFocusOut);
      this.removeEventListener('input', this.handleInput);
      this.removeEventListener('click', this.handleClick);
      this.attached = false;
    }
    this.hasFocusWithin = false;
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

    if (name === 'disabled' && this.disabled) {
      this.hasFocusWithin = false;
    }

    this.syncState();
  }

  /** Re-sync data attributes and clear button visibility after external DOM mutations. */
  refresh(): void {
    if (!this.isConnected) return;
    this.syncState();
  }

  /** Programmatically clear the input, emit `mk-clear` & `mk-value-change`, and optionally restore focus. */
  clear(restoreFocus = true): boolean {
    if (this.disabled || this.readOnly) return false;
    const input = this.findInput();
    const previousValue = input ? input.value : (this.getAttribute('value') ?? '');
    if (previousValue.length === 0) return false;

    if (input) {
      input.value = '';
    }
    if (this.hasAttribute('value')) {
      this.setAttribute('value', '');
    }
    this.syncState();

    this.dispatchEvent(
      new CustomEvent<MonokInputGroupClearDetail>('mk-clear', {
        bubbles: true,
        composed: true,
        detail: { previousValue },
      })
    );
    this.dispatchEvent(
      new CustomEvent<MonokInputGroupValueChangeDetail>('mk-value-change', {
        bubbles: true,
        composed: true,
        detail: { value: '' },
      })
    );

    if (restoreFocus && input && !this.disabled) {
      input.focus();
    }
    return true;
  }

  private findInput(): HTMLInputElement | null {
    const candidates = Array.from(
      this.querySelectorAll<HTMLInputElement>('input, [data-part="input"], [data-part="control"]')
    ).filter((el) => el instanceof HTMLInputElement && el.closest(MONOK_INPUT_GROUP_TAG) === this);
    return candidates[0] ?? null;
  }

  private findPart(part: 'prefix' | 'suffix' | 'clear'): HTMLElement | null {
    const candidates = Array.from(this.querySelectorAll<HTMLElement>(`[data-part="${part}"]`)).filter(
      (el) => el.closest(MONOK_INPUT_GROUP_TAG) === this
    );
    return candidates[0] ?? null;
  }

  private readonly handleFocusIn = (): void => {
    if (this.disabled) {
      if (this.hasFocusWithin) {
        this.hasFocusWithin = false;
        this.syncState();
      }
      return;
    }
    if (!this.hasFocusWithin) {
      this.hasFocusWithin = true;
      this.syncState();
    }
  };

  private readonly handleFocusOut = (event: FocusEvent): void => {
    const nextTarget = event.relatedTarget;
    if (nextTarget instanceof Node && this.contains(nextTarget)) {
      return;
    }
    if (this.hasFocusWithin) {
      this.hasFocusWithin = false;
      this.syncState();
    }
  };

  private readonly handleInput = (event: Event): void => {
    const input = this.findInput();
    if (!input || event.target !== input) return;
    if (this.disabled || this.readOnly) return;
    if (this.hasAttribute('value')) {
      this.setAttribute('value', input.value);
    }
    this.syncState();
    this.dispatchEvent(
      new CustomEvent<MonokInputGroupValueChangeDetail>('mk-value-change', {
        bubbles: true,
        composed: true,
        detail: { value: input.value },
      })
    );
  };

  private readonly handleClick = (event: Event): void => {
    if (this.disabled || this.readOnly || !this.clearable) return;
    const clearBtn = this.findPart('clear');
    if (!clearBtn || !(event.target instanceof Node)) return;
    if (event.target !== clearBtn && !clearBtn.contains(event.target)) return;

    const input = this.findInput();
    if (input && input.value.length > 0) {
      this.clear(true);
    } else if (this.value.length > 0) {
      this.clear(true);
    } else if (input) {
      input.focus();
    }
  };

  private syncState(): void {
    const input = this.findInput();
    const prefix = this.findPart('prefix');
    const suffix = this.findPart('suffix');
    const clearBtn = this.findPart('clear');
    const disabled = this.disabled;
    const readOnly = this.readOnly;
    const invalid = this.invalid;
    const filled = (input ? input.value : (this.getAttribute('value') ?? '')).length > 0;
    const focused = !disabled && this.hasFocusWithin;
    const showClear = this.clearable && filled && !disabled && !readOnly;

    this.setAttribute('data-scope', 'input-group');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }

    this.setAttribute('data-focused', String(focused));
    this.setAttribute('data-filled', String(filled));
    this.setAttribute('data-disabled', String(disabled));
    this.setAttribute('data-readonly', String(readOnly));
    this.setAttribute('data-invalid', String(invalid));
    this.setAttribute('data-has-prefix', String(Boolean(prefix)));
    this.setAttribute('data-has-suffix', String(Boolean(suffix || (clearBtn && showClear))));

    if (prefix) {
      prefix.setAttribute('data-scope', 'input-group');
    }
    if (suffix) {
      suffix.setAttribute('data-scope', 'input-group');
    }

    if (input) {
      input.setAttribute('data-scope', 'input-group');
      if (!input.hasAttribute('data-part')) {
        input.setAttribute('data-part', 'input');
      }
      if (disabled) {
        if (!input.disabled) {
          input.disabled = true;
          this.autoInputDisabled = true;
        }
      } else if (this.autoInputDisabled) {
        input.disabled = false;
        this.autoInputDisabled = false;
      }
      if (readOnly) {
        if (!input.readOnly) {
          input.readOnly = true;
          this.autoInputReadOnly = true;
        }
      } else if (this.autoInputReadOnly) {
        input.readOnly = false;
        this.autoInputReadOnly = false;
      }
      if (disabled) {
        input.setAttribute('aria-disabled', 'true');
      } else {
        input.removeAttribute('aria-disabled');
      }
      if (invalid) {
        input.setAttribute('aria-invalid', 'true');
      } else {
        input.removeAttribute('aria-invalid');
      }
      if (readOnly) {
        input.setAttribute('aria-readonly', 'true');
      } else {
        input.removeAttribute('aria-readonly');
      }
    }

    if (clearBtn) {
      clearBtn.setAttribute('data-scope', 'input-group');
      if (!clearBtn.hasAttribute('aria-label')) {
        clearBtn.setAttribute('aria-label', 'Clear input');
      }
      if (clearBtn instanceof HTMLButtonElement) {
        if (!clearBtn.hasAttribute('type')) {
          clearBtn.setAttribute('type', 'button');
        }
        clearBtn.disabled = disabled || readOnly;
      }
      clearBtn.hidden = !showClear;
      if (disabled || readOnly) {
        clearBtn.setAttribute('aria-disabled', 'true');
      } else {
        clearBtn.removeAttribute('aria-disabled');
      }
    }
  }
}

export function registerMonokInputGroup(): boolean {
  return defineCustomElementOnce(MONOK_INPUT_GROUP_TAG, MonokInputGroupElement);
}
