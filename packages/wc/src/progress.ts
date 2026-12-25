import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_PROGRESS_TAG = 'mk-wc-progress';

function parseFiniteNumber(raw: string | null, fallback: number): number {
  if (raw === null || raw.trim() === '') return fallback;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : fallback;
}

/**
 * Tier-2 Light DOM Web Component enhancer for `<mk-wc-progress>`.
 * Strictly non-destructive: wires `role="progressbar"` and ARIA range attributes
 * onto the host without clearing or wrapping framework-owned children.
 * Optionally updates `[data-part="track"]` and `[data-part="indicator"]` width.
 */
export class MonokProgressElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['value', 'min', 'max', 'indeterminate', 'label'];
  }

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

  get indeterminate(): boolean {
    return this.hasAttribute('indeterminate') && this.getAttribute('indeterminate') !== 'false';
  }

  set indeterminate(val: boolean) {
    if (val) {
      this.setAttribute('indeterminate', '');
    } else {
      this.removeAttribute('indeterminate');
    }
    this.syncState();
  }

  get value(): number {
    const safeMin = Math.min(this.min, this.max);
    const safeMax = Math.max(this.min, this.max);
    const raw = parseFiniteNumber(this.getAttribute('value'), safeMin);
    return Math.max(safeMin, Math.min(safeMax, raw));
  }

  set value(val: number) {
    const safeMin = Math.min(this.min, this.max);
    const safeMax = Math.max(this.min, this.max);
    const clamped = Math.max(safeMin, Math.min(safeMax, val));
    this.setAttribute('value', String(clamped));
    this.syncState();
  }

  get percent(): number | null {
    if (this.indeterminate) return null;
    const safeMin = Math.min(this.min, this.max);
    const safeMax = Math.max(this.min, this.max);
    if (safeMax === safeMin) return 0;
    return ((this.value - safeMin) / (safeMax - safeMin)) * 100;
  }

  connectedCallback(): void {
    this.syncState();
  }

  attributeChangedCallback(): void {
    if (this.isConnected) {
      this.syncState();
    }
  }

  private getPart(part: string): HTMLElement | null {
    const el = this.querySelector<HTMLElement>(`[data-part="${part}"]`);
    return el && el.closest(MONOK_PROGRESS_TAG) === this ? el : null;
  }

  private syncState(): void {
    const safeMin = Math.min(this.min, this.max);
    const safeMax = Math.max(this.min, this.max);
    const isIndeterminate = this.indeterminate;
    const current = this.value;
    const pct = isIndeterminate
      ? null
      : safeMax === safeMin
        ? 0
        : ((current - safeMin) / (safeMax - safeMin)) * 100;
    const state = isIndeterminate
      ? 'indeterminate'
      : current >= safeMax && safeMax > safeMin
        ? 'complete'
        : 'loading';

    this.setAttribute('data-scope', 'progress');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }
    this.setAttribute('role', 'progressbar');
    this.setAttribute('aria-valuemin', String(safeMin));
    this.setAttribute('aria-valuemax', String(safeMax));
    this.setAttribute('data-state', state);
    this.setAttribute('data-indeterminate', String(isIndeterminate));

    if (isIndeterminate) {
      this.removeAttribute('aria-valuenow');
    } else {
      this.setAttribute('aria-valuenow', String(current));
    }

    const label = this.getAttribute('label');
    if (label && !this.hasAttribute('aria-label')) {
      this.setAttribute('aria-label', label);
    }

    const track = this.getPart('track');
    if (track) {
      track.setAttribute('data-scope', 'progress');
      track.setAttribute('data-state', state);
    }

    const indicator = this.getPart('indicator');
    if (indicator) {
      indicator.setAttribute('data-scope', 'progress');
      indicator.setAttribute('data-state', state);
      indicator.style.width = pct === null ? '' : `${pct}%`;
    }
  }
}

export function registerMonokProgress(): boolean {
  return defineCustomElementOnce(MONOK_PROGRESS_TAG, MonokProgressElement);
}
