import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_EDITABLE_TAG = 'mk-wc-editable';

export interface MonokEditableCommitDetail {
  value: string;
}

export interface MonokEditableCancelDetail {
  previousValue: string;
}

function parseBoolAttr(el: Element, name: string): boolean {
  if (!el.hasAttribute(name)) return false;
  return el.getAttribute(name) !== 'false';
}

/**
 * Tier-2 Light DOM Web Component enhancer for `<mk-wc-editable>`.
 * Enhances `[data-part="preview"]` and `[data-part="input"]` with IME-safe
 * Enter commit, Escape revert, optional blur commit, focus restore to preview,
 * and `commit` / `cancel` CustomEvents without replacing child DOM nodes.
 */
export class MonokEditableElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return [
      'value',
      'default-value',
      'placeholder',
      'disabled',
      'readonly',
      'trim-on-commit',
      'submit-on-blur',
    ];
  }

  private attached = false;
  private initialized = false;
  private internalValue = '';
  private draft = '';
  private editingState = false;
  private transitioning = false;
  private boundInput: HTMLInputElement | HTMLTextAreaElement | null = null;

  get value(): string {
    return this.hasAttribute('value') ? (this.getAttribute('value') ?? '') : this.internalValue;
  }

  set value(next: string) {
    if (this.hasAttribute('value')) {
      this.setAttribute('value', next);
      return;
    }
    this.internalValue = next;
    if (!this.editingState) {
      this.draft = next;
    }
    if (this.isConnected) {
      this.syncState();
    }
  }

  get editing(): boolean {
    return this.editingState;
  }

  get disabled(): boolean {
    return parseBoolAttr(this, 'disabled');
  }

  set disabled(next: boolean) {
    if (next) this.setAttribute('disabled', '');
    else this.removeAttribute('disabled');
  }

  get readOnly(): boolean {
    return parseBoolAttr(this, 'readonly');
  }

  set readOnly(next: boolean) {
    if (next) this.setAttribute('readonly', '');
    else this.removeAttribute('readonly');
  }

  connectedCallback(): void {
    if (!this.initialized) {
      const input = this.getInput();
      const preview = this.getPreview();
      if (this.hasAttribute('default-value')) {
        this.internalValue = this.getAttribute('default-value') ?? '';
      } else if (input) {
        this.internalValue = input.value;
      } else if (preview && preview.children.length === 0) {
        this.internalValue = preview.textContent ?? '';
      }
      this.draft = this.value;
      this.initialized = true;
    }
    if (!this.attached) {
      this.addEventListener('click', this.handleClick);
      this.addEventListener('keydown', this.handleKeyDown);
      this.attached = true;
    }
    this.bindInputListeners();
    this.syncState();
  }

  disconnectedCallback(): void {
    if (this.attached) {
      this.removeEventListener('click', this.handleClick);
      this.removeEventListener('keydown', this.handleKeyDown);
      this.attached = false;
    }
    this.unbindInputListeners();
  }

  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null): void {
    if (oldValue === newValue) return;
    if (!this.isConnected) return;
    if (name === 'default-value' && !this.hasAttribute('value') && !this.editingState) {
      this.internalValue = newValue ?? '';
      this.draft = this.internalValue;
    }
    if ((name === 'disabled' || name === 'readonly') && (this.disabled || this.readOnly)) {
      this.editingState = false;
    }
    this.bindInputListeners();
    this.syncState();
  }

  edit(): boolean {
    if (this.disabled || this.readOnly || this.editingState) return false;
    this.editingState = true;
    this.draft = this.value;
    this.bindInputListeners();
    const input = this.getInput();
    if (input) {
      input.value = this.draft;
    }
    this.syncState();
    if (input && typeof input.focus === 'function') {
      input.focus();
      if (typeof input.select === 'function') {
        input.select();
      }
    }
    return true;
  }

  commit(restoreFocus = true): string | null {
    if (!this.editingState || this.transitioning) return null;
    this.transitioning = true;
    try {
      const input = this.getInput();
      const raw = input ? input.value : this.draft;
      const committed = parseBoolAttr(this, 'trim-on-commit') ? raw.trim() : raw;
      const isControlled = this.hasAttribute('value');
      if (!isControlled) {
        this.internalValue = committed;
      }
      this.draft = isControlled ? this.value : committed;
      this.editingState = false;
      this.syncState();
      if (restoreFocus) {
        this.focusPreview();
      }
      this.dispatchEvent(
        new CustomEvent<MonokEditableCommitDetail>('commit', {
          bubbles: true,
          composed: true,
          detail: { value: committed },
        })
      );
      return committed;
    } finally {
      this.transitioning = false;
    }
  }

  cancel(restoreFocus = true): string | null {
    if (!this.editingState || this.transitioning) return null;
    this.transitioning = true;
    try {
      const previousValue = this.value;
      this.draft = previousValue;
      this.editingState = false;
      const input = this.getInput();
      if (input) {
        input.value = previousValue;
      }
      this.syncState();
      if (restoreFocus) {
        this.focusPreview();
      }
      this.dispatchEvent(
        new CustomEvent<MonokEditableCancelDetail>('cancel', {
          bubbles: true,
          composed: true,
          detail: { previousValue },
        })
      );
      return previousValue;
    } finally {
      this.transitioning = false;
    }
  }

  private getPreview(): HTMLElement | null {
    const candidate = this.querySelector<HTMLElement>('[data-part="preview"]');
    return candidate && candidate.closest(MONOK_EDITABLE_TAG) === this ? candidate : null;
  }

  private getInput(): HTMLInputElement | HTMLTextAreaElement | null {
    const candidate = this.querySelector<HTMLInputElement | HTMLTextAreaElement>(
      '[data-part="input"]'
    );
    return candidate && candidate.closest(MONOK_EDITABLE_TAG) === this ? candidate : null;
  }

  private focusPreview(): void {
    const preview = this.getPreview();
    if (preview && typeof preview.focus === 'function') {
      preview.focus();
    }
  }

  private bindInputListeners(): void {
    const input = this.getInput();
    if (this.boundInput === input) return;
    this.unbindInputListeners();
    this.boundInput = input;
    if (input) {
      input.addEventListener('blur', this.handleInputBlur);
      input.addEventListener('input', this.handleInputChange);
    }
  }

  private unbindInputListeners(): void {
    if (this.boundInput) {
      this.boundInput.removeEventListener('blur', this.handleInputBlur);
      this.boundInput.removeEventListener('input', this.handleInputChange);
      this.boundInput = null;
    }
  }

  private readonly handleClick = (event: Event): void => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const preview = target.closest<HTMLElement>('[data-part="preview"]');
    if (!preview || preview.closest(MONOK_EDITABLE_TAG) !== this) return;
    this.edit();
  };

  private readonly handleInputChange = (event: Event): void => {
    const target = event.target;
    if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) {
      this.draft = target.value;
    }
  };

  private readonly handleInputBlur = (): void => {
    if (!this.editingState || this.transitioning) return;
    const submitOnBlur = this.getAttribute('submit-on-blur') !== 'false';
    if (submitOnBlur) {
      this.commit(false);
    } else {
      this.cancel(false);
    }
  };

  private readonly handleKeyDown = (event: KeyboardEvent): void => {
    const target = event.target;
    if (!(target instanceof Element)) return;

    const input = this.getInput();
    if (input && target === input) {
      // IME composition guard: never commit or cancel mid-composition.
      if (event.isComposing || event.keyCode === 229) return;
      if (event.key === 'Enter' && !(input instanceof HTMLTextAreaElement && event.shiftKey)) {
        event.preventDefault();
        this.commit(true);
      } else if (event.key === 'Escape') {
        event.preventDefault();
        this.cancel(true);
      }
      return;
    }

    const preview = target.closest<HTMLElement>('[data-part="preview"]');
    if (!preview || preview.closest(MONOK_EDITABLE_TAG) !== this) return;
    if (preview instanceof HTMLButtonElement) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.edit();
    }
  };

  private syncState(): void {
    const disabled = this.disabled;
    const readOnly = this.readOnly;
    const currentValue = this.value;
    const placeholder = this.getAttribute('placeholder') ?? '';
    const isEmpty = currentValue.length === 0;
    const editing = this.editingState && !disabled && !readOnly;

    this.setAttribute('data-scope', 'editable');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }
    this.setAttribute('data-state', editing ? 'editing' : 'preview');
    this.setAttribute('data-editing', String(editing));
    this.setAttribute('data-disabled', String(disabled));
    this.setAttribute('data-readonly', String(readOnly));
    this.setAttribute('data-empty', String(isEmpty));

    const preview = this.getPreview();
    if (preview) {
      preview.setAttribute('data-scope', 'editable');
      preview.hidden = editing;
      preview.setAttribute('data-empty', String(isEmpty));
      preview.setAttribute('aria-disabled', String(disabled));
      preview.setAttribute('aria-readonly', String(readOnly));
      if (preview instanceof HTMLButtonElement) {
        preview.disabled = disabled || readOnly;
      } else {
        if (!preview.hasAttribute('role')) {
          preview.setAttribute('role', 'button');
        }
        if (!preview.hasAttribute('tabindex')) {
          preview.setAttribute('tabindex', disabled || readOnly ? '-1' : '0');
        }
      }
      if (preview.children.length === 0) {
        preview.textContent = isEmpty ? placeholder : currentValue;
      }
    }

    const input = this.getInput();
    if (input) {
      input.setAttribute('data-scope', 'editable');
      input.hidden = !editing;
      input.disabled = disabled;
      input.readOnly = readOnly;
      if (placeholder && !input.hasAttribute('placeholder')) {
        input.setAttribute('placeholder', placeholder);
      }
      if (!editing) {
        input.value = currentValue;
      }
    }
  }
}

export function registerMonokEditable(): boolean {
  return defineCustomElementOnce(MONOK_EDITABLE_TAG, MonokEditableElement);
}
