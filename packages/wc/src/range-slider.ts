import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_RANGE_SLIDER_TAG = 'mk-wc-range-slider';

export type MonokRangeThumb = 'start' | 'end';

export interface MonokRangeSliderChangeDetail {
  start: number;
  end: number;
  activeThumb: MonokRangeThumb;
}

function parseFinite(raw: string | null, fallback: number): number {
  if (raw === null || raw.trim() === '') return fallback;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function countDecimals(num: number): number {
  const s = String(num);
  const idx = s.indexOf('.');
  return idx >= 0 ? s.length - idx - 1 : 0;
}

function snapValue(raw: number, min: number, max: number, step: number): number {
  const safe = Number.isFinite(raw) ? raw : min;
  const clamped = Math.max(min, Math.min(max, safe));
  const stepped = Math.round((clamped - min) / step) * step + min;
  const precision = Math.max(countDecimals(step), countDecimals(min), 6);
  const rounded = Number(stepped.toFixed(precision));
  return Math.max(min, Math.min(max, rounded));
}

function clampPair(
  rawStart: number,
  rawEnd: number,
  min: number,
  max: number,
  step: number,
  minDistance: number,
  priority: MonokRangeThumb
): [number, number] {
  const safeMin = Math.min(min, max);
  const safeMax = Math.max(min, max);
  const safeStep = Number.isFinite(step) && step > 0 ? step : 1;
  const safeGap = Math.min(safeMax - safeMin, Math.max(0, Number.isFinite(minDistance) ? minDistance : 0));

  let s = snapValue(rawStart, safeMin, safeMax, safeStep);
  let e = snapValue(rawEnd, safeMin, safeMax, safeStep);

  if (priority === 'start') {
    s = Math.min(s, e - safeGap);
    s = snapValue(s, safeMin, safeMax, safeStep);
    if (s > e - safeGap) {
      s = Math.max(safeMin, Number((e - safeGap).toFixed(6)));
    }
  } else {
    e = Math.max(e, s + safeGap);
    e = snapValue(e, safeMin, safeMax, safeStep);
    if (e < s + safeGap) {
      e = Math.min(safeMax, Number((s + safeGap).toFixed(6)));
    }
  }

  return [s, e];
}

/**
 * Tier-2 Light DOM Web Component enhancer for `<mk-wc-range-slider>`.
 * Strictly non-destructive enhancer for two independent `role="slider"` thumbs
 * (`[data-thumb="start"]` and `[data-thumb="end"]`) with `min`/`max`/`step`/`min-distance`,
 * non-crossing clamp, RTL-mirrored `ArrowLeft`/`ArrowRight`, `PageUp`/`PageDown`, `Home`/`End`,
 * logical `insetInlineStart` sync, `mk-change` CustomEvents, and disconnected
 * `attributeChangedCallback` guard.
 */
export class MonokRangeSliderElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['min', 'max', 'step', 'min-distance', 'start', 'end', 'disabled', 'label'];
  }

  private attached = false;
  private initialized = false;
  private reflecting = false;
  private currentStart = 0;
  private currentEnd = 100;
  private lastThumb: MonokRangeThumb = 'start';

  get min(): number {
    const rawMin = parseFinite(this.getAttribute('min'), 0);
    const rawMax = parseFinite(this.getAttribute('max'), 100);
    return Math.min(rawMin, rawMax);
  }

  set min(val: number) {
    if (Number.isFinite(val)) {
      this.setAttribute('min', String(val));
    }
  }

  get max(): number {
    const rawMin = parseFinite(this.getAttribute('min'), 0);
    const rawMax = parseFinite(this.getAttribute('max'), 100);
    return Math.max(rawMin, rawMax);
  }

  set max(val: number) {
    if (Number.isFinite(val)) {
      this.setAttribute('max', String(val));
    }
  }

  get step(): number {
    const raw = parseFinite(this.getAttribute('step'), 1);
    return raw > 0 ? raw : 1;
  }

  set step(val: number) {
    if (Number.isFinite(val) && val > 0) {
      this.setAttribute('step', String(val));
    }
  }

  get minDistance(): number {
    const raw = parseFinite(this.getAttribute('min-distance'), 0);
    return Math.min(this.max - this.min, Math.max(0, raw));
  }

  set minDistance(val: number) {
    if (Number.isFinite(val) && val >= 0) {
      this.setAttribute('min-distance', String(val));
    }
  }

  get disabled(): boolean {
    return this.hasAttribute('disabled') && this.getAttribute('disabled') !== 'false';
  }

  set disabled(next: boolean) {
    if (next) {
      this.setAttribute('disabled', '');
    } else {
      this.removeAttribute('disabled');
    }
  }

  get start(): number {
    return this.currentStart;
  }

  set start(val: number) {
    if (!Number.isFinite(val)) return;
    this.applyThumb('start', val, false);
  }

  get end(): number {
    return this.currentEnd;
  }

  set end(val: number) {
    if (!Number.isFinite(val)) return;
    this.applyThumb('end', val, false);
  }

  connectedCallback(): void {
    if (!this.attached) {
      this.addEventListener('keydown', this.handleKeyDown);
      this.addEventListener('focusin', this.handleFocusIn);
      this.attached = true;
    }

    if (!this.initialized) {
      const min = this.min;
      const max = this.max;
      const rawStart = parseFinite(this.getAttribute('start'), min);
      const rawEnd = parseFinite(this.getAttribute('end'), max);
      const [s, e] = clampPair(rawStart, rawEnd, min, max, this.step, this.minDistance, 'start');
      this.currentStart = s;
      this.currentEnd = e;
      this.initialized = true;
    }

    this.syncState();
  }

  disconnectedCallback(): void {
    if (this.attached) {
      this.removeEventListener('keydown', this.handleKeyDown);
      this.removeEventListener('focusin', this.handleFocusIn);
      this.attached = false;
    }
  }

  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null): void {
    if (oldValue === newValue) return;
    if (!this.isConnected) return;
    if (this.reflecting) return;

    const min = this.min;
    const max = this.max;
    const step = this.step;
    const gap = this.minDistance;

    if (name === 'start') {
      const rawStart = parseFinite(newValue, this.currentStart);
      const [s, e] = clampPair(rawStart, this.currentEnd, min, max, step, gap, 'start');
      this.currentStart = s;
      this.currentEnd = e;
    } else if (name === 'end') {
      const rawEnd = parseFinite(newValue, this.currentEnd);
      const [s, e] = clampPair(this.currentStart, rawEnd, min, max, step, gap, 'end');
      this.currentStart = s;
      this.currentEnd = e;
    } else if (name === 'min' || name === 'max' || name === 'step' || name === 'min-distance') {
      const [s, e] = clampPair(this.currentStart, this.currentEnd, min, max, step, gap, this.lastThumb);
      this.currentStart = s;
      this.currentEnd = e;
    }

    this.syncState();
  }

  /** Re-sync logical insetInlineStart positions, RTL direction, and ARIA values. */
  refresh(): void {
    if (!this.isConnected) return;
    this.syncState();
  }

  /** Programmatically set a single thumb value with non-crossing clamping. */
  setThumb(thumb: MonokRangeThumb, value: number): boolean {
    if (this.disabled || !Number.isFinite(value)) return false;
    return this.applyThumb(thumb, value, true);
  }

  private reflectAttr(name: string, value: string): void {
    this.reflecting = true;
    try {
      if (this.getAttribute(name) !== value) {
        this.setAttribute(name, value);
      }
    } finally {
      this.reflecting = false;
    }
  }

  private isRtl(): boolean {
    const dirHost = this.closest<HTMLElement>('[dir]');
    const dir =
      dirHost?.getAttribute('dir') ??
      (typeof document !== 'undefined' ? document.documentElement?.getAttribute('dir') : null);
    return dir?.toLowerCase() === 'rtl';
  }

  private getThumb(which: MonokRangeThumb): HTMLElement | null {
    const el = this.querySelector<HTMLElement>(`[data-thumb="${which}"]`);
    return el && el.closest(MONOK_RANGE_SLIDER_TAG) === this ? el : null;
  }

  private getPart(part: string): HTMLElement | null {
    const el = this.querySelector<HTMLElement>(`[data-part="${part}"]`);
    return el && el.closest(MONOK_RANGE_SLIDER_TAG) === this ? el : null;
  }

  private resolveThumbFromTarget(target: EventTarget | null): MonokRangeThumb | null {
    if (!(target instanceof Element)) return null;
    const thumb = target.closest<HTMLElement>('[data-thumb="start"], [data-thumb="end"]');
    if (!thumb || thumb.closest(MONOK_RANGE_SLIDER_TAG) !== this) return null;
    return thumb.getAttribute('data-thumb') === 'end' ? 'end' : 'start';
  }

  private applyThumb(thumb: MonokRangeThumb, rawValue: number, emitEvent: boolean): boolean {
    const min = this.min;
    const max = this.max;
    const step = this.step;
    const gap = this.minDistance;

    const [ns, ne] =
      thumb === 'start'
        ? clampPair(rawValue, this.currentEnd, min, max, step, gap, 'start')
        : clampPair(this.currentStart, rawValue, min, max, step, gap, 'end');

    const changed = ns !== this.currentStart || ne !== this.currentEnd;
    this.currentStart = ns;
    this.currentEnd = ne;
    this.lastThumb = thumb;
    this.reflectAttr('start', String(ns));
    this.reflectAttr('end', String(ne));

    if (this.isConnected) {
      this.syncState();
    }

    if (emitEvent && changed) {
      this.dispatchEvent(
        new CustomEvent<MonokRangeSliderChangeDetail>('mk-change', {
          bubbles: true,
          composed: true,
          detail: { start: ns, end: ne, activeThumb: thumb },
        })
      );
    }
    return changed;
  }

  private readonly handleFocusIn = (event: Event): void => {
    const thumb = this.resolveThumbFromTarget(event.target);
    if (thumb) {
      this.lastThumb = thumb;
    }
  };

  private readonly handleKeyDown = (event: KeyboardEvent): void => {
    if (this.disabled || event.isComposing || event.keyCode === 229) return;
    const thumb = this.resolveThumbFromTarget(event.target);
    if (!thumb) return;

    const min = this.min;
    const max = this.max;
    const step = this.step;
    const gap = this.minDistance;
    const pageStep = step * 10;
    const rtlMul = this.isRtl() ? -1 : 1;
    const current = thumb === 'start' ? this.currentStart : this.currentEnd;

    let next: number | null = null;
    if (event.key === 'ArrowRight') {
      next = current + step * rtlMul;
    } else if (event.key === 'ArrowLeft') {
      next = current - step * rtlMul;
    } else if (event.key === 'ArrowUp') {
      next = current + step;
    } else if (event.key === 'ArrowDown') {
      next = current - step;
    } else if (event.key === 'PageUp') {
      next = current + pageStep;
    } else if (event.key === 'PageDown') {
      next = current - pageStep;
    } else if (event.key === 'Home') {
      next = thumb === 'start' ? min : this.currentStart + gap;
    } else if (event.key === 'End') {
      next = thumb === 'start' ? this.currentEnd - gap : max;
    } else {
      return;
    }

    event.preventDefault();
    this.applyThumb(thumb, next, true);
  };

  private syncState(): void {
    const min = this.min;
    const max = this.max;
    const gap = this.minDistance;
    const span = max - min;
    const disabled = this.disabled;
    const dir = this.isRtl() ? 'rtl' : 'ltr';
    const startPct = span > 0 ? ((this.currentStart - min) / span) * 100 : 0;
    const endPct = span > 0 ? ((this.currentEnd - min) / span) * 100 : 100;

    this.setAttribute('data-scope', 'range-slider');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }
    if (!this.hasAttribute('role')) {
      this.setAttribute('role', 'group');
    }

    const customLabel = this.getAttribute('label')?.trim();
    if (customLabel) {
      this.setAttribute('aria-label', customLabel);
    } else if (!this.hasAttribute('aria-label') && !this.hasAttribute('aria-labelledby')) {
      this.setAttribute('aria-label', 'Range slider');
    }

    this.setAttribute('data-dir', dir);
    this.setAttribute('data-disabled', String(disabled));
    this.setAttribute('data-start', String(this.currentStart));
    this.setAttribute('data-end', String(this.currentEnd));

    const track = this.getPart('track');
    if (track) {
      track.setAttribute('data-scope', 'range-slider');
    }

    const range = this.getPart('range');
    if (range) {
      range.setAttribute('data-scope', 'range-slider');
      range.style.insetInlineStart = `${startPct}%`;
      range.style.inlineSize = `${Math.max(0, endPct - startPct)}%`;
    }

    const startThumb = this.getThumb('start');
    if (startThumb) {
      startThumb.setAttribute('data-scope', 'range-slider');
      if (!startThumb.hasAttribute('data-part')) {
        startThumb.setAttribute('data-part', 'thumb');
      }
      startThumb.setAttribute('role', 'slider');
      startThumb.setAttribute('aria-orientation', 'horizontal');
      startThumb.setAttribute('aria-valuemin', String(min));
      startThumb.setAttribute('aria-valuemax', String(Number((this.currentEnd - gap).toFixed(6))));
      startThumb.setAttribute('aria-valuenow', String(this.currentStart));
      startThumb.setAttribute('tabindex', disabled ? '-1' : '0');
      startThumb.style.insetInlineStart = `${startPct}%`;
      if (!startThumb.hasAttribute('aria-label') && !startThumb.hasAttribute('aria-labelledby')) {
        startThumb.setAttribute(
          'aria-label',
          customLabel ? `${customLabel} minimum` : 'Minimum value'
        );
      }
      if (disabled) {
        startThumb.setAttribute('aria-disabled', 'true');
      } else {
        startThumb.removeAttribute('aria-disabled');
      }
    }

    const endThumb = this.getThumb('end');
    if (endThumb) {
      endThumb.setAttribute('data-scope', 'range-slider');
      if (!endThumb.hasAttribute('data-part')) {
        endThumb.setAttribute('data-part', 'thumb');
      }
      endThumb.setAttribute('role', 'slider');
      endThumb.setAttribute('aria-orientation', 'horizontal');
      endThumb.setAttribute('aria-valuemin', String(Number((this.currentStart + gap).toFixed(6))));
      endThumb.setAttribute('aria-valuemax', String(max));
      endThumb.setAttribute('aria-valuenow', String(this.currentEnd));
      endThumb.setAttribute('tabindex', disabled ? '-1' : '0');
      endThumb.style.insetInlineStart = `${endPct}%`;
      if (!endThumb.hasAttribute('aria-label') && !endThumb.hasAttribute('aria-labelledby')) {
        endThumb.setAttribute(
          'aria-label',
          customLabel ? `${customLabel} maximum` : 'Maximum value'
        );
      }
      if (disabled) {
        endThumb.setAttribute('aria-disabled', 'true');
      } else {
        endThumb.removeAttribute('aria-disabled');
      }
    }
  }
}

export function registerMonokRangeSlider(): boolean {
  return defineCustomElementOnce(MONOK_RANGE_SLIDER_TAG, MonokRangeSliderElement);
}
