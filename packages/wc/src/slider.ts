import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_SLIDER_TAG = 'mk-wc-slider';

export type MonokSliderOrientation = 'horizontal' | 'vertical';

export interface MonokSliderChangeDetail {
  value: number;
}

function parseFiniteNumber(raw: string | null, fallback: number): number {
  if (raw === null || raw.trim() === '') return fallback;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function countDecimals(step: number): number {
  const s = String(step);
  const idx = s.indexOf('.');
  return idx >= 0 ? s.length - idx - 1 : 0;
}

function clampAndSnap(value: number, min: number, max: number, step: number): number {
  const safeMin = Math.min(min, max);
  const safeMax = Math.max(min, max);
  const clamped = Math.max(safeMin, Math.min(safeMax, value));
  if (!Number.isFinite(step) || step <= 0) return clamped;
  const snapped = Math.round((clamped - safeMin) / step) * step + safeMin;
  const precision = Math.max(countDecimals(step), countDecimals(safeMin));
  const rounded = Number(snapped.toFixed(precision));
  return Math.max(safeMin, Math.min(safeMax, rounded));
}

/**
 * Tier-2 Light DOM Web Component enhancer for `<mk-wc-slider>`.
 * Strictly non-destructive: enhances optional `[data-part="track"]`,
 * `[data-part="range"]`, and `[data-part="thumb"]` nodes (or acts directly
 * on the host when no thumb child is present). Supports ArrowLeft/Right/Up/Down,
 * Home, End, PageUp, and PageDown with full `role="slider"` ARIA wiring.
 */
export class MonokSliderElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['value', 'default-value', 'min', 'max', 'step', 'disabled', 'orientation', 'label'];
  }

  private internalValue = 0;
  private controlled = false;
  private attached = false;

  private readonly handleKeyDown = (event: KeyboardEvent) => {
    if (this.disabled || event.isComposing) return;
    const min = this.min;
    const max = this.max;
    const step = this.step;
    const pageStep = step * 10;
    const current = this.value;

    let next: number | null = null;
    if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
      next = current + step;
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
      next = current - step;
    } else if (event.key === 'PageUp') {
      next = current + pageStep;
    } else if (event.key === 'PageDown') {
      next = current - pageStep;
    } else if (event.key === 'Home') {
      next = min;
    } else if (event.key === 'End') {
      next = max;
    } else {
      return;
    }

    event.preventDefault();
    this.commitValue(next);
  };

  get min(): number {
    return parseFiniteNumber(this.getAttribute('min'), 0);
  }

  set min(val: number) {
    this.setAttribute('min', String(val));
  }

  get max(): number {
    return parseFiniteNumber(this.getAttribute('max'), 100);
  }

  set max(val: number) {
    this.setAttribute('max', String(val));
  }

  get step(): number {
    const raw = parseFiniteNumber(this.getAttribute('step'), 1);
    return raw > 0 ? raw : 1;
  }

  set step(val: number) {
    this.setAttribute('step', String(val));
  }

  get orientation(): MonokSliderOrientation {
    return this.getAttribute('orientation') === 'vertical' ? 'vertical' : 'horizontal';
  }

  set orientation(val: MonokSliderOrientation) {
    this.setAttribute('orientation', val);
  }

  get disabled(): boolean {
    return this.hasAttribute('disabled') && this.getAttribute('disabled') !== 'false';
  }

  set disabled(val: boolean) {
    if (val) {
      this.setAttribute('disabled', '');
    } else {
      this.removeAttribute('disabled');
    }
    this.syncState();
  }

  get value(): number {
    const raw = this.controlled
      ? parseFiniteNumber(this.getAttribute('value'), this.min)
      : this.internalValue;
    return clampAndSnap(raw, this.min, this.max, this.step);
  }

  set value(val: number) {
    this.controlled = true;
    const snapped = clampAndSnap(val, this.min, this.max, this.step);
    this.setAttribute('value', String(snapped));
    this.syncState();
  }

  connectedCallback(): void {
    if (this.hasAttribute('value')) {
      this.controlled = true;
      this.internalValue = clampAndSnap(
        parseFiniteNumber(this.getAttribute('value'), this.min),
        this.min,
        this.max,
        this.step
      );
    } else if (this.hasAttribute('default-value')) {
      this.internalValue = clampAndSnap(
        parseFiniteNumber(this.getAttribute('default-value'), this.min),
        this.min,
        this.max,
        this.step
      );
    } else {
      this.internalValue = this.min;
    }

    if (!this.attached) {
      this.addEventListener('keydown', this.handleKeyDown);
      this.attached = true;
    }
    this.syncState();
  }

  disconnectedCallback(): void {
    if (this.attached) {
      this.removeEventListener('keydown', this.handleKeyDown);
      this.attached = false;
    }
  }

  attributeChangedCallback(name: string, _oldValue: string | null, newValue: string | null): void {
    if (name === 'value' && newValue !== null) {
      this.controlled = true;
      this.internalValue = clampAndSnap(
        parseFiniteNumber(newValue, this.min),
        this.min,
        this.max,
        this.step
      );
    }
    if (this.isConnected) {
      this.syncState();
    }
  }

  private commitValue(rawNext: number): void {
    const snapped = clampAndSnap(rawNext, this.min, this.max, this.step);
    if (snapped === this.value) return;

    if (!this.controlled) {
      this.internalValue = snapped;
    }
    this.syncState();
    this.dispatchEvent(
      new CustomEvent<MonokSliderChangeDetail>('mk-change', {
        bubbles: true,
        composed: true,
        detail: { value: snapped },
      })
    );
  }

  private getPart(part: string): HTMLElement | null {
    const el = this.querySelector<HTMLElement>(`[data-part="${part}"]`);
    return el && el.closest(MONOK_SLIDER_TAG) === this ? el : null;
  }

  private syncState(): void {
    const min = Math.min(this.min, this.max);
    const max = Math.max(this.min, this.max);
    const value = this.value;
    const disabled = this.disabled;
    const orientation = this.orientation;
    const pct = max === min ? 0 : ((value - min) / (max - min)) * 100;

    this.setAttribute('data-scope', 'slider');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }
    this.setAttribute('data-disabled', String(disabled));
    this.setAttribute('data-orientation', orientation);

    const track = this.getPart('track');
    const range = this.getPart('range');
    const thumb = this.getPart('thumb');
    const sliderNode = thumb ?? this;

    if (track) {
      track.setAttribute('data-scope', 'slider');
    }
    if (range) {
      range.setAttribute('data-scope', 'slider');
      if (orientation === 'vertical') {
        range.style.height = `${pct}%`;
      } else {
        range.style.width = `${pct}%`;
      }
    }
    if (thumb) {
      thumb.setAttribute('data-scope', 'slider');
      if (orientation === 'vertical') {
        thumb.style.bottom = `${pct}%`;
      } else {
        thumb.style.left = `${pct}%`;
      }
    }

    sliderNode.setAttribute('role', 'slider');
    sliderNode.setAttribute('aria-valuemin', String(min));
    sliderNode.setAttribute('aria-valuemax', String(max));
    sliderNode.setAttribute('aria-valuenow', String(value));
    sliderNode.setAttribute('aria-orientation', orientation);
    sliderNode.setAttribute('tabindex', disabled ? '-1' : '0');

    const label = this.getAttribute('label');
    if (label && !sliderNode.hasAttribute('aria-label')) {
      sliderNode.setAttribute('aria-label', label);
    }

    if (disabled) {
      sliderNode.setAttribute('aria-disabled', 'true');
    } else {
      sliderNode.removeAttribute('aria-disabled');
    }
  }
}

export function registerMonokSlider(): boolean {
  return defineCustomElementOnce(MONOK_SLIDER_TAG, MonokSliderElement);
}
