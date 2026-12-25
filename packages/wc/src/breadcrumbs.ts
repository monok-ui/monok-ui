import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_BREADCRUMBS_TAG = 'mk-wc-breadcrumbs';

function parseMaxItems(raw: string | null): number | null {
  if (raw === null || raw.trim() === '') return null;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed)) return null;
  const truncated = Math.trunc(parsed);
  return truncated >= 2 ? truncated : null;
}

/**
 * Tier-2 Light DOM Web Component enhancer for `<mk-wc-breadcrumbs>`.
 * Strictly non-destructive: ensures `<nav aria-label="Breadcrumb">` if absent,
 * marks the last `[data-part="item"]` with `aria-current="page"`, and supports
 * optional `max-items` collapsing middle items via `hidden` while toggling
 * `[data-part="ellipsis"]` visibility.
 */
export class MonokBreadcrumbsElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['max-items', 'label'];
  }

  get maxItems(): number | null {
    return parseMaxItems(this.getAttribute('max-items'));
  }

  set maxItems(next: number | null) {
    if (next === null || !Number.isFinite(next)) {
      this.removeAttribute('max-items');
      return;
    }
    this.setAttribute('max-items', String(Math.trunc(next)));
  }

  get collapsedCount(): number {
    const items = this.getItems();
    const limit = this.maxItems;
    if (limit === null || items.length <= limit) return 0;
    return items.length - limit;
  }

  connectedCallback(): void {
    this.syncState();
  }

  attributeChangedCallback(_name: string, oldValue: string | null, newValue: string | null): void {
    if (oldValue === newValue) return;
    if (!this.isConnected) return;
    this.syncState();
  }

  /** Re-sync aria-current, aria-label, and collapsed middle items after dynamic DOM updates. */
  refresh(): void {
    if (!this.isConnected) return;
    this.syncState();
  }

  private getItems(): HTMLElement[] {
    return Array.from(this.querySelectorAll<HTMLElement>('[data-part="item"]')).filter(
      (el) => el.closest(MONOK_BREADCRUMBS_TAG) === this
    );
  }

  private getEllipses(): HTMLElement[] {
    return Array.from(this.querySelectorAll<HTMLElement>('[data-part="ellipsis"]')).filter(
      (el) => el.closest(MONOK_BREADCRUMBS_TAG) === this
    );
  }

  private getNavElement(): HTMLElement | null {
    const nav = this.querySelector<HTMLElement>('nav');
    if (nav && nav.closest(MONOK_BREADCRUMBS_TAG) === this) return nav;
    return null;
  }

  private syncState(): void {
    const label = this.getAttribute('label')?.trim() || 'Breadcrumb';
    const nav = this.getNavElement();
    const items = this.getItems();
    const ellipses = this.getEllipses();
    const limit = this.maxItems;

    this.setAttribute('data-scope', 'breadcrumbs');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }

    if (nav) {
      if (!nav.hasAttribute('aria-label') && !nav.hasAttribute('aria-labelledby')) {
        nav.setAttribute('aria-label', label);
      }
      if (!nav.hasAttribute('data-scope')) {
        nav.setAttribute('data-scope', 'breadcrumbs');
      }
      if (!nav.hasAttribute('data-part')) {
        nav.setAttribute('data-part', 'nav');
      }
    } else {
      if (!this.hasAttribute('role')) {
        this.setAttribute('role', 'navigation');
      }
      if (!this.hasAttribute('aria-label') && !this.hasAttribute('aria-labelledby')) {
        this.setAttribute('aria-label', label);
      }
    }

    const shouldCollapse = limit !== null && items.length > limit;
    const tailKeepCount = limit !== null ? limit - 1 : 0;
    const firstHiddenIndex = 1;
    const lastHiddenIndex = items.length - tailKeepCount - 1;
    let collapsed = 0;

    items.forEach((item, idx) => {
      const isLast = idx === items.length - 1;
      item.setAttribute('data-scope', 'breadcrumbs');

      if (isLast) {
        item.setAttribute('aria-current', 'page');
        item.setAttribute('data-current', 'true');
      } else {
        if (item.getAttribute('aria-current') === 'page') {
          item.removeAttribute('aria-current');
        }
        item.removeAttribute('data-current');
      }

      if (shouldCollapse && idx >= firstHiddenIndex && idx <= lastHiddenIndex) {
        item.hidden = true;
        item.setAttribute('data-collapsed', 'true');
        collapsed += 1;
      } else {
        item.hidden = false;
        item.removeAttribute('data-collapsed');
      }
    });

    for (const ellipsis of ellipses) {
      ellipsis.setAttribute('data-scope', 'breadcrumbs');
      ellipsis.hidden = !shouldCollapse;
      if (shouldCollapse) {
        ellipsis.setAttribute('data-visible', 'true');
        ellipsis.setAttribute('data-collapsed-count', String(collapsed));
        if (!ellipsis.hasAttribute('aria-hidden') && ellipsis.tagName !== 'BUTTON') {
          ellipsis.setAttribute('aria-hidden', 'true');
        }
      } else {
        ellipsis.removeAttribute('data-visible');
        ellipsis.removeAttribute('data-collapsed-count');
      }
    }

    this.setAttribute('data-collapsed-count', String(collapsed));
    this.setAttribute('data-count', String(items.length));
  }
}

export function registerMonokBreadcrumbs(): boolean {
  return defineCustomElementOnce(MONOK_BREADCRUMBS_TAG, MonokBreadcrumbsElement);
}
