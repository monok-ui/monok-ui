import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_SCROLL_SPY_TAG = 'mk-wc-scroll-spy';

export interface MonokScrollSpySection {
  id: string;
  top: number;
}

export interface MonokScrollSpyActiveChangeDetail {
  activeId: string | null;
}

function parseFiniteNumber(raw: string | number | null, fallback: number): number {
  if (raw === null || raw === '') return fallback;
  const parsed = typeof raw === 'number' ? raw : Number(raw);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function parseNonNegativeNumber(raw: string | number | null, fallback: number): number {
  const num = parseFiniteNumber(raw, fallback);
  return num < 0 ? fallback : num;
}

function extractSectionId(link: Element): string | null {
  const href = link.getAttribute('href');
  if (href && href.startsWith('#') && href.length > 1) {
    return href.slice(1).trim() || null;
  }
  const explicit = link.getAttribute('data-section-id');
  if (explicit && explicit.trim().length > 0) {
    return explicit.trim();
  }
  return null;
}

/**
 * Tier-2 Light DOM Web Component enhancer for `<mk-wc-scroll-spy>`.
 * Non-destructive enhancer for `<nav>` and `[data-part="link"]` elements with
 * `href="#section-id"`. Attributes: `offset-px` (default `80`), `scroll-top`,
 * `viewport-height`, `scroll-height`. Sets `aria-current="location"` on the
 * active link, performs bottom-snap activation for short trailing sections,
 * emits `mk-active-change` `{ activeId }`, and guards disconnected
 * `attributeChangedCallback`.
 */
export class MonokScrollSpyElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['offset-px', 'scroll-top', 'viewport-height', 'scroll-height'];
  }

  private attached = false;
  private activeSectionId: string | null = null;
  private explicitSections: MonokScrollSpySection[] | null = null;

  get offsetPx(): number {
    return parseNonNegativeNumber(this.getAttribute('offset-px'), 80);
  }

  set offsetPx(next: number) {
    this.setAttribute('offset-px', String(parseNonNegativeNumber(next, 80)));
  }

  get scrollTop(): number {
    return parseNonNegativeNumber(this.getAttribute('scroll-top'), 0);
  }

  set scrollTop(next: number) {
    this.setAttribute('scroll-top', String(parseNonNegativeNumber(next, 0)));
  }

  get viewportHeight(): number {
    return parseNonNegativeNumber(this.getAttribute('viewport-height'), 0);
  }

  set viewportHeight(next: number) {
    this.setAttribute('viewport-height', String(parseNonNegativeNumber(next, 0)));
  }

  get scrollHeight(): number {
    return parseNonNegativeNumber(this.getAttribute('scroll-height'), 0);
  }

  set scrollHeight(next: number) {
    this.setAttribute('scroll-height', String(parseNonNegativeNumber(next, 0)));
  }

  get activeId(): string | null {
    return this.activeSectionId;
  }

  connectedCallback(): void {
    this.attached = true;
    this.syncState(false);
  }

  disconnectedCallback(): void {
    this.attached = false;
  }

  attributeChangedCallback(_name: string, oldValue: string | null, newValue: string | null): void {
    if (oldValue === newValue) return;
    if (!this.isConnected) return;
    this.syncState(true);
  }

  setSections(sections: readonly MonokScrollSpySection[]): void {
    this.explicitSections = sections
      .filter((s) => typeof s.id === 'string' && s.id.trim().length > 0 && Number.isFinite(s.top))
      .map((s) => ({ id: s.id.trim(), top: s.top }));
    if (this.isConnected) {
      this.syncState(true);
    }
  }

  refresh(): void {
    if (!this.isConnected) return;
    this.syncState(true);
  }

  computeActiveId(): string | null {
    const sections = this.resolveSections();
    if (sections.length === 0) return null;

    const ordered = [...sections].sort((a, b) => a.top - b.top);
    const scrollTop = this.scrollTop;
    const offsetPx = this.offsetPx;
    const viewportHeight = this.viewportHeight;
    const scrollHeight = this.scrollHeight;

    // Bottom-snap activation for short trailing sections
    if (viewportHeight > 0 && scrollHeight > 0 && scrollTop + viewportHeight >= scrollHeight - 1) {
      return ordered[ordered.length - 1]!.id;
    }

    const threshold = scrollTop + offsetPx;
    let active = ordered[0]!.id;
    for (const sec of ordered) {
      if (sec.top <= threshold) {
        active = sec.id;
      } else {
        break;
      }
    }
    return active;
  }

  private getLinks(): HTMLElement[] {
    const explicit = Array.from(this.querySelectorAll<HTMLElement>('[data-part="link"]')).filter(
      (el) => el.closest(MONOK_SCROLL_SPY_TAG) === this
    );
    if (explicit.length > 0) return explicit;
    return Array.from(this.querySelectorAll<HTMLElement>('nav a[href^="#"], a[href^="#"]')).filter(
      (el) => el.closest(MONOK_SCROLL_SPY_TAG) === this
    );
  }

  private resolveSections(): MonokScrollSpySection[] {
    if (this.explicitSections !== null) {
      return this.explicitSections;
    }
    const links = this.getLinks();
    const root = this.getRootNode();
    const seen = new Set<string>();
    const resolved: MonokScrollSpySection[] = [];

    for (const link of links) {
      const id = extractSectionId(link);
      if (!id || seen.has(id)) continue;
      seen.add(id);

      let target: HTMLElement | null = null;
      if (typeof (root as Document | ShadowRoot).getElementById === 'function') {
        target = (root as Document | ShadowRoot).getElementById(id);
      } else if (typeof document !== 'undefined') {
        target = document.getElementById(id);
      }

      if (target) {
        const attrTop = target.getAttribute('data-offset-top');
        if (attrTop !== null && Number.isFinite(Number(attrTop))) {
          resolved.push({ id, top: Number(attrTop) });
        } else {
          resolved.push({ id, top: Number.isFinite(target.offsetTop) ? target.offsetTop : 0 });
        }
      }
    }

    return resolved;
  }

  private syncState(emitEvent: boolean): void {
    if (!this.attached && !this.isConnected) return;

    const nextActiveId = this.computeActiveId();
    const changed = nextActiveId !== this.activeSectionId;
    this.activeSectionId = nextActiveId;

    this.setAttribute('data-scope', 'scroll-spy');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }
    if (nextActiveId !== null) {
      this.setAttribute('data-active-id', nextActiveId);
    } else {
      this.removeAttribute('data-active-id');
    }
    this.setAttribute('data-offset-px', String(this.offsetPx));

    const links = this.getLinks();
    for (const link of links) {
      const id = extractSectionId(link);
      const isActive = nextActiveId !== null && id === nextActiveId;
      link.setAttribute('data-scope', 'scroll-spy');
      link.setAttribute('data-active', String(isActive));
      link.setAttribute('data-state', isActive ? 'active' : 'inactive');
      if (isActive) {
        link.setAttribute('aria-current', 'location');
      } else if (link.getAttribute('aria-current') === 'location') {
        link.removeAttribute('aria-current');
      }
    }

    if (emitEvent && changed) {
      this.dispatchEvent(
        new CustomEvent<MonokScrollSpyActiveChangeDetail>('mk-active-change', {
          bubbles: true,
          composed: true,
          detail: { activeId: nextActiveId },
        })
      );
    }
  }
}

export function registerMonokScrollSpy(): boolean {
  return defineCustomElementOnce(MONOK_SCROLL_SPY_TAG, MonokScrollSpyElement);
}
