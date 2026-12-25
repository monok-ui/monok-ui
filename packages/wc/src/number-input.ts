import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_NUMBER_INPUT_TAG = 'mk-wc-number-input';

export interface MonokNumberInputChangeDetail {
  value: number;
}

function parseOptionalFinite(raw: string | null): number | null {
  if (raw === null || raw.trim() === '') return null;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : null;
}

function parseFinite(raw: string | null, fallback: number): number {
  const parsed = parseOptionalFinite(raw);
  return parsed === null ? fallback : parsed;
}

function countDecimals(num: number): number {
  if (!Number.isFinite(num)) return 0;
  const s = String(num);
  const idx = s.indexOf('.');
  return idx >= 0 ? s.length - idx - 1 : 0;
}

function clampAndRound(value: number, min: number, max: number, step: number): number {
  const safeMin = min <= max ? min : max;
  const safeMax = min <= max ? max : min;
  const clamped = Math.max(safeMin, Math.min(safeMax, value));
  if (!Number.isFinite(step) || step <= 0) return clamped;
  const origin = Number.isFinite(safeMin) ? safeMin : 0;
  const precision = Math.max(countDecimals(step), countDecimals(origin), countDecimals(clamped));
  return Math.max(safeMin, Math.min(safeMax, Number(clamped.toFixed(precision))));
}

/**
 * Tier-2 Light DOM Web Component enhancer for `<mk-wc-number-input>`.
 * Strictly non-destructive: enhances optional `[data-part="input"]` (or inner `<input>`),
 * `[data-part="decrement"]`, and `[data-part="increment"]` nodes in place.
 * Supports `role="spinbutton"`, ArrowUp/Down, Shift+Arrow/PageUp/PageDown larger steps,
 * Home/End min/max jumps, IME composition guard, min/max clamping, and disabled buttons.
 */
