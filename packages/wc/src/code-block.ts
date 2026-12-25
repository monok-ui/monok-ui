import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_CODE_BLOCK_TAG = 'mk-wc-code-block';

export interface MonokCodeBlockCopyDetail {
  value: string;
  copied: boolean;
}

function parseTimeoutMs(raw: string | null, fallback = 1800): number {
  if (raw === null) return fallback;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed < 0) return fallback;
  return Math.floor(parsed);
}

function parseBoolAttr(el: Element, name: string): boolean {
  if (!el.hasAttribute(name)) return false;
  return el.getAttribute(name) !== 'false';
}

/**
 * Tier-2 Light DOM Web Component enhancer for `<mk-wc-code-block>`.
 * Plain monospace snippet enhancer only (no rich-text editor or syntax highlighter).
 * Reads `value` attribute or `[data-part="code"]` textContent, copies via
 * `navigator.clipboard` with `execCommand` fallback, manages timed `copied` state,
 * and toggles `data-wrap` non-destructively.
 */
export class MonokCodeBlockElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['value', 'wrap', 'timeout-ms', 'copied-label'];
  }

  private isCopied = false;
  private resetTimer: ReturnType<typeof setTimeout> | null = null;
  private originalCopyLabel: string | null = null;
  private attached = false;

  get value(): string {
    if (this.hasAttribute('value')) {
      return this.getAttribute('value') ?? '';
    }
    const codeEl = this.getCodeNode();
    return codeEl?.textContent ?? '';
  }

  set value(next: string) {
    this.setAttribute('value', next);
  }

  get wrap(): boolean {
    return parseBoolAttr(this, 'wrap');
  }

  set wrap(next: boolean) {
    if (next) {
      this.setAttribute('wrap', '');
    } else {
      this.removeAttribute('wrap');
    }
  }

  get copied(): boolean {
    return this.isCopied;
  }

  get timeoutMs(): number {
    return parseTimeoutMs(this.getAttribute('timeout-ms'), 1800);
  }

  connectedCallback(): void {
    if (!this.attached) {
      this.addEventListener('click', this.handleClick);
      this.attached = true;
    }
    this.syncState();
  }

  disconnectedCallback(): void {
    this.clearTimer();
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

  toggleWrap(): boolean {
    const next = !this.wrap;
    this.wrap = next;
    if (this.isConnected) {
      this.syncState();
    }
    return next;
  }

  async copy(): Promise<boolean> {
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
        textarea.style.insetInlineStart = '-9999px';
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
      new CustomEvent<MonokCodeBlockCopyDetail>('copy', {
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

  private getCodeNode(): HTMLElement | null {
    const candidate = this.querySelector<HTMLElement>('[data-part="code"]');
    return candidate && candidate.closest(MONOK_CODE_BLOCK_TAG) === this ? candidate : null;
  }

  private getCopyTrigger(): HTMLElement | null {
    const candidate = this.querySelector<HTMLElement>('[data-part="copy"]');
    return candidate && candidate.closest(MONOK_CODE_BLOCK_TAG) === this ? candidate : null;
  }

  private getWrapTrigger(): HTMLElement | null {
    const candidate = this.querySelector<HTMLElement>('[data-part="wrap-toggle"]');
    return candidate && candidate.closest(MONOK_CODE_BLOCK_TAG) === this ? candidate : null;
  }

  private readonly handleClick = (event: Event): void => {
    const target = event.target;
    if (!(target instanceof Element)) return;

    const copyBtn = target.closest<HTMLElement>('[data-part="copy"]');
    if (copyBtn && copyBtn.closest(MONOK_CODE_BLOCK_TAG) === this) {
      void this.copy();
      return;
    }

    const wrapBtn = target.closest<HTMLElement>('[data-part="wrap-toggle"]');
    if (wrapBtn && wrapBtn.closest(MONOK_CODE_BLOCK_TAG) === this) {
      this.toggleWrap();
    }
  };

  private syncState(): void {
    const state = this.isCopied ? 'copied' : 'idle';
    const wrap = this.wrap;

    this.setAttribute('data-scope', 'code-block');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }
    this.setAttribute('data-state', state);
    this.setAttribute('data-copied', String(this.isCopied));
    this.setAttribute('data-wrap', String(wrap));

    const codeEl = this.getCodeNode();
    if (codeEl) {
      codeEl.setAttribute('data-scope', 'code-block');
      codeEl.setAttribute('data-wrap', String(wrap));
    }

    const copyBtn = this.getCopyTrigger();
    if (copyBtn) {
      copyBtn.setAttribute('data-scope', 'code-block');
      copyBtn.setAttribute('data-state', state);
      copyBtn.setAttribute('data-copied', String(this.isCopied));

      const copiedLabel = this.getAttribute('copied-label');
      if (copiedLabel) {
        if (this.isCopied) {
          if (this.originalCopyLabel === null) {
            this.originalCopyLabel = copyBtn.textContent ?? '';
          }
          copyBtn.textContent = copiedLabel;
        } else if (this.originalCopyLabel !== null) {
          copyBtn.textContent = this.originalCopyLabel;
          this.originalCopyLabel = null;
        }
      }
    }

    const wrapBtn = this.getWrapTrigger();
    if (wrapBtn) {
      wrapBtn.setAttribute('data-scope', 'code-block');
      wrapBtn.setAttribute('aria-pressed', String(wrap));
      wrapBtn.setAttribute('data-wrap', String(wrap));
    }
  }
}

export function registerMonokCodeBlock(): boolean {
  return defineCustomElementOnce(MONOK_CODE_BLOCK_TAG, MonokCodeBlockElement);
}
