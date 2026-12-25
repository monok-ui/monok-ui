import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_AVATAR_GROUP_TAG = 'mk-wc-avatar-group';

function parseMax(raw: string | null): number | null {
  if (raw === null || raw.trim() === '') return null;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed < 1) return null;
  return Math.floor(parsed);
}

/**
 * Tier-2 Light DOM Web Component enhancer for `<mk-wc-avatar-group>`.
 * Applies non-destructive `max` truncation by hiding excess `[data-part="item"]`
 * nodes (never removing them) and updating an overflow `+N` badge count.
 */
export class MonokAvatarGroupElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['max', 'label'];
  }

  private generatedOverflowNode: HTMLElement | null = null;
  private cachedOverflowCount = 0;

  get max(): number | null {
    return parseMax(this.getAttribute('max'));
  }

  set max(next: number | null) {
    if (next === null || !Number.isFinite(next) || next < 1) {
      this.removeAttribute('max');
    } else {
      this.setAttribute('max', String(Math.floor(next)));
    }
  }

  get overflowCount(): number {
    return this.cachedOverflowCount;
  }

  connectedCallback(): void {
    this.syncState();
  }

  disconnectedCallback(): void {
    if (this.generatedOverflowNode) {
      this.generatedOverflowNode.remove();
      this.generatedOverflowNode = null;
    }
  }

  attributeChangedCallback(_name: string, oldValue: string | null, newValue: string | null): void {
    if (oldValue === newValue) return;
    if (this.isConnected) {
      this.syncState();
    }
  }

  /** Re-sync visibility and overflow badge count after dynamic child updates. */
  refresh(): void {
    if (this.isConnected) {
      this.syncState();
    }
  }

  private getItems(): HTMLElement[] {
    return Array.from(this.querySelectorAll<HTMLElement>('[data-part="item"]')).filter(
      (node) =>
        node.closest(MONOK_AVATAR_GROUP_TAG) === this &&
        !node.hasAttribute('data-overflow') &&
        !node.hasAttribute('data-mk-generated-overflow')
    );
  }

  private getAuthorOverflowNode(): HTMLElement | null {
    const candidate = this.querySelector<HTMLElement>(
      '[data-part="overflow"], [data-overflow="true"]:not([data-mk-generated-overflow])'
    );
    return candidate && candidate.closest(MONOK_AVATAR_GROUP_TAG) === this ? candidate : null;
  }

  private syncState(): void {
    this.setAttribute('data-scope', 'avatar-group');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }
    if (!this.hasAttribute('role')) {
      this.setAttribute('role', 'group');
    }
    const label = this.getAttribute('label');
    if (label && !this.hasAttribute('aria-label')) {
      this.setAttribute('aria-label', label);
    }

    const items = this.getItems();
    const max = this.max;
    const limit = max === null ? items.length : max;
    const overflow = Math.max(0, items.length - limit);
    this.cachedOverflowCount = overflow;

    this.setAttribute('data-total', String(items.length));
    this.setAttribute('data-overflow-count', String(overflow));
    if (max !== null) {
      this.setAttribute('data-max', String(max));
    } else {
      this.removeAttribute('data-max');
    }

    items.forEach((item, index) => {
      const hidden = index >= limit;
      item.hidden = hidden;
      item.setAttribute('data-overflowed', String(hidden));
    });

    const authorOverflow = this.getAuthorOverflowNode();
    if (authorOverflow) {
      if (this.generatedOverflowNode) {
        this.generatedOverflowNode.remove();
        this.generatedOverflowNode = null;
      }
      authorOverflow.hidden = overflow === 0;
      if (overflow > 0) {
        authorOverflow.textContent = `+${overflow}`;
        authorOverflow.setAttribute('aria-label', `${overflow} more`);
      }
      return;
    }

    if (overflow > 0) {
      if (!this.generatedOverflowNode) {
        const badge = document.createElement('span');
        badge.setAttribute('data-scope', 'avatar-group');
        badge.setAttribute('data-part', 'item');
        badge.setAttribute('data-overflow', 'true');
        badge.setAttribute('data-mk-generated-overflow', 'true');
        this.generatedOverflowNode = badge;
        this.appendChild(badge);
      }
      this.generatedOverflowNode.hidden = false;
      this.generatedOverflowNode.textContent = `+${overflow}`;
      this.generatedOverflowNode.setAttribute('aria-label', `${overflow} more`);
    } else if (this.generatedOverflowNode) {
      this.generatedOverflowNode.remove();
      this.generatedOverflowNode = null;
    }
  }
}

export function registerMonokAvatarGroup(): boolean {
  return defineCustomElementOnce(MONOK_AVATAR_GROUP_TAG, MonokAvatarGroupElement);
}
