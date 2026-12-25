import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_CALLOUT_TAG = 'mk-wc-callout';

export type MonokCalloutTone = 'neutral' | 'info' | 'success' | 'warning' | 'danger';

export interface MonokCalloutCloseDetail {
  tone: MonokCalloutTone;
}

interface CalloutSemantics {
  tone: MonokCalloutTone;
  role: 'status' | 'alert';
  ariaLive: 'polite' | 'assertive';
}

function normalizeTone(raw: string | null): MonokCalloutTone {
  switch (raw) {
    case 'neutral':
    case 'info':
    case 'success':
    case 'warning':
    case 'danger':
      return raw;
    default:
      return 'info';
  }
}

function resolveSemantics(tone: MonokCalloutTone): CalloutSemantics {
  if (tone === 'danger') {
    return { tone, role: 'alert', ariaLive: 'assertive' };
  }
  if (tone === 'warning') {
    return { tone, role: 'alert', ariaLive: 'polite' };
  }
  return { tone, role: 'status', ariaLive: 'polite' };
}

/**
 * Tier-2 Light DOM Web Component enhancer for `<mk-wc-callout>`.
 * Strictly non-destructive: maps `tone` (`neutral|info|success|warning|danger`)
 * to `role` and `aria-live`, handles optional `[data-part="close"]` dismissal
 * via cancelable `mk-close` without deleting host nodes, and restores with `show()`.
 */
export class MonokCalloutElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['tone', 'dismissed', 'dismissible'];
  }

  private attached = false;
  private appliedRole = false;
  private appliedAriaLive = false;

  get tone(): MonokCalloutTone {
    return normalizeTone(this.getAttribute('tone'));
  }

  set tone(next: MonokCalloutTone) {
    this.setAttribute('tone', normalizeTone(next));
  }

  get dismissed(): boolean {
    return this.hasAttribute('dismissed') && this.getAttribute('dismissed') !== 'false';
  }

  get dismissible(): boolean {
    return this.getAttribute('dismissible') !== 'false';
  }

  set dismissible(next: boolean) {
    if (next) {
      this.removeAttribute('dismissible');
    } else {
      this.setAttribute('dismissible', 'false');
    }
  }

  connectedCallback(): void {
    if (!this.attached) {
      this.addEventListener('click', this.handleClick);
      this.attached = true;
    }
    if (!this.hasAttribute('role')) {
      this.appliedRole = true;
    }
    if (!this.hasAttribute('aria-live')) {
      this.appliedAriaLive = true;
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

  /**
   * Dispatch a cancelable `mk-close` event. If not prevented, hides the host
   * via `hidden` and sets `dismissed` without removing any DOM nodes.
   */
  dismiss(): boolean {
    if (this.dismissed || !this.dismissible) return false;
    const event = new CustomEvent<MonokCalloutCloseDetail>('mk-close', {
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

  /** Restore a dismissed callout by clearing `dismissed` and `hidden`. */
  show(): void {
    this.removeAttribute('dismissed');
    if (this.isConnected) {
      this.syncState();
    }
  }

  /** Re-sync semantic attributes and close trigger state after DOM updates. */
  refresh(): void {
    if (!this.isConnected) return;
    this.syncState();
  }

  private getCloseButton(): HTMLElement | null {
    const candidate = this.querySelector<HTMLElement>('[data-part="close"]');
    return candidate && candidate.closest(MONOK_CALLOUT_TAG) === this ? candidate : null;
  }

  private readonly handleClick = (event: Event): void => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const closeBtn = target.closest<HTMLElement>('[data-part="close"]');
    if (!closeBtn || closeBtn.closest(MONOK_CALLOUT_TAG) !== this) return;
    event.stopPropagation();
    this.dismiss();
  };

  private syncState(): void {
    const semantics = resolveSemantics(this.tone);
    const dismissed = this.dismissed;
    const dismissible = this.dismissible;

    this.setAttribute('data-scope', 'callout');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }
    this.setAttribute('data-tone', semantics.tone);
    this.setAttribute('data-state', dismissed ? 'dismissed' : 'open');
    this.setAttribute('data-dismissible', String(dismissible));

    if (this.appliedRole) {
      this.setAttribute('role', semantics.role);
    }
    if (this.appliedAriaLive) {
      this.setAttribute('aria-live', semantics.ariaLive);
    }

    this.hidden = dismissed;

    const closeBtn = this.getCloseButton();
    if (closeBtn) {
      closeBtn.setAttribute('data-scope', 'callout');
      closeBtn.hidden = !dismissible;
      if (dismissible) {
        closeBtn.removeAttribute('aria-disabled');
      } else {
        closeBtn.setAttribute('aria-disabled', 'true');
      }
      if (closeBtn instanceof HTMLButtonElement) {
        closeBtn.disabled = !dismissible;
      }
      if (!closeBtn.hasAttribute('aria-label')) {
        closeBtn.setAttribute('aria-label', 'Dismiss callout');
      }
    }
  }
}

export function registerMonokCallout(): boolean {
  return defineCustomElementOnce(MONOK_CALLOUT_TAG, MonokCalloutElement);
}
