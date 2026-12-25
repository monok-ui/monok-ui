import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_TIMELINE_TAG = 'mk-wc-timeline';

export type MonokTimelineOrientation = 'vertical' | 'horizontal';

function normalizeOrientation(raw: string | null): MonokTimelineOrientation {
  return raw === 'horizontal' ? 'horizontal' : 'vertical';
}

function parseBoolAttr(el: Element, name: string): boolean {
  if (!el.hasAttribute(name)) return false;
  return el.getAttribute(name) !== 'false';
}

/**
 * Tier-2 Light DOM Web Component enhancer for `<mk-wc-timeline>`.
 * Strictly non-destructive: wires `role="list"` / `role="listitem"`, syncs
 * `orientation` and `data-status` attributes, and applies optional `reverse`
 * visual ordering via CSS `order` without reordering DOM nodes.
 */
export class MonokTimelineElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['orientation', 'reverse'];
  }

  get orientation(): MonokTimelineOrientation {
    return normalizeOrientation(this.getAttribute('orientation'));
  }

  set orientation(next: MonokTimelineOrientation) {
    this.setAttribute('orientation', normalizeOrientation(next));
  }

  get reverse(): boolean {
    return parseBoolAttr(this, 'reverse');
  }

  set reverse(next: boolean) {
    if (next) {
      this.setAttribute('reverse', '');
    } else {
      this.removeAttribute('reverse');
    }
  }

  connectedCallback(): void {
    this.syncState();
  }

  attributeChangedCallback(_name: string, oldValue: string | null, newValue: string | null): void {
    if (oldValue === newValue) return;
    if (!this.isConnected) return;
    this.syncState();
  }

  /** Re-sync listitem roles, statuses, and CSS order after dynamic child updates. */
  refresh(): void {
    if (!this.isConnected) return;
    this.syncState();
  }

  private getItems(): HTMLElement[] {
    return Array.from(this.querySelectorAll<HTMLElement>('[data-part="item"]')).filter(
      (el) => el.closest(MONOK_TIMELINE_TAG) === this
    );
  }

  private syncState(): void {
    const orientation = this.orientation;
    const reverse = this.reverse;
    const items = this.getItems();

    this.setAttribute('data-scope', 'timeline');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }
    if (!this.hasAttribute('role')) {
      this.setAttribute('role', 'list');
    }
    this.setAttribute('data-orientation', orientation);
    this.setAttribute('aria-orientation', orientation);
    this.setAttribute('data-reverse', String(reverse));

    items.forEach((item, index) => {
      item.setAttribute('data-scope', 'timeline');
      if (!item.hasAttribute('role')) {
        item.setAttribute('role', 'listitem');
      }
      const status = item.getAttribute('data-status') ?? item.getAttribute('status') ?? 'pending';
      item.setAttribute('data-status', status);
      if (status === 'active') {
        item.setAttribute('aria-current', 'step');
      } else if (item.getAttribute('aria-current') === 'step') {
        item.removeAttribute('aria-current');
      }
      // Visual reversal without mutating DOM node order
      item.style.order = reverse ? String(items.length - 1 - index) : '';
    });
  }
}

export function registerMonokTimeline(): boolean {
  return defineCustomElementOnce(MONOK_TIMELINE_TAG, MonokTimelineElement);
}
