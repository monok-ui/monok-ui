import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_ERROR_SUMMARY_TAG = 'mk-wc-error-summary';

function decodeFragmentId(href: string): string {
  const raw = href.startsWith('#') ? href.slice(1) : href;
  if (!raw) return '';
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

/**
 * Tier-2 Light DOM Web Component enhancer for `<mk-wc-error-summary>`.
 * Non-destructively ensures `role="alert"` and `tabindex="-1"`, exposes
 * `focusSummary()`, and intercepts `href="#id"` anchor clicks to smoothly
 * scroll to and focus the target field.
 */
export class MonokErrorSummaryElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['label'];
  }

  private attached = false;

  connectedCallback(): void {
    if (!this.attached) {
      this.addEventListener('click', this.handleClick);
      this.attached = true;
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

  focusSummary(): void {
    if (typeof this.focus === 'function') {
      this.focus();
    }
  }

  private readonly handleClick = (event: Event): void => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const link = target.closest<HTMLAnchorElement>('a[href^="#"]');
    if (!link || link.closest(MONOK_ERROR_SUMMARY_TAG) !== this) return;

    const href = link.getAttribute('href');
    if (!href || href === '#') return;
    const fieldId = decodeFragmentId(href);
    if (!fieldId) return;

    const field = this.ownerDocument?.getElementById(fieldId);
    if (!field) return;

    event.preventDefault();
    if (typeof field.scrollIntoView === 'function') {
      try {
        field.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } catch {
        field.scrollIntoView();
      }
    }
    if (typeof field.focus === 'function') {
      field.focus();
    }
  };

  private syncState(): void {
    this.setAttribute('data-scope', 'error-summary');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }
    if (!this.hasAttribute('role')) {
      this.setAttribute('role', 'alert');
    }
    if (!this.hasAttribute('tabindex')) {
      this.setAttribute('tabindex', '-1');
    }
    const label = this.getAttribute('label');
    if (label && !this.hasAttribute('aria-label')) {
      this.setAttribute('aria-label', label);
    }
  }
}

export function registerMonokErrorSummary(): boolean {
  return defineCustomElementOnce(MONOK_ERROR_SUMMARY_TAG, MonokErrorSummaryElement);
}
