import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_CAROUSEL_TAG = 'mk-wc-carousel';

export interface MonokCarouselChangeDetail {
  index: number;
  previousIndex: number;
  count: number;
}

function parseBoolAttr(el: Element, name: string): boolean {
  if (!el.hasAttribute(name)) return false;
  const raw = el.getAttribute(name);
  return raw !== 'false';
}

function parseIndexAttr(raw: string | null): number {
  if (raw === null || raw.trim() === '') return 0;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? Math.trunc(parsed) : 0;
}

function normalizeSlideIndex(rawIndex: number, count: number, loop: boolean): number {
  if (count <= 0) return 0;
  if (!Number.isFinite(rawIndex)) return 0;
  const idx = Math.trunc(rawIndex);
  if (loop) {
    return ((idx % count) + count) % count;
  }
  return Math.max(0, Math.min(count - 1, idx));
}

function isRtlContext(el: HTMLElement): boolean {
  const dirHost = el.closest('[dir]');
  const attrDir = dirHost?.getAttribute('dir')?.trim().toLowerCase();
  if (attrDir === 'rtl') return true;
  if (attrDir === 'ltr') return false;
  if (typeof getComputedStyle === 'function') {
    try {
      return getComputedStyle(el).direction === 'rtl';
    } catch {
      return false;
    }
  }
  return false;
}

/**
 * Tier-2 Light DOM Web Component enhancer for `<mk-wc-carousel>`.
 * Strictly non-destructive: toggles `hidden` and ARIA attributes on existing
 * `[data-part="slide"]`, `[data-part="dot"]`, `[data-part="prev"]`, and
 * `[data-part="next"]` nodes without removing or reordering DOM children.
 */
