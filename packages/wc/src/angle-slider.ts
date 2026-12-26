import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_ANGLE_SLIDER_TAG = 'mk-wc-angle-slider';

export interface MonokAngleSliderChangeDetail {
  value: number;
}

function parseFinite(raw: string | null, fallback: number): number {
  if (raw === null || raw.trim() === '') return fallback;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function normalizeAngle(value: number, min: number, max: number, wrap: boolean): number {
  if (!Number.isFinite(value)) return min;
  const span = max - min;
  if (!Number.isFinite(span) || span <= 0) return min;
  if (wrap) {
    const mod = (((value - min) % span) + span) % span;
    return Number((min + mod).toFixed(6));
  }
  return Number(Math.min(max, Math.max(min, value)).toFixed(6));
}

function snapToStep(value: number, min: number, step: number): number {
  const safeStep = Number.isFinite(step) && step > 0 ? step : 1;
  const snapped = Math.round((value - min) / safeStep) * safeStep + min;
  return Number(snapped.toFixed(6));
}

function pointerAngleFromCenter(dx: number, dy: number): number | null {
  if (!Number.isFinite(dx) || !Number.isFinite(dy)) return null;
  if (dx === 0 && dy === 0) return null;
  const rad = Math.atan2(dx, -dy);
  const deg = (rad * 180) / Math.PI;
  return normalizeAngle(deg, 0, 360, true);
}

/**
 * Tier-2 Light DOM Web Component enhancer for `<mk-wc-angle-slider>`.
 * Strictly non-destructive enhancer for `[data-part="thumb"]` and `[data-part="value"]`
 * (or the host itself when no thumb child is present). Implements 12-o'clock clockwise
 * pointer math (`atan2(dx, -dy)`), wrap/clamp normalization, Arrow/Shift/PageUp/PageDown/
 * Home/End keyboard control, finite guards, `--mk-angle: <val>deg`, `mk-change` CustomEvents,
 * and disconnected `attributeChangedCallback` guard.
 */
export class MonokAngleSliderElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['value', 'min', 'max', 'step', 'large-step', 'wrap', 'disabled', 'readonly', 'label'];
  }

  private attached = false;
  private initialized = false;
  private reflecting = false;
  private dragging = false;
  private currentValue = 0;

  get min(): number {
    const rawMin = parseFinite(this.getAttribute('min'), 0);
    const rawMax = parseFinite(this.getAttribute('max'), 360);
    return rawMax > rawMin ? rawMin : 0;
  }

  set min(val: number) {
    if (Number.isFinite(val)) {
      this.setAttribute('min', String(val));
    }
  }

  get max(): number {
    const rawMin = parseFinite(this.getAttribute('min'), 0);
    const rawMax = parseFinite(this.getAttribute('max'), 360);
    return rawMax > rawMin ? rawMax : 360;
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

  get largeStep(): number {
    const raw = parseFinite(this.getAttribute('large-step'), 45);
    return raw > 0 ? raw : 45;
  }

  set largeStep(val: number) {
    if (Number.isFinite(val) && val > 0) {
      this.setAttribute('large-step', String(val));
    }
  }

  get wrap(): boolean {
    return this.getAttribute('wrap') !== 'false';
  }

  set wrap(next: boolean) {
    if (next) {
      this.setAttribute('wrap', 'true');
    } else {
      this.setAttribute('wrap', 'false');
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

  get readonly(): boolean {
    return this.hasAttribute('readonly') && this.getAttribute('readonly') !== 'false';
  }

  set readonly(next: boolean) {
    if (next) {
      this.setAttribute('readonly', '');
    } else {
      this.removeAttribute('readonly');
    }
  }

  get value(): number {
    return this.currentValue;
  }

  set value(val: number) {
    if (!Number.isFinite(val)) return;
    this.commitValue(val, false);
  }

  connectedCallback(): void {
    if (!this.attached) {
      this.addEventListener('keydown', this.handleKeyDown);
      this.addEventListener('pointerdown', this.handlePointerDown);
      this.addEventListener('pointermove', this.handlePointerMove);
      this.addEventListener('pointerup', this.handlePointerEnd);
      this.addEventListener('pointercancel', this.handlePointerEnd);
      this.attached = true;
    }

    if (!this.initialized) {
      const min = this.min;
      const raw = parseFinite(this.getAttribute('value'), min);
      this.currentValue = normalizeAngle(snapToStep(raw, min, this.step), min, this.max, this.wrap);
      this.initialized = true;
    }

    this.syncState();
  }

  disconnectedCallback(): void {
    this.dragging = false;
    if (this.attached) {
      this.removeEventListener('keydown', this.handleKeyDown);
      this.removeEventListener('pointerdown', this.handlePointerDown);
      this.removeEventListener('pointermove', this.handlePointerMove);
      this.removeEventListener('pointerup', this.handlePointerEnd);
      this.removeEventListener('pointercancel', this.handlePointerEnd);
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
    const wrap = this.wrap;

    if (name === 'value') {
      const raw = parseFinite(newValue, this.currentValue);
      this.currentValue = normalizeAngle(snapToStep(raw, min, step), min, max, wrap);
    } else if (name === 'min' || name === 'max' || name === 'step' || name === 'wrap') {
      this.currentValue = normalizeAngle(snapToStep(this.currentValue, min, step), min, max, wrap);
    }

    this.syncState();
  }

  /** Re-sync ARIA attributes, `--mk-angle`, and `[data-part="value"]` readout. */
  refresh(): void {
    if (!this.isConnected) return;
    this.syncState();
  }

  /** Update the angle from a `(dx, dy)` delta relative to dial center (12 o'clock = 0°). */
  setFromPointer(dx: number, dy: number): boolean {
    if (this.disabled || this.readonly) return false;
    const deg = pointerAngleFromCenter(dx, dy);
    if (deg === null) return false;
    const min = this.min;
    const max = this.max;
    const scaled = min + (deg / 360) * (max - min);
    return this.commitValue(scaled, true);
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

  private getPart(part: string): HTMLElement | null {
    const el = this.querySelector<HTMLElement>(`[data-part="${part}"]`);
    return el && el.closest(MONOK_ANGLE_SLIDER_TAG) === this ? el : null;
  }

  private commitValue(rawNext: number, emitEvent: boolean): boolean {
    if (!Number.isFinite(rawNext)) return false;
    const next = normalizeAngle(snapToStep(rawNext, this.min, this.step), this.min, this.max, this.wrap);
    const changed = next !== this.currentValue;
    this.currentValue = next;
    this.reflectAttr('value', String(next));

    if (this.isConnected) {
      this.syncState();
    }

    if (emitEvent && changed) {
      this.dispatchEvent(
        new CustomEvent<MonokAngleSliderChangeDetail>('mk-change', {
          bubbles: true,
          composed: true,
          detail: { value: next },
        })
      );
    }
    return changed;
  }

  private updateFromPointerEvent(event: PointerEvent): void {
    const control = this.getPart('control') ?? this;
    const rect = control.getBoundingClientRect();
    if (!Number.isFinite(rect.width) || !Number.isFinite(rect.height) || rect.width <= 0 || rect.height <= 0) {
      return;
    }
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    this.setFromPointer(event.clientX - cx, event.clientY - cy);
  }

  private readonly handlePointerDown = (event: PointerEvent): void => {
    if (this.disabled || this.readonly) return;
    if (event.button !== 0 && event.pointerType === 'mouse') return;
    this.dragging = true;
    const target = this.getPart('thumb') ?? this;
    if (typeof this.setPointerCapture === 'function' && Number.isFinite(event.pointerId)) {
      try {
        this.setPointerCapture(event.pointerId);
      } catch {
        // Ignore synthetic events without active pointerId.
      }
    }
    this.updateFromPointerEvent(event);
    if (typeof target.focus === 'function') {
      target.focus();
    }
  };

  private readonly handlePointerMove = (event: PointerEvent): void => {
    if (!this.dragging || this.disabled || this.readonly) return;
    this.updateFromPointerEvent(event);
  };

  private readonly handlePointerEnd = (event: PointerEvent): void => {
    if (!this.dragging) return;
    this.dragging = false;
    if (typeof this.releasePointerCapture === 'function' && Number.isFinite(event.pointerId)) {
      try {
        this.releasePointerCapture(event.pointerId);
      } catch {
        // Ignore synthetic events without captured pointer.
      }
    }
  };

  private readonly handleKeyDown = (event: KeyboardEvent): void => {
    if (this.disabled || this.readonly || event.isComposing || event.keyCode === 229) return;
    const min = this.min;
    const max = this.max;
    const step = this.step;
    const largeStep = this.largeStep;
    const current = this.currentValue;
    const accel = event.shiftKey ? step * 10 : step;

    let next: number | null = null;
    if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
      next = current + accel;
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
      next = current - accel;
    } else if (event.key === 'PageUp') {
      next = current + largeStep;
    } else if (event.key === 'PageDown') {
      next = current - largeStep;
    } else if (event.key === 'Home') {
      next = min;
    } else if (event.key === 'End') {
      next = this.wrap ? max - step : max;
    } else {
      return;
    }

    event.preventDefault();
    this.commitValue(next, true);
  };

  private syncState(): void {
    const min = this.min;
    const max = this.max;
    const value = this.currentValue;
    const disabled = this.disabled;
    const readonly = this.readonly;
    const angleCss = `${value}deg`;

    this.setAttribute('data-scope', 'angle-slider');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }
    this.setAttribute('data-disabled', String(disabled));
    this.setAttribute('data-readonly', String(readonly));
    this.style.setProperty('--mk-angle', angleCss);

    const thumb = this.getPart('thumb');
    const sliderNode = thumb ?? this;

    if (thumb) {
      thumb.setAttribute('data-scope', 'angle-slider');
      thumb.style.setProperty('--mk-angle', angleCss);
    }

    const control = this.getPart('control');
    if (control) {
      control.setAttribute('data-scope', 'angle-slider');
      control.style.setProperty('--mk-angle', angleCss);
    }

    const valueEl = this.getPart('value');
    if (valueEl) {
      valueEl.setAttribute('data-scope', 'angle-slider');
      const text = `${value}°`;
      if (valueEl.textContent !== text) {
        valueEl.textContent = text;
      }
    }

    sliderNode.setAttribute('role', 'slider');
    sliderNode.setAttribute('aria-valuemin', String(min));
    sliderNode.setAttribute('aria-valuemax', String(max));
    sliderNode.setAttribute('aria-valuenow', String(value));
    sliderNode.setAttribute('aria-valuetext', `${value}°`);
    sliderNode.setAttribute('tabindex', disabled ? '-1' : '0');

    const customLabel = this.getAttribute('label')?.trim();
    if (customLabel) {
      sliderNode.setAttribute('aria-label', customLabel);
    } else if (!sliderNode.hasAttribute('aria-label') && !sliderNode.hasAttribute('aria-labelledby')) {
      sliderNode.setAttribute('aria-label', 'Angle slider');
    }

    if (disabled) {
      sliderNode.setAttribute('aria-disabled', 'true');
    } else {
      sliderNode.removeAttribute('aria-disabled');
    }

    if (readonly) {
      sliderNode.setAttribute('aria-readonly', 'true');
    } else {
      sliderNode.removeAttribute('aria-readonly');
    }
  }
}

export function registerMonokAngleSlider(): boolean {
  return defineCustomElementOnce(MONOK_ANGLE_SLIDER_TAG, MonokAngleSliderElement);
}
