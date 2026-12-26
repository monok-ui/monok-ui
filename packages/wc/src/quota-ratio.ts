import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_QUOTA_RATIO_TAG = 'mk-wc-quota-ratio';

export type MonokRatioMeterStatus = 'optimum' | 'suboptimum' | 'even-less-good';

export interface MonokRatioInput {
  readonly value: number;
  readonly min?: number;
  readonly max?: number;
}

export interface MonokRatioResult {
  readonly value: number;
  readonly ratio: number;
  readonly percent: number;
}

export interface MonokMeterStatusInput extends MonokRatioInput {
  readonly low?: number;
  readonly high?: number;
  readonly optimum?: number;
}

/**
 * Pure zero-DOM finite-safe ratio clamping matching `packages/core/src/machines/ratio-clamp.ts`.
 */
export function clampMonokRatio(input: MonokRatioInput): MonokRatioResult {
  const min = Number.isFinite(input.min) ? (input.min as number) : 0;
  const rawMax = Number.isFinite(input.max) ? (input.max as number) : 100;
  const max = rawMax > min ? rawMax : min + 1;
  const rawValue = Number.isFinite(input.value) ? input.value : min;
  const value = Math.min(max, Math.max(min, rawValue));
  const ratio = (value - min) / (max - min);
  return {
    value,
    ratio,
    percent: Math.round(ratio * 100),
  };
}

/**
 * Pure zero-DOM WHATWG `<meter>` status classifier matching `packages/core/src/machines/ratio-clamp.ts`.
 */
export function computeMonokMeterStatus(input: MonokMeterStatusInput): MonokRatioMeterStatus {
  const min = Number.isFinite(input.min) ? (input.min as number) : 0;
  const rawMax = Number.isFinite(input.max) ? (input.max as number) : 100;
  const max = rawMax > min ? rawMax : min + 1;
  const { value } = clampMonokRatio({ value: input.value, min, max });
  const low = Number.isFinite(input.low) ? Math.min(max, Math.max(min, input.low as number)) : min;
  const high = Number.isFinite(input.high) ? Math.min(max, Math.max(low, input.high as number)) : max;
  const optimum = Number.isFinite(input.optimum)
    ? Math.min(max, Math.max(min, input.optimum as number))
    : (min + max) / 2;

  if (optimum >= low && optimum <= high) {
    return value >= low && value <= high ? 'optimum' : 'suboptimum';
  }
  if (optimum < low) {
    if (value < low) return 'optimum';
    if (value <= high) return 'suboptimum';
    return 'even-less-good';
  }
  if (value > high) return 'optimum';
  if (value >= low) return 'suboptimum';
  return 'even-less-good';
}

function parseOptionalFinite(raw: string | null): number | undefined {
  if (raw === null || raw.trim() === '') return undefined;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : undefined;
}

/**
 * Tier-2 Light DOM Web Component enhancer for `<mk-wc-quota-ratio>`.
 * Attributes: `value`, `min`, `max`, `low`, `high`, `optimum`.
 *
 * Non-destructive invariants:
 * - Sets `role="meter"` unless a hand-authored `role` attribute is already present.
 * - Sets `aria-valuemin`, `aria-valuemax`, `aria-valuenow`, `data-status`, `data-percent`, and `--mk-ratio-pct`.
 * - Updates `[data-part="fill"]` logical `inlineSize` and auto-fills empty `[data-part="value"]` without overwriting host copy.
 * - Guards disconnected `attributeChangedCallback`.
 */
