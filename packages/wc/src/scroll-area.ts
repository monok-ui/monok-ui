import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_SCROLL_AREA_TAG = 'mk-wc-scroll-area';

export type MonokScrollAreaOrientation = 'vertical' | 'horizontal';

function normalizeOrientation(raw: string | null): MonokScrollAreaOrientation {
  return raw === 'horizontal' ? 'horizontal' : 'vertical';
}

/**
 * Tier-2 Light DOM Web Component enhancer for `<mk-wc-scroll-area>`.
 * Ensures `[data-part="viewport"]` is keyboard-focusable (`tabindex="0"`) and
 * updates `--mk-scroll-progress` on scroll without mutating child nodes.
 */
export class MonokScrollAreaElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['orientation', 'label'];
  }

  private boundViewport: HTMLElement | null = null;

  get orientation(): MonokScrollAreaOrientation {
    return normalizeOrientation(this.getAttribute('orientation'));
  }

  set orientation(next: MonokScrollAreaOrientation) {
    this.setAttribute('orientation', normalizeOrientation(next));
  }

  get progress(): number {
    const raw = Number(this.style.getPropertyValue('--mk-scroll-progress'));
    return Number.isFinite(raw) ? raw : 0;
  }

  connectedCallback(): void {
    this.attachViewport();
    this.syncState();
    this.updateProgress();
  }

  disconnectedCallback(): void {
    this.detachViewport();
  }

  attributeChangedCallback(_name: string, oldValue: string | null, newValue: string | null): void {
    if (oldValue === newValue) return;
    if (!this.isConnected) return;
    this.attachViewport();
    this.syncState();
    this.updateProgress();
  }

  refresh(): void {
    this.attachViewport();
    this.syncState();
    this.updateProgress();
  }

  private getViewport(): HTMLElement | null {
    const candidate = this.querySelector<HTMLElement>('[data-part="viewport"]');
    return candidate && candidate.closest(MONOK_SCROLL_AREA_TAG) === this ? candidate : null;
  }

  private readonly handleScroll = (): void => {
    this.updateProgress();
  };

  private attachViewport(): void {
    const viewport = this.getViewport();
    if (this.boundViewport === viewport) return;
    this.detachViewport();
    this.boundViewport = viewport;
    viewport?.addEventListener('scroll', this.handleScroll, { passive: true });
  }

  private detachViewport(): void {
    if (this.boundViewport) {
      this.boundViewport.removeEventListener('scroll', this.handleScroll);
      this.boundViewport = null;
    }
  }

  private syncState(): void {
    this.setAttribute('data-scope', 'scroll-area');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }
    this.setAttribute('data-orientation', this.orientation);

    const viewport = this.getViewport();
    if (viewport) {
      viewport.setAttribute('data-scope', 'scroll-area');
      if (!viewport.hasAttribute('tabindex')) {
        viewport.setAttribute('tabindex', '0');
      }
      const label = this.getAttribute('label');
      if (label) {
        if (!viewport.hasAttribute('role')) {
          viewport.setAttribute('role', 'region');
        }
        if (!viewport.hasAttribute('aria-label')) {
          viewport.setAttribute('aria-label', label);
        }
      }
    }
  }

  private updateProgress(): void {
    const viewport = this.getViewport();
    if (!viewport) {
      this.style.setProperty('--mk-scroll-progress', '0');
      this.setAttribute('data-scrollable', 'false');
      return;
    }

    const isHorizontal = this.orientation === 'horizontal';
    const maxScroll = isHorizontal
      ? Math.max(0, viewport.scrollWidth - viewport.clientWidth)
      : Math.max(0, viewport.scrollHeight - viewport.clientHeight);
    const currentOffset = isHorizontal ? Math.abs(viewport.scrollLeft) : Math.max(0, viewport.scrollTop);
    const progress =
      maxScroll > 0 ? Math.min(1, Math.max(0, currentOffset / maxScroll)) : 0;
    const formatted = Number(progress.toFixed(4)).toString();

    this.style.setProperty('--mk-scroll-progress', formatted);
    this.setAttribute('data-scrollable', String(maxScroll > 0));
  }
}

export function registerMonokScrollArea(): boolean {
  return defineCustomElementOnce(MONOK_SCROLL_AREA_TAG, MonokScrollAreaElement);
}
