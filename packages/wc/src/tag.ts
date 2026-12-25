import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_TAG_TAG = 'mk-wc-tag';

export interface MonokTagRemoveDetail {
  value: string;
}

/**
 * Tier-2 Light DOM Web Component enhancer for `<mk-wc-tag>`.
 * Syncs `tone` / `removable` / `disabled` attributes and emits a cancelable `remove`
 * CustomEvent without destroying host-owned child DOM nodes.
 */
export class MonokTagElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['tone', 'removable', 'disabled', 'value'];
  }

  private boundRemoveBtn: HTMLElement | null = null;

  get tone(): string {
    return this.getAttribute('tone') ?? 'neutral';
  }

  set tone(next: string) {
    this.setAttribute('tone', next);
  }

  get removable(): boolean {
    return this.hasAttribute('removable') && this.getAttribute('removable') !== 'false';
  }

  set removable(next: boolean) {
    if (next) {
      this.setAttribute('removable', '');
    } else {
      this.removeAttribute('removable');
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

  get value(): string {
    return this.getAttribute('value') ?? '';
  }

  set value(next: string) {
    this.setAttribute('value', next);
  }

  connectedCallback(): void {
    this.attachListeners();
    this.syncState();
  }

  disconnectedCallback(): void {
    this.detachListeners();
  }

  attributeChangedCallback(_name: string, oldValue: string | null, newValue: string | null): void {
    if (oldValue === newValue) return;
    if (this.isConnected) {
      this.attachListeners();
      this.syncState();
    }
  }

  requestRemove(): boolean {
    if (!this.removable || this.disabled) return false;
    const event = new CustomEvent<MonokTagRemoveDetail>('remove', {
      bubbles: true,
      composed: true,
      cancelable: true,
      detail: { value: this.value },
    });
    return this.dispatchEvent(event);
  }

  private getRemoveButton(): HTMLElement | null {
    const candidate = this.querySelector<HTMLElement>(
      '[data-part="remove"], [data-part="close-trigger"]'
    );
    return candidate && candidate.closest(MONOK_TAG_TAG) === this ? candidate : null;
  }

  private readonly onRemoveClick = (event: MouseEvent): void => {
    event.stopPropagation();
    this.requestRemove();
  };

  private readonly onKeyDown = (event: KeyboardEvent): void => {
    if (event.isComposing || !this.removable || this.disabled) return;
    if (event.key === 'Delete' || event.key === 'Backspace') {
      event.preventDefault();
      this.requestRemove();
    }
  };

  private attachListeners(): void {
    this.removeEventListener('keydown', this.onKeyDown);
    this.addEventListener('keydown', this.onKeyDown);

    const btn = this.getRemoveButton();
    if (this.boundRemoveBtn === btn) return;
    if (this.boundRemoveBtn) {
      this.boundRemoveBtn.removeEventListener('click', this.onRemoveClick);
    }
    this.boundRemoveBtn = btn;
    btn?.addEventListener('click', this.onRemoveClick);
  }

  private detachListeners(): void {
    this.removeEventListener('keydown', this.onKeyDown);
    if (this.boundRemoveBtn) {
      this.boundRemoveBtn.removeEventListener('click', this.onRemoveClick);
      this.boundRemoveBtn = null;
    }
  }

  private syncState(): void {
    this.setAttribute('data-scope', 'tag');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }
    this.setAttribute('data-tone', this.tone);
    this.setAttribute('data-removable', String(this.removable));
    this.setAttribute('data-disabled', String(this.disabled));

    const removeBtn = this.getRemoveButton();
    if (removeBtn) {
      removeBtn.hidden = !this.removable;
      removeBtn.setAttribute('aria-disabled', String(this.disabled));
      if (removeBtn instanceof HTMLButtonElement) {
        removeBtn.disabled = this.disabled;
      }
      if (!removeBtn.hasAttribute('aria-label')) {
        removeBtn.setAttribute('aria-label', 'Remove tag');
      }
    }
  }
}

export function registerMonokTag(): boolean {
  return defineCustomElementOnce(MONOK_TAG_TAG, MonokTagElement);
}
