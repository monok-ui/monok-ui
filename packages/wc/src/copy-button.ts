import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_COPY_BUTTON_TAG = 'mk-wc-copy-button';

export interface MonokCopyDetail {
  value: string;
  copied: boolean;
}

function parseTimeoutMs(raw: string | null, fallback = 1800): number {
  if (raw === null) return fallback;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed < 0) return fallback;
  return Math.floor(parsed);
}

/**
 * Tier-2 Light DOM Web Component enhancer for `<mk-wc-copy-button>`.
 * Guards `navigator.clipboard.writeText` safely, manages a timed `copied` state,
 * and emits a `copy` CustomEvent without replacing child DOM nodes.
 */
export class MonokCopyButtonElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['value', 'disabled', 'timeout-ms', 'copied-label'];
  }

  private isCopied = false;
  private resetTimer: ReturnType<typeof setTimeout> | null = null;
  private originalLabelText: string | null = null;
  private boundTarget: HTMLElement | null = null;

  get value(): string {
    return this.getAttribute('value') ?? '';
  }

  set value(next: string) {
    this.setAttribute('value', next);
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

  get copied(): boolean {
    return this.isCopied;
  }

  get timeoutMs(): number {
    return parseTimeoutMs(this.getAttribute('timeout-ms'), 1800);
  }

  connectedCallback(): void {
    this.attachListeners();
    this.syncState();
  }

  disconnectedCallback(): void {
    this.clearTimer();
    this.detachListeners();
  }

  attributeChangedCallback(_name: string, oldValue: string | null, newValue: string | null): void {
    if (oldValue === newValue) return;
    if (this.isConnected) {
      this.syncState();
    }
  }

  async copy(): Promise<boolean> {
    if (this.disabled) return false;
    const text = this.value;
    let ok = false;

    const nav = typeof navigator !== 'undefined' ? navigator : undefined;
    if (nav?.clipboard && typeof nav.clipboard.writeText === 'function') {
      try {
        await nav.clipboard.writeText(text);
        ok = true;
      } catch {
        ok = false;
      }
    }

    if (!ok && typeof document !== 'undefined' && typeof document.execCommand === 'function') {
      let textarea: HTMLTextAreaElement | null = null;
      try {
        textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.left = '-9999px';
        document.body?.appendChild(textarea);
        textarea.select();
        ok = document.execCommand('copy');
      } catch {
        ok = false;
      } finally {
        textarea?.remove();
      }
    }

    if (ok) {
      this.setCopied(true);
    }

    this.dispatchEvent(
      new CustomEvent<MonokCopyDetail>('copy', {
        bubbles: true,
        composed: true,
        detail: { value: text, copied: ok },
      })
    );

    return ok;
  }

  private setCopied(next: boolean): void {
    this.clearTimer();
    this.isCopied = next;
    if (this.isConnected) {
      this.syncState();
    }
    if (next && this.timeoutMs > 0) {
      this.resetTimer = setTimeout(() => {
        this.resetTimer = null;
        this.isCopied = false;
        if (this.isConnected) {
          this.syncState();
        }
      }, this.timeoutMs);
    }
  }

  private clearTimer(): void {
    if (this.resetTimer !== null) {
      clearTimeout(this.resetTimer);
      this.resetTimer = null;
    }
  }

  private getControl(): HTMLElement {
    const inner = this.querySelector<HTMLButtonElement>('button');
    return inner && inner.closest(MONOK_COPY_BUTTON_TAG) === this ? inner : this;
  }

  private getLabelNode(): HTMLElement | null {
    const candidate = this.querySelector<HTMLElement>('[data-part="label"]');
    return candidate && candidate.closest(MONOK_COPY_BUTTON_TAG) === this ? candidate : null;
  }

  private readonly onClick = (): void => {
    void this.copy();
  };

  private readonly onKeyDown = (event: KeyboardEvent): void => {
    if (this.boundTarget !== this || event.isComposing || this.disabled) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      void this.copy();
    }
  };

  private attachListeners(): void {
    const target = this.getControl();
    if (this.boundTarget === target) return;
    this.detachListeners();
    this.boundTarget = target;
    target.addEventListener('click', this.onClick);
    target.addEventListener('keydown', this.onKeyDown);
  }

  private detachListeners(): void {
    if (!this.boundTarget) return;
    this.boundTarget.removeEventListener('click', this.onClick);
    this.boundTarget.removeEventListener('keydown', this.onKeyDown);
    this.boundTarget = null;
  }

  private syncState(): void {
    const control = this.getControl();
    const state = this.isCopied ? 'copied' : 'idle';
    const disabled = this.disabled;

    this.setAttribute('data-scope', 'copy-button');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }
    this.setAttribute('data-state', state);
    this.setAttribute('data-copied', String(this.isCopied));
    this.setAttribute('data-disabled', String(disabled));

    control.setAttribute('data-state', state);
    control.setAttribute('data-copied', String(this.isCopied));

    if (control === this) {
      if (!this.hasAttribute('role')) {
        this.setAttribute('role', 'button');
      }
      this.setAttribute('tabindex', disabled ? '-1' : '0');
      this.setAttribute('aria-disabled', String(disabled));
    } else if (control instanceof HTMLButtonElement) {
      control.setAttribute('data-scope', 'button');
      control.disabled = disabled;
      control.setAttribute('aria-disabled', String(disabled));
    }

    const copiedLabel = this.getAttribute('copied-label');
    const labelNode = this.getLabelNode();
    if (copiedLabel && labelNode) {
      if (this.isCopied) {
        if (this.originalLabelText === null) {
          this.originalLabelText = labelNode.textContent ?? '';
        }
        labelNode.textContent = copiedLabel;
      } else if (this.originalLabelText !== null) {
        labelNode.textContent = this.originalLabelText;
        this.originalLabelText = null;
      }
    }
  }
}

export function registerMonokCopyButton(): boolean {
  return defineCustomElementOnce(MONOK_COPY_BUTTON_TAG, MonokCopyButtonElement);
}