export class MonokQuotaRatioElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['value', 'min', 'max', 'low', 'high', 'optimum'];
  }

  private lastAutoValueText: string | null = null;

  get min(): number {
    return parseOptionalFinite(this.getAttribute('min')) ?? 0;
  }

  set min(next: number) {
    this.setAttribute('min', String(next));
  }

  get max(): number {
    const safeMin = this.min;
    const rawMax = parseOptionalFinite(this.getAttribute('max')) ?? 100;
    return rawMax > safeMin ? rawMax : safeMin + 1;
  }

  set max(next: number) {
    this.setAttribute('max', String(next));
  }

  get value(): number {
    return this.clamped.value;
  }

  set value(next: number) {
    this.setAttribute('value', String(next));
  }

  get low(): number | undefined {
    return parseOptionalFinite(this.getAttribute('low'));
  }

  set low(next: number | undefined) {
    if (next === undefined) {
      this.removeAttribute('low');
    } else {
      this.setAttribute('low', String(next));
    }
  }

  get high(): number | undefined {
    return parseOptionalFinite(this.getAttribute('high'));
  }

  set high(next: number | undefined) {
    if (next === undefined) {
      this.removeAttribute('high');
    } else {
      this.setAttribute('high', String(next));
    }
  }

  get optimum(): number | undefined {
    return parseOptionalFinite(this.getAttribute('optimum'));
  }

  set optimum(next: number | undefined) {
    if (next === undefined) {
      this.removeAttribute('optimum');
    } else {
      this.setAttribute('optimum', String(next));
    }
  }

  get clamped(): MonokRatioResult {
    return clampMonokRatio({
      value: parseOptionalFinite(this.getAttribute('value')) ?? Number.NaN,
      min: parseOptionalFinite(this.getAttribute('min')),
      max: parseOptionalFinite(this.getAttribute('max')),
    });
  }

  get percent(): number {
    return this.clamped.percent;
  }

  get status(): MonokRatioMeterStatus {
    return computeMonokMeterStatus({
      value: parseOptionalFinite(this.getAttribute('value')) ?? Number.NaN,
      min: parseOptionalFinite(this.getAttribute('min')),
      max: parseOptionalFinite(this.getAttribute('max')),
      low: parseOptionalFinite(this.getAttribute('low')),
      high: parseOptionalFinite(this.getAttribute('high')),
      optimum: parseOptionalFinite(this.getAttribute('optimum')),
    });
  }

  connectedCallback(): void {
    this.syncState();
  }

  attributeChangedCallback(_name: string, oldValue: string | null, newValue: string | null): void {
    if (oldValue === newValue) return;
    if (!this.isConnected) return;
    this.syncState();
  }

  private getPart(part: string): HTMLElement | null {
    const candidate = this.querySelector<HTMLElement>(`[data-part="${part}"]`);
    return candidate && candidate.closest(MONOK_QUOTA_RATIO_TAG) === this ? candidate : null;
  }

  private syncState(): void {
    const min = parseOptionalFinite(this.getAttribute('min')) ?? 0;
    const rawMax = parseOptionalFinite(this.getAttribute('max')) ?? 100;
    const max = rawMax > min ? rawMax : min + 1;
    const rawValue = parseOptionalFinite(this.getAttribute('value')) ?? min;
    const low = parseOptionalFinite(this.getAttribute('low'));
    const high = parseOptionalFinite(this.getAttribute('high'));
    const optimum = parseOptionalFinite(this.getAttribute('optimum'));

    const result = clampMonokRatio({ value: rawValue, min, max });
    const status = computeMonokMeterStatus({ value: rawValue, min, max, low, high, optimum });
    const pctText = `${result.percent}%`;

    this.setAttribute('data-scope', 'quota-ratio');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }
    if (!this.hasAttribute('role')) {
      this.setAttribute('role', 'meter');
    }
    this.setAttribute('aria-valuemin', String(min));
    this.setAttribute('aria-valuemax', String(max));
    this.setAttribute('aria-valuenow', String(result.value));
    this.setAttribute('data-status', status);
    this.setAttribute('data-percent', String(result.percent));
    this.style.setProperty('--mk-ratio-pct', pctText);
    this.style.fontVariantNumeric = 'tabular-nums';

    const track = this.getPart('track');
    if (track) {
      track.setAttribute('data-status', status);
    }

    const fill = this.getPart('fill');
    if (fill) {
      fill.setAttribute('data-status', status);
      fill.style.inlineSize = pctText;
    }

    const valueTarget = this.getPart('value');
    if (
      valueTarget &&
      valueTarget.children.length === 0 &&
      (valueTarget.textContent === '' || valueTarget.textContent === this.lastAutoValueText)
    ) {
      valueTarget.textContent = pctText;
      this.lastAutoValueText = pctText;
    }
  }
}

export function registerMonokQuotaRatio(): boolean {
  return defineCustomElementOnce(MONOK_QUOTA_RATIO_TAG, MonokQuotaRatioElement);
}
