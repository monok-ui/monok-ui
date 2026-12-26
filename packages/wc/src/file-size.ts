import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_FILE_SIZE_TAG = 'mk-wc-file-size';

export type MonokFileSizeStandard = 'iec' | 'si';

const IEC_UNITS = ['B', 'KiB', 'MiB', 'GiB', 'TiB', 'PiB'] as const;
const SI_UNITS = ['B', 'KB', 'MB', 'GB', 'TB', 'PB'] as const;

function normalizeStandard(raw: string | null): MonokFileSizeStandard {
  return raw === 'si' ? 'si' : 'iec';
}

function normalizeDecimals(raw: string | number | null): number {
  if (raw === null || raw === '') return 1;
  const parsed = typeof raw === 'number' ? raw : Number(raw);
  if (!Number.isFinite(parsed) || parsed < 0) return 1;
  return Math.min(6, Math.trunc(parsed));
}

function parseNonNegativeBytes(raw: string | number | null): number | null {
  if (raw === null || raw === '') return null;
  const parsed = typeof raw === 'number' ? raw : Number(raw);
  if (!Number.isFinite(parsed) || parsed < 0) return null;
  return parsed;
}

/**
 * Pure byte-size formatter matching `<mk-wc-file-size>` attributes.
 * Returns empty string when `bytes` is not a finite non-negative number.
 */
export function formatMonokFileSize(
  bytes: number,
  standard: MonokFileSizeStandard = 'iec',
  decimals = 1
): string {
  if (!Number.isFinite(bytes) || bytes < 0) return '';
  const safeDecimals = normalizeDecimals(decimals);
  const base = standard === 'si' ? 1000 : 1024;
  const units = standard === 'si' ? SI_UNITS : IEC_UNITS;

  if (bytes < base) {
    const rounded = Math.round(bytes);
    return `${rounded} ${units[0]}`;
  }

  let value = bytes;
  let unitIndex = 0;
  while (unitIndex < units.length - 1) {
    value /= base;
    unitIndex += 1;
    if (value < base || unitIndex === units.length - 1) {
      break;
    }
  }

  // Promote if rounding pushes value to the next unit boundary (e.g. 1023.99 KiB -> 1.0 MiB).
  if (unitIndex < units.length - 1 && Number(value.toFixed(safeDecimals)) >= base) {
    value /= base;
    unitIndex += 1;
  }

  return `${value.toFixed(safeDecimals)} ${units[unitIndex]}`;
}

/**
 * Tier-2 Light DOM Web Component enhancer for `<mk-wc-file-size>`.
 * Attributes:
 * - `bytes`: finite non-negative byte count
 * - `standard`: `"iec"` (default, base 1024) | `"si"` (base 1000)
 * - `decimals`: integer fraction digits clamped to `0..6` (default `1`)
 *
 * Non-destructive invariants:
 * - Preserves host child content when `bytes` is missing or invalid.
 * - Uses tabular numerals via `fontVariantNumeric = 'tabular-nums'`.
 * - Updates `textContent` (inside `[data-part="value"]` when empty, or empty host)
 *   only when connected.
 * - Guards disconnected `attributeChangedCallback`.
 */
export class MonokFileSizeElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['bytes', 'standard', 'decimals'];
  }

  get bytes(): number | null {
    return parseNonNegativeBytes(this.getAttribute('bytes'));
  }

  set bytes(next: number | null) {
    if (next === null || !Number.isFinite(next) || next < 0) {
      this.removeAttribute('bytes');
      return;
    }
    this.setAttribute('bytes', String(next));
  }

  get standard(): MonokFileSizeStandard {
    return normalizeStandard(this.getAttribute('standard'));
  }

  set standard(next: MonokFileSizeStandard) {
    this.setAttribute('standard', normalizeStandard(next));
  }

  get decimals(): number {
    return normalizeDecimals(this.getAttribute('decimals'));
  }

  set decimals(next: number) {
    this.setAttribute('decimals', String(normalizeDecimals(next)));
  }

  get formatted(): string {
    const bytes = this.bytes;
    if (bytes === null) return '';
    return formatMonokFileSize(bytes, this.standard, this.decimals);
  }

  connectedCallback(): void {
    this.syncState();
  }

  attributeChangedCallback(_name: string, oldValue: string | null, newValue: string | null): void {
    if (oldValue === newValue) return;
    if (!this.isConnected) return;
    this.syncState();
  }

  private getValueTarget(): HTMLElement | null {
    const candidate = this.querySelector<HTMLElement>('[data-part="value"]');
    return candidate && candidate.closest(MONOK_FILE_SIZE_TAG) === this ? candidate : null;
  }

  private syncState(): void {
    const standard = this.standard;
    const decimals = this.decimals;
    const bytes = this.bytes;

    this.setAttribute('data-scope', 'file-size');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }
    this.setAttribute('data-standard', standard);
    this.setAttribute('data-decimals', String(decimals));
    this.style.fontVariantNumeric = 'tabular-nums';

    if (bytes === null) {
      this.removeAttribute('data-bytes');
      this.removeAttribute('data-formatted');
      return;
    }

    const formatted = formatMonokFileSize(bytes, standard, decimals);
    this.setAttribute('data-bytes', String(bytes));
    this.setAttribute('data-formatted', formatted);

    const valueTarget = this.getValueTarget();
    if (valueTarget) {
      if (valueTarget.children.length === 0) {
        valueTarget.textContent = formatted;
      }
      return;
    }

    if (this.children.length === 0) {
      this.textContent = formatted;
    }
  }
}

export function registerMonokFileSize(): boolean {
  return defineCustomElementOnce(MONOK_FILE_SIZE_TAG, MonokFileSizeElement);
}
