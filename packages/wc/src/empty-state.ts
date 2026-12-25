import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_EMPTY_STATE_TAG = 'mk-wc-empty-state';

export type MonokEmptyStateLayout = 'vertical' | 'horizontal' | 'compact';

function normalizeLayout(raw: string | null): MonokEmptyStateLayout {
  if (raw === 'horizontal' || raw === 'compact') return raw;
  return 'vertical';
}

/**
 * Tier-2 Light DOM Web Component enhancer for `<mk-wc-empty-state>`.
 * Non-destructively applies `role="status"`, `aria-live="polite"`, and syncs
 * `data-layout` without modifying or replacing host-owned children.
 */
export class MonokEmptyStateElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['layout', 'label'];
  }

  get layout(): MonokEmptyStateLayout {
    return normalizeLayout(this.getAttribute('layout'));
  }

  set layout(next: MonokEmptyStateLayout) {
    this.setAttribute('layout', normalizeLayout(next));
  }

  connectedCallback(): void {
    this.syncState();
  }

  attributeChangedCallback(_name: string, oldValue: string | null, newValue: string | null): void {
    if (oldValue === newValue) return;
    if (!this.isConnected) return;
    this.syncState();
  }

  private syncState(): void {
    this.setAttribute('data-scope', 'empty-state');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }
    this.setAttribute('data-layout', this.layout);
    if (!this.hasAttribute('role')) {
      this.setAttribute('role', 'status');
    }
    if (!this.hasAttribute('aria-live')) {
      this.setAttribute('aria-live', 'polite');
    }
    const label = this.getAttribute('label');
    if (label && !this.hasAttribute('aria-label')) {
      this.setAttribute('aria-label', label);
    }
  }
}

export function registerMonokEmptyState(): boolean {
  return defineCustomElementOnce(MONOK_EMPTY_STATE_TAG, MonokEmptyStateElement);
}
