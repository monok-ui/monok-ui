import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_METER_TAG = 'mk-wc-meter';

export type MonokMeterStatus = 'optimum' | 'suboptimum' | 'even-less-good';

function parseFiniteNumber(raw: string | null): number | null {
  if (raw === null || raw.trim() === '') return null;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : null;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function formatStatusLabel(status: MonokMeterStatus): string {
  if (status === 'optimum') return 'optimal';
  if (status === 'suboptimum') return 'suboptimal';
  return 'critical';
}

function computeMeterStatus(
  value: number,
  low: number,
  high: number,
  optimum: number
): MonokMeterStatus {
  // WHATWG HTML <meter> gauge regions
  if (optimum < low) {
    if (value < low) return 'optimum';
    if (value <= high) return 'suboptimum';
    return 'even-less-good';
  }
  if (optimum > high) {
    if (value > high) return 'optimum';
    if (value >= low) return 'suboptimum';
    return 'even-less-good';
  }
  if (value >= low && value <= high) return 'optimum';
  return 'suboptimum';
}

/**
 * Tier-2 Light DOM Web Component enhancer for `<mk-wc-meter>`.
 * Strictly non-destructive: applies the WHATWG `<meter>` gauge algorithm,
 * sets `role="meter"`, `aria-valuemin/max/now/valuetext`,
 * `data-status="optimum|suboptimum|even-less-good"`, and CSS var `--mk-meter-percent`
 * without clearing or wrapping framework-owned children.
 */
export class MonokMeterElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['value', 'min', 'max', 'low', 'high', 'optimum', 'label', 'value-text'];
  }

  private lastAutoValueText: string | null = null;

  get min(): number {
    return parseFiniteNumber(this.getAttribute('min')) ?? 0;
  }

  set min(val: number) {
    this.setAttribute('min', String(val));
  }

  get max(): number {
    const safeMin = this.min;
    const rawMax = parseFiniteNumber(this.getAttribute('max')) ?? 1;
    return Math.max(safeMin, rawMax);
  }

  set max(val: number) {
    this.setAttribute('max', String(val));
  }

  get value(): number {
    const safeMin = this.min;
    const safeMax = this.max;
    const raw = parseFiniteNumber(this.getAttribute('value')) ?? safeMin;
    return clamp(raw, safeMin, safeMax);
  }

  set value(val: number) {
    this.setAttribute('value', String(clamp(val, this.min, this.max)));
  }

  get low(): number {
    const safeMin = this.min;
    const safeMax = this.max;
    const raw = parseFiniteNumber(this.getAttribute('low'));
    if (raw === null) return safeMin;
    return clamp(raw, safeMin, safeMax);
  }

  set low(val: number) {
    this.setAttribute('low', String(val));
  }

  get high(): number {
    const safeLow = this.low;
    const safeMax = this.max;
    const raw = parseFiniteNumber(this.getAttribute('high'));
    if (raw === null) return safeMax;
    return clamp(raw, safeLow, safeMax);
  }

  set high(val: number) {
    this.setAttribute('high', String(val));
  }

  get optimum(): number {
    const safeMin = this.min;
    const safeMax = this.max;
    const raw = parseFiniteNumber(this.getAttribute('optimum'));
    if (raw === null) return (safeMin + safeMax) / 2;
    return clamp(raw, safeMin, safeMax);
  }

  set optimum(val: number) {
    this.setAttribute('optimum', String(val));
  }

  get percent(): number {
    const safeMin = this.min;
    const safeMax = this.max;
    if (safeMax === safeMin) return 0;
    return ((this.value - safeMin) / (safeMax - safeMin)) * 100;
  }

  get status(): MonokMeterStatus {
    return computeMeterStatus(this.value, this.low, this.high, this.optimum);
  }

  connectedCallback(): void {
    this.syncState();
  }

  attributeChangedCallback(_name: string, oldValue: string | null, newValue: string | null): void {
    if (oldValue === newValue) return;
    if (!this.isConnected) return;
    this.syncState();
  }

  refresh(): void {
    if (!this.isConnected) return;
    this.syncState();
  }

  private getPart(part: string): HTMLElement | null {
    const el = this.querySelector<HTMLElement>(`[data-part="${part}"]`);
    return el && el.closest(MONOK_METER_TAG) === this ? el : null;
  }

  private syncState(): void {
    const safeMin = this.min;
    const safeMax = this.max;
    const current = this.value;
    const safeLow = this.low;
    const safeHigh = this.high;
    const safeOptimum = this.optimum;
    const status = computeMeterStatus(current, safeLow, safeHigh, safeOptimum);
    const pct = safeMax === safeMin ? 0 : ((current - safeMin) / (safeMax - safeMin)) * 100;
    const pctText = `${Number(pct.toFixed(2))}%`;

    this.setAttribute('data-scope', 'meter');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }
    this.setAttribute('role', 'meter');
    this.setAttribute('aria-valuemin', String(safeMin));
    this.setAttribute('aria-valuemax', String(safeMax));
    this.setAttribute('aria-valuenow', String(current));
    this.setAttribute('data-status', status);
    this.style.setProperty('--mk-meter-percent', pctText);

    const explicitValueText = this.getAttribute('value-text');
    const existingValueText = this.getAttribute('aria-valuetext');
    if (explicitValueText !== null) {
      this.setAttribute('aria-valuetext', explicitValueText);
      this.lastAutoValueText = explicitValueText;
    } else if (existingValueText === null || existingValueText === this.lastAutoValueText) {
      const autoText = `${Math.round(pct)}% (${formatStatusLabel(status)})`;
      this.setAttribute('aria-valuetext', autoText);
      this.lastAutoValueText = autoText;
    }

    const label = this.getAttribute('label');
    if (label && !this.hasAttribute('aria-label')) {
      this.setAttribute('aria-label', label);
    }

    const track = this.getPart('track');
    if (track) {
      track.setAttribute('data-scope', 'meter');
      track.setAttribute('data-status', status);
    }

    const indicator = this.getPart('indicator');
    if (indicator) {
      indicator.setAttribute('data-scope', 'meter');
      indicator.setAttribute('data-status', status);
      indicator.style.inlineSize = pctText;
    }
  }
}

export function registerMonokMeter(): boolean {
  return defineCustomElementOnce(MONOK_METER_TAG, MonokMeterElement);
}