export class MonokCarouselElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['index', 'loop', 'label'];
  }

  private currentIndex = 0;
  private attached = false;

  get index(): number {
    if (this.hasAttribute('index')) {
      const slides = this.getSlides();
      return normalizeSlideIndex(parseIndexAttr(this.getAttribute('index')), slides.length, this.loop);
    }
    return this.currentIndex;
  }

  set index(next: number) {
    if (!Number.isFinite(next)) return;
    const target = Math.trunc(next);
    if (!this.isConnected) {
      this.setAttribute('index', String(target));
      return;
    }
    this.goTo(target);
  }

  get loop(): boolean {
    return parseBoolAttr(this, 'loop');
  }

  set loop(next: boolean) {
    if (next) {
      this.setAttribute('loop', '');
    } else {
      this.removeAttribute('loop');
    }
  }

  get count(): number {
    return this.getSlides().length;
  }

  connectedCallback(): void {
    const slides = this.getSlides();
    const seed = this.hasAttribute('index')
      ? parseIndexAttr(this.getAttribute('index'))
      : this.currentIndex;
    this.currentIndex = normalizeSlideIndex(seed, slides.length, this.loop);

    if (!this.attached) {
      this.addEventListener('click', this.handleClick);
      this.addEventListener('keydown', this.handleKeyDown);
      this.attached = true;
    }
    this.syncState();
  }

  disconnectedCallback(): void {
    if (this.attached) {
      this.removeEventListener('click', this.handleClick);
      this.removeEventListener('keydown', this.handleKeyDown);
      this.attached = false;
    }
  }

  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null): void {
    if (oldValue === newValue) return;
    if (!this.isConnected) return;

    if (name === 'index') {
      const slides = this.getSlides();
      this.currentIndex = normalizeSlideIndex(parseIndexAttr(newValue), slides.length, this.loop);
    } else if (name === 'loop') {
      const slides = this.getSlides();
      this.currentIndex = normalizeSlideIndex(this.currentIndex, slides.length, this.loop);
    }
    this.syncState();
  }

  /** Re-sync visibility, dot active states, and prev/next bounds after child updates. */
  refresh(): void {
    if (!this.isConnected) return;
    const slides = this.getSlides();
    this.currentIndex = normalizeSlideIndex(this.currentIndex, slides.length, this.loop);
    this.syncState();
  }

  goTo(targetIndex: number): boolean {
    const slides = this.getSlides();
    if (slides.length === 0 || !Number.isFinite(targetIndex)) return false;
    const previousIndex = normalizeSlideIndex(this.currentIndex, slides.length, this.loop);
    const nextIndex = normalizeSlideIndex(targetIndex, slides.length, this.loop);
    if (nextIndex === previousIndex) return false;

    this.currentIndex = nextIndex;
    this.setAttribute('index', String(nextIndex));
    if (this.isConnected) {
      this.syncState();
    }
    this.dispatchEvent(
      new CustomEvent<MonokCarouselChangeDetail>('change', {
        bubbles: true,
        composed: true,
        detail: {
          index: nextIndex,
          previousIndex,
          count: slides.length,
        },
      })
    );
    return true;
  }

  next(): boolean {
    const slides = this.getSlides();
    if (slides.length <= 1) return false;
    return this.goTo(this.currentIndex + 1);
  }

  prev(): boolean {
    const slides = this.getSlides();
    if (slides.length <= 1) return false;
    return this.goTo(this.currentIndex - 1);
  }

  private getSlides(): HTMLElement[] {
    return Array.from(this.querySelectorAll<HTMLElement>('[data-part="slide"]')).filter(
      (el) => el.closest(MONOK_CAROUSEL_TAG) === this
    );
  }

  private getDots(): HTMLElement[] {
    return Array.from(this.querySelectorAll<HTMLElement>('[data-part="dot"]')).filter(
      (el) => el.closest(MONOK_CAROUSEL_TAG) === this
    );
  }

  private getControls(part: 'prev' | 'next'): HTMLElement[] {
    return Array.from(this.querySelectorAll<HTMLElement>(`[data-part="${part}"]`)).filter(
      (el) => el.closest(MONOK_CAROUSEL_TAG) === this
    );
  }

  private isControlDisabled(el: HTMLElement): boolean {
    return el.hasAttribute('disabled') || el.getAttribute('aria-disabled') === 'true';
  }

  private readonly handleClick = (event: Event): void => {
    const target = event.target;
    if (!(target instanceof Element)) return;

    const prevBtn = target.closest<HTMLElement>('[data-part="prev"]');
    if (prevBtn && prevBtn.closest(MONOK_CAROUSEL_TAG) === this) {
      if (!this.isControlDisabled(prevBtn)) {
        this.prev();
      }
      return;
    }

    const nextBtn = target.closest<HTMLElement>('[data-part="next"]');
    if (nextBtn && nextBtn.closest(MONOK_CAROUSEL_TAG) === this) {
      if (!this.isControlDisabled(nextBtn)) {
        this.next();
      }
      return;
    }

    const dot = target.closest<HTMLElement>('[data-part="dot"]');
    if (dot && dot.closest(MONOK_CAROUSEL_TAG) === this) {
      const explicitIndex = dot.getAttribute('data-index');
      if (explicitIndex !== null && explicitIndex.trim() !== '') {
        this.goTo(parseIndexAttr(explicitIndex));
      } else {
        const dotIdx = this.getDots().indexOf(dot);
        if (dotIdx >= 0) {
          this.goTo(dotIdx);
        }
      }
    }
  };

  private readonly handleKeyDown = (event: KeyboardEvent): void => {
    if (event.isComposing) return;
    if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) {
      return;
    }

    const rtl = isRtlContext(this);
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      if (rtl) this.prev();
      else this.next();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      if (rtl) this.next();
      else this.prev();
    } else if (event.key === 'Home') {
      event.preventDefault();
      this.goTo(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      const total = this.getSlides().length;
      if (total > 0) this.goTo(total - 1);
    }
  };

  private syncState(): void {
    const slides = this.getSlides();
    const dots = this.getDots();
    const count = slides.length;
    const loop = this.loop;
    const activeIndex = normalizeSlideIndex(this.currentIndex, count, loop);
    this.currentIndex = activeIndex;
    const rtl = isRtlContext(this);

    this.setAttribute('data-scope', 'carousel');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }
    if (!this.hasAttribute('role')) {
      this.setAttribute('role', 'region');
    }
    if (!this.hasAttribute('aria-roledescription')) {
      this.setAttribute('aria-roledescription', 'carousel');
    }
    const label = this.getAttribute('label');
    if (label && !this.hasAttribute('aria-label')) {
      this.setAttribute('aria-label', label);
    }

    this.setAttribute('data-index', String(activeIndex));
    this.setAttribute('data-count', String(count));
    this.setAttribute('data-loop', String(loop));
    this.setAttribute('data-dir', rtl ? 'rtl' : 'ltr');

    slides.forEach((slide, idx) => {
      const active = idx === activeIndex;
      slide.hidden = !active;
      slide.setAttribute('data-scope', 'carousel');
      slide.setAttribute('data-index', String(idx));
      slide.setAttribute('data-active', String(active));
      slide.setAttribute('aria-hidden', String(!active));
      if (!slide.hasAttribute('role')) {
        slide.setAttribute('role', 'group');
      }
      if (!slide.hasAttribute('aria-roledescription')) {
        slide.setAttribute('aria-roledescription', 'slide');
      }
      if (!slide.hasAttribute('aria-label')) {
        slide.setAttribute('aria-label', `Slide ${idx + 1} of ${count}`);
      }
    });

    dots.forEach((dot, idx) => {
      const rawIdx = dot.getAttribute('data-index');
      const dotIndex = rawIdx !== null && rawIdx.trim() !== '' ? parseIndexAttr(rawIdx) : idx;
      const active = dotIndex === activeIndex;
      dot.setAttribute('data-scope', 'carousel');
      dot.setAttribute('data-index', String(dotIndex));
      dot.setAttribute('data-active', String(active));
      dot.setAttribute('aria-current', active ? 'true' : 'false');
    });

    const canPrev = count > 1 && (loop || activeIndex > 0);
    const canNext = count > 1 && (loop || activeIndex < count - 1);

    for (const prevBtn of this.getControls('prev')) {
      prevBtn.setAttribute('data-scope', 'carousel');
      prevBtn.setAttribute('aria-disabled', String(!canPrev));
      if (prevBtn instanceof HTMLButtonElement) {
        prevBtn.disabled = !canPrev;
      }
    }

    for (const nextBtn of this.getControls('next')) {
      nextBtn.setAttribute('data-scope', 'carousel');
      nextBtn.setAttribute('aria-disabled', String(!canNext));
      if (nextBtn instanceof HTMLButtonElement) {
        nextBtn.disabled = !canNext;
      }
    }
  }
}

export function registerMonokCarousel(): boolean {
  return defineCustomElementOnce(MONOK_CAROUSEL_TAG, MonokCarouselElement);
}