export class MonokNumberInputElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return [
      'value',
      'default-value',
      'min',
      'max',
      'step',
      'shift-step',
      'disabled',
      'readonly',
      'label',
    ];
  }

  private internalValue = 0;
  private controlled = false;
  private attached = false;

  private readonly handleClick = (event: Event) => {
    if (this.disabled || this.readOnly) return;
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    const decBtn = target.closest<HTMLElement>('[data-part="decrement"]');
    if (decBtn && decBtn.closest(MONOK_NUMBER_INPUT_TAG) === this) {
      event.preventDefault();
      const delta = (event as MouseEvent).shiftKey ? this.shiftStep : this.step;
      this.commitValue(this.value - delta);
      return;
    }
    const incBtn = target.closest<HTMLElement>('[data-part="increment"]');
    if (incBtn && incBtn.closest(MONOK_NUMBER_INPUT_TAG) === this) {
      event.preventDefault();
      const delta = (event as MouseEvent).shiftKey ? this.shiftStep : this.step;
      this.commitValue(this.value + delta);
    }
  };

  private readonly handleKeyDown = (event: KeyboardEvent) => {
    if (this.disabled || this.readOnly || event.isComposing) return;
    const delta = event.shiftKey ? this.shiftStep : this.step;
    let next: number | null = null;

    if (event.key === 'ArrowUp') {
      next = this.value + delta;
    } else if (event.key === 'ArrowDown') {
      next = this.value - delta;
    } else if (event.key === 'PageUp') {
      next = this.value + this.shiftStep;
    } else if (event.key === 'PageDown') {
      next = this.value - this.shiftStep;
    } else if (event.key === 'Home' && Number.isFinite(this.min)) {
      next = this.min;
    } else if (event.key === 'End' && Number.isFinite(this.max)) {
      next = this.max;
    } else {
      return;
    }

    event.preventDefault();
    this.commitValue(next);
  };

  private readonly handleInputChange = (event: Event) => {
    if (this.disabled || this.readOnly) return;
    const input = this.getInputElement();
    if (!input || event.target !== input) return;
    const parsed = parseOptionalFinite(input.value);
    if (parsed === null) {
      input.value = String(this.value);
      return;
    }
    this.commitValue(parsed);
  };

  get min(): number {
    return parseFinite(this.getAttribute('min'), Number.NEGATIVE_INFINITY);
  }

  set min(val: number) {
    this.setAttribute('min', String(val));
  }

  get max(): number {
    return parseFinite(this.getAttribute('max'), Number.POSITIVE_INFINITY);
  }

  set max(val: number) {
    this.setAttribute('max', String(val));
  }

  get step(): number {
    const raw = parseFinite(this.getAttribute('step'), 1);
    return raw > 0 ? raw : 1;
  }

  set step(val: number) {
    this.setAttribute('step', String(val > 0 ? val : 1));
  }

  get shiftStep(): number {
    const raw = parseOptionalFinite(this.getAttribute('shift-step'));
    return raw !== null && raw > 0 ? raw : this.step * 10;
  }

  set shiftStep(val: number) {
    this.setAttribute('shift-step', String(val > 0 ? val : this.step * 10));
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

  get readOnly(): boolean {
    return this.hasAttribute('readonly') && this.getAttribute('readonly') !== 'false';
  }

  set readOnly(val: boolean) {
    if (val) {
      this.setAttribute('readonly', '');
    } else {
      this.removeAttribute('readonly');
    }
    this.syncState();
  }

  get value(): number {
    const fallback = Number.isFinite(this.min) ? this.min : 0;
    const raw = this.controlled
      ? parseFinite(this.getAttribute('value'), fallback)
      : this.internalValue;
    return clampAndRound(raw, this.min, this.max, this.step);
  }

  set value(val: number) {
    this.controlled = true;
    const clamped = clampAndRound(val, this.min, this.max, this.step);
    this.setAttribute('value', String(clamped));
    this.syncState();
  }

  connectedCallback(): void {
    const fallback = Number.isFinite(this.min) ? this.min : 0;
    if (this.hasAttribute('value')) {
      this.controlled = true;
      this.internalValue = clampAndRound(
        parseFinite(this.getAttribute('value'), fallback),
        this.min,
        this.max,
        this.step
      );
    } else if (this.hasAttribute('default-value')) {
      this.internalValue = clampAndRound(
        parseFinite(this.getAttribute('default-value'), fallback),
        this.min,
        this.max,
        this.step
      );
    } else {
      this.internalValue = clampAndRound(fallback, this.min, this.max, this.step);
    }

    if (!this.attached) {
      this.addEventListener('click', this.handleClick);
      this.addEventListener('keydown', this.handleKeyDown);
      this.addEventListener('change', this.handleInputChange);
      this.attached = true;
    }
    this.syncState();
  }

  disconnectedCallback(): void {
    if (this.attached) {
      this.removeEventListener('click', this.handleClick);
      this.removeEventListener('keydown', this.handleKeyDown);
      this.removeEventListener('change', this.handleInputChange);
      this.attached = false;
    }
  }

  attributeChangedCallback(name: string, _oldValue: string | null, newValue: string | null): void {
    if (name === 'value' && newValue !== null) {
      const fallback = Number.isFinite(this.min) ? this.min : 0;
      this.controlled = true;
      this.internalValue = clampAndRound(
        parseFinite(newValue, fallback),
        this.min,
        this.max,
        this.step
      );
    }
    if (this.isConnected) {
      this.syncState();
    }
  }

  increment(multiplier = 1): boolean {
    if (this.disabled || this.readOnly) return false;
    return this.commitValue(this.value + this.step * multiplier);
  }

  decrement(multiplier = 1): boolean {
    if (this.disabled || this.readOnly) return false;
    return this.commitValue(this.value - this.step * multiplier);
  }

  private commitValue(rawNext: number): boolean {
    const next = clampAndRound(rawNext, this.min, this.max, this.step);
    if (next === this.value) {
      this.syncState();
      return false;
    }
    if (!this.controlled) {
      this.internalValue = next;
    }
    this.syncState();
    this.dispatchEvent(
      new CustomEvent<MonokNumberInputChangeDetail>('mk-change', {
        bubbles: true,
        composed: true,
        detail: { value: next },
      })
    );
    return true;
  }

  private getPart(part: string): HTMLElement | null {
    const el = this.querySelector<HTMLElement>(`[data-part="${part}"]`);
    return el && el.closest(MONOK_NUMBER_INPUT_TAG) === this ? el : null;
  }

  private getInputElement(): HTMLInputElement | null {
    const candidate = this.querySelector<HTMLInputElement>('[data-part="input"], input');
    if (candidate && candidate.tagName === 'INPUT' && candidate.closest(MONOK_NUMBER_INPUT_TAG) === this) {
      return candidate;
    }
    return null;
  }

  private syncState(): void {
    const min = this.min <= this.max ? this.min : this.max;
    const max = this.min <= this.max ? this.max : this.min;
    const value = this.value;
    const disabled = this.disabled;
    const readOnly = this.readOnly;
    const atMin = Number.isFinite(min) && value <= min;
    const atMax = Number.isFinite(max) && value >= max;

    this.setAttribute('data-scope', 'number-input');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }
    this.setAttribute('data-disabled', String(disabled));
    this.setAttribute('data-readonly', String(readOnly));

    const inputEl = this.getInputElement();
    const spinNode: HTMLElement = inputEl ?? this.getPart('input') ?? this;

    spinNode.setAttribute('role', 'spinbutton');
    spinNode.setAttribute('aria-valuenow', String(value));
    if (Number.isFinite(min)) {
      spinNode.setAttribute('aria-valuemin', String(min));
    } else {
      spinNode.removeAttribute('aria-valuemin');
    }
    if (Number.isFinite(max)) {
      spinNode.setAttribute('aria-valuemax', String(max));
    } else {
      spinNode.removeAttribute('aria-valuemax');
    }
    if (disabled) {
      spinNode.setAttribute('aria-disabled', 'true');
    } else {
      spinNode.removeAttribute('aria-disabled');
    }
    if (readOnly) {
      spinNode.setAttribute('aria-readonly', 'true');
    } else {
      spinNode.removeAttribute('aria-readonly');
    }

    const label = this.getAttribute('label');
    if (label && !spinNode.hasAttribute('aria-label')) {
      spinNode.setAttribute('aria-label', label);
    }

    if (inputEl) {
      inputEl.setAttribute('data-scope', 'number-input');
      inputEl.value = String(value);
      inputEl.disabled = disabled;
      inputEl.readOnly = readOnly;
    } else if (spinNode === this) {
      this.setAttribute('tabindex', disabled ? '-1' : '0');
    }

    const decBtn = this.getPart('decrement');
    if (decBtn) {
      const decDisabled = disabled || readOnly || atMin;
      decBtn.setAttribute('data-scope', 'number-input');
      decBtn.setAttribute('data-disabled', String(decDisabled));
      if (decDisabled) {
        decBtn.setAttribute('aria-disabled', 'true');
        if (decBtn.tagName === 'BUTTON') {
          (decBtn as HTMLButtonElement).disabled = true;
        }
      } else {
        decBtn.removeAttribute('aria-disabled');
        if (decBtn.tagName === 'BUTTON') {
          (decBtn as HTMLButtonElement).disabled = false;
        }
      }
    }

    const incBtn = this.getPart('increment');
    if (incBtn) {
      const incDisabled = disabled || readOnly || atMax;
      incBtn.setAttribute('data-scope', 'number-input');
      incBtn.setAttribute('data-disabled', String(incDisabled));
      if (incDisabled) {
        incBtn.setAttribute('aria-disabled', 'true');
        if (incBtn.tagName === 'BUTTON') {
          (incBtn as HTMLButtonElement).disabled = true;
        }
      } else {
        incBtn.removeAttribute('aria-disabled');
        if (incBtn.tagName === 'BUTTON') {
          (incBtn as HTMLButtonElement).disabled = false;
        }
      }
    }
  }
}

export function registerMonokNumberInput(): boolean {
  return defineCustomElementOnce(MONOK_NUMBER_INPUT_TAG, MonokNumberInputElement);
}
