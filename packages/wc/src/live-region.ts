import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_LIVE_REGION_TAG = 'mk-wc-live-region';

export type MonokLiveRegionPoliteness = 'polite' | 'assertive' | 'off';

export interface MonokLiveRegionAnnounceDetail {
  message: string;
  politeness: MonokLiveRegionPoliteness;
  toggled: boolean;
}

function normalizePoliteness(raw: string | null): MonokLiveRegionPoliteness {
  if (raw === 'assertive' || raw === 'off') return raw;
  return 'polite';
}

/**
 * Tier-2 Light DOM Web Component enhancer for `<mk-wc-live-region>`.
 * Manages `aria-live` politeness and exposes `announce(msg)` which toggles a
 * trailing zero-width space (`\u200B`) on repeated identical messages so
 * screen readers re-announce them reliably.
 */
export class MonokLiveRegionElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['politeness', 'atomic', 'relevant'];
  }

  private lastMessage = '';
  private toggled = false;
  private generatedRole = false;

  get politeness(): MonokLiveRegionPoliteness {
    return normalizePoliteness(this.getAttribute('politeness'));
  }

  set politeness(next: MonokLiveRegionPoliteness) {
    this.setAttribute('politeness', normalizePoliteness(next));
  }

  connectedCallback(): void {
    this.syncState();
  }

  attributeChangedCallback(_name: string, oldValue: string | null, newValue: string | null): void {
    if (oldValue === newValue) return;
    if (!this.isConnected) return;
    this.syncState();
  }

  announce(message: string, politeness?: MonokLiveRegionPoliteness): string {
    const trimmed = message.trim();
    if (!trimmed) return '';

    const effectivePoliteness = politeness ? normalizePoliteness(politeness) : this.politeness;
    if (trimmed === this.lastMessage) {
      this.toggled = !this.toggled;
    } else {
      this.lastMessage = trimmed;
      this.toggled = false;
    }

    const rendered = this.toggled ? `${trimmed}\u200B` : trimmed;
    this.setAttribute('aria-live', effectivePoliteness);
    this.writeMessage(rendered);
    this.setAttribute('data-toggled', String(this.toggled));
    this.dispatchEvent(
      new CustomEvent<MonokLiveRegionAnnounceDetail>('announce', {
        bubbles: true,
        composed: true,
        detail: {
          message: trimmed,
          politeness: effectivePoliteness,
          toggled: this.toggled,
        },
      })
    );
    return rendered;
  }

  clear(): void {
    this.lastMessage = '';
    this.toggled = false;
    this.writeMessage('');
    this.setAttribute('data-toggled', 'false');
  }

  private writeMessage(text: string): void {
    const target = this.querySelector<HTMLElement>('[data-part="message"]');
    if (target && target.closest(MONOK_LIVE_REGION_TAG) === this) {
      target.textContent = text;
      return;
    }
    if (this.children.length === 0) {
      this.textContent = text;
    }
  }

  private syncState(): void {
    const politeness = this.politeness;
    this.setAttribute('data-scope', 'live-region');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }
    this.setAttribute('data-politeness', politeness);
    this.setAttribute('aria-live', politeness);
    this.setAttribute('aria-atomic', this.getAttribute('atomic') === 'false' ? 'false' : 'true');
    const relevant = this.getAttribute('relevant');
    if (relevant) {
      this.setAttribute('aria-relevant', relevant);
    }
    if (!this.hasAttribute('role') || this.generatedRole) {
      if (politeness === 'assertive') {
        this.setAttribute('role', 'alert');
        this.generatedRole = true;
      } else if (politeness === 'polite') {
        this.setAttribute('role', 'status');
        this.generatedRole = true;
      } else if (this.generatedRole) {
        this.removeAttribute('role');
        this.generatedRole = false;
      }
    }
  }
}

export function registerMonokLiveRegion(): boolean {
  return defineCustomElementOnce(MONOK_LIVE_REGION_TAG, MonokLiveRegionElement);
}
