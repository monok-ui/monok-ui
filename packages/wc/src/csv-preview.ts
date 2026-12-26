import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_CSV_PREVIEW_TAG = 'mk-wc-csv-preview';

/**
 * Matches ASCII formula leads (`=`, `+`, `-`, `@`, `\t`, `\r`, `\n`) and
 * full-width equivalents (`＝`, `＋`, `－`, `＠`) per OWASP and `MonokCsvEscapeService`.
 */
const DANGEROUS_LEAD_RE = /^[=+\-@\t\r\n\uFF1D\uFF0B\uFF0D\uFF20]/;
const NEEDS_QUOTES_RE = /[,"\r\n]/;

export interface MonokCsvSerializeOptions {
  readonly neutralizeFormulas?: boolean;
}

export function needsMonokCsvFormulaNeutralization(raw: string): boolean {
  return DANGEROUS_LEAD_RE.test(raw);
}

/**
 * Zero-DOM RFC 4180 CSV cell serializer with OWASP formula-injection neutralization
 * matching `packages/core/src/machines/csv-safe.ts` and `MonokCsvEscapeService`.
 */
export function escapeMonokCsvCell(
  value: string | number | boolean | null | undefined,
  options: MonokCsvSerializeOptions = {}
): string {
  const raw = value === null || value === undefined ? '' : String(value);
  const neutralize = options.neutralizeFormulas !== false;
  const shouldNeutralize = neutralize && DANGEROUS_LEAD_RE.test(raw);
  const neutralized = shouldNeutralize ? `'${raw}` : raw;
  if (!shouldNeutralize && !NEEDS_QUOTES_RE.test(neutralized)) {
    return neutralized;
  }
  return `"${neutralized.replace(/"/g, '""')}"`;
}

export function serializeMonokCsvRow(
  cells: ReadonlyArray<string | number | boolean | null | undefined>,
  options: MonokCsvSerializeOptions = {}
): string {
  return cells.map((cell) => escapeMonokCsvCell(cell, options)).join(',');
}

export function serializeMonokCsvTable(
  headers: ReadonlyArray<string>,
  rows: ReadonlyArray<ReadonlyArray<string | number | boolean | null | undefined>>,
  options: MonokCsvSerializeOptions = {}
): string {
  const lines = [serializeMonokCsvRow(headers, options)];
  for (const row of rows) {
    lines.push(serializeMonokCsvRow(row, options));
  }
  return lines.join('\r\n');
}

function parseNeutralizeAttr(raw: string | null): boolean {
  if (raw === null) return true;
  const normalized = raw.trim().toLowerCase();
  if (normalized === 'false' || normalized === '0') return false;
  return true;
}

/**
 * Tier-2 Light DOM Web Component enhancer for `<mk-wc-csv-preview>`.
 * Attributes:
 * - `value`: raw CSV cell value to preview
 * - `neutralize`: OWASP formula neutralization flag (default `true`; `"false"` or `"0"` disables)
 *
 * Non-destructive invariants:
 * - Updates `textContent` only inside an empty `[data-part="output"]` child or empty host.
 * - Preserves existing host child elements when `value` attribute is absent.
 * - Guards disconnected `attributeChangedCallback`.
 */
export class MonokCsvPreviewElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['value', 'neutralize'];
  }

  get value(): string {
    return this.getAttribute('value') ?? '';
  }

  set value(next: string) {
    this.setAttribute('value', next);
  }

  get neutralize(): boolean {
    return parseNeutralizeAttr(this.getAttribute('neutralize'));
  }

  set neutralize(next: boolean) {
    this.setAttribute('neutralize', next ? 'true' : 'false');
  }

  get neutralized(): boolean {
    return this.neutralize && needsMonokCsvFormulaNeutralization(this.value);
  }

  get escaped(): string {
    return escapeMonokCsvCell(this.value, { neutralizeFormulas: this.neutralize });
  }

  connectedCallback(): void {
    this.syncState();
  }

  attributeChangedCallback(_name: string, oldValue: string | null, newValue: string | null): void {
    if (oldValue === newValue) return;
    if (!this.isConnected) return;
    this.syncState();
  }

  private getOutputTarget(): HTMLElement | null {
    const candidate = this.querySelector<HTMLElement>('[data-part="output"]');
    return candidate && candidate.closest(MONOK_CSV_PREVIEW_TAG) === this ? candidate : null;
  }

  private syncState(): void {
    const hasValue = this.hasAttribute('value');
    const raw = this.value;
    const neutralize = this.neutralize;
    const isNeutralized = neutralize && needsMonokCsvFormulaNeutralization(raw);
    const escaped = escapeMonokCsvCell(raw, { neutralizeFormulas: neutralize });

    this.setAttribute('data-scope', 'csv-preview');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }
    this.setAttribute('data-neutralize', neutralize ? 'true' : 'false');
    this.setAttribute('data-neutralized', isNeutralized ? 'true' : 'false');

    if (!hasValue) {
      this.removeAttribute('data-escaped');
      this.setAttribute('data-empty', 'true');
      return;
    }

    this.setAttribute('data-escaped', escaped);
    this.setAttribute('data-empty', raw === '' ? 'true' : 'false');

    const target = this.getOutputTarget();
    if (target) {
      if (target.children.length === 0) {
        target.textContent = escaped;
      }
      return;
    }

    if (this.children.length === 0) {
      this.textContent = escaped;
    }
  }
}

export function registerMonokCsvPreview(): boolean {
  return defineCustomElementOnce(MONOK_CSV_PREVIEW_TAG, MonokCsvPreviewElement);
}
