import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_BADGE_TAG = 'mk-wc-badge';

/**
 * Tier-2 Light DOM Web Component enhancer for `<mk-wc-badge>`.
 * Syncs `tone` attribute to `data-tone` without mutating any child DOM nodes.
 */
export class MonokBadgeElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['tone'];
  }

  get tone(): string {
    return this.getAttribute('tone') ?? 'neutral';
  }

  set tone(value: string) {
    this.setAttribute('tone', value);
    this.syncState();
  }

  connectedCallback(): void {
    this.syncState();
  }

  attributeChangedCallback(): void {
    if (this.isConnected) {
      this.syncState();
    }
  }

  private syncState(): void {
    this.setAttribute('data-scope', 'badge');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }
    this.setAttribute('data-tone', this.tone);
  }
}

export function registerMonokBadge(): boolean {
  return defineCustomElementOnce(MONOK_BADGE_TAG, MonokBadgeElement);
}
