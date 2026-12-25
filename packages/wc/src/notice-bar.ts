import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_NOTICE_BAR_TAG = 'mk-wc-notice-bar';

export type MonokNoticeBarTone = 'info' | 'warning';

export interface MonokNoticeBarCloseDetail {
  tone: MonokNoticeBarTone;
}

function normalizeTone(raw: string | null): MonokNoticeBarTone {
  return raw === 'warning' ? 'warning' : 'info';
}

/**
 * Tier-2 Light DOM Web Component enhancer for `<mk-wc-notice-bar>`.
 * Supports `tone` (`info` | `warning`), `closable` attribute, non-destructive
 * hide-on-dismiss behavior, and a cancelable `close` CustomEvent.
 */
export class MonokNoticeBarElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['tone', 'closable', 'dismissed'];
  }

  private boundCloseBtn: HTMLElement | null = null;

  get tone(): MonokNoticeBarTone {
    return normalizeTone(this.getAttribute('tone'));
  }

  set tone(next: MonokNoticeBarTone) {
    this.setAttribute('tone', normalizeTone(next));
  }

  get closable(): boolean {
    return this.hasAttribute('closable') && this.getAttribute('closable') !== 'false';
  }

  set closable(next: boolean) {
    if (next) {
      this.setAttribute('closable', '');
    } else {
      this.removeAttribute('closable');
    }
  }

  get dismissed(): boolean {
    return this.hasAttribute('dismissed') && this.getAttribute('dismissed') !== 'false';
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

  dismiss(): boolean {
    if (this.dismissed) return false;
    const event = new CustomEvent<MonokNoticeBarCloseDetail>('close', {
      bubbles: true,
      composed: true,
      cancelable: true,
      detail: { tone: this.tone },
    });
    const allowed = this.dispatchEvent(event);
    if (allowed) {
      this.setAttribute('dismissed', '');
      if (this.isConnected) {
        this.syncState();
      }
    }
    return allowed;
  }

  show(): void {
    this.removeAttribute('dismissed');
    if (this.isConnected) {
      this.syncState();
    }
  }

  private getCloseButton(): HTMLElement | null {
    const candidate = this.querySelector<HTMLElement>(
      '[data-part="close-trigger"], [data-part="close"]'
    );
    return candidate && candidate.closest(MONOK_NOTICE_BAR_TAG) === this ? candidate : null;
  }

  private readonly onCloseClick = (event: MouseEvent): void => {
    event.stopPropagation();
    this.dismiss();
  };

  private attachListeners(): void {
    const btn = this.getCloseButton();
    if (this.boundCloseBtn === btn) return;
    this.detachListeners();
    this.boundCloseBtn = btn;
    btn?.addEventListener('click', this.onCloseClick);
  }

  private detachListeners(): void {
    if (this.boundCloseBtn) {
      this.boundCloseBtn.removeEventListener('click', this.onCloseClick);
      this.boundCloseBtn = null;
    }
  }

  private syncState(): void {
    const tone = this.tone;
    const closable = this.closable;
    const dismissed = this.dismissed;

    this.setAttribute('data-scope', 'notice-bar');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }
    this.setAttribute('data-tone', tone);
    this.setAttribute('data-closable', String(closable));
    this.setAttribute('data-state', dismissed ? 'dismissed' : 'open');
    if (!this.hasAttribute('role')) {
      this.setAttribute('role', tone === 'warning' ? 'alert' : 'status');
    }
    this.hidden = dismissed;

    const closeBtn = this.getCloseButton();
    if (closeBtn) {
      closeBtn.hidden = !closable;
      if (!closeBtn.hasAttribute('aria-label')) {
        closeBtn.setAttribute('aria-label', 'Dismiss notice');
      }
    }
  }
}

export function registerMonokNoticeBar(): boolean {
  return defineCustomElementOnce(MONOK_NOTICE_BAR_TAG, MonokNoticeBarElement);
}
