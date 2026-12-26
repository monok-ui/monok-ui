import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_DURATION_BADGE_TAG = 'mk-wc-duration-badge';

export interface MonokFormatDurationOptions {
  readonly maxUnits?: number;
  readonly compact?: boolean;
}

const UNITS = [
  { ms: 86_400_000, compact: 'd', verbose: 'day' },
  { ms: 3_600_000, compact: 'h', verbose: 'hr' },
  { ms: 60_000, compact: 'm', verbose: 'min' },
  { ms: 1_000, compact: 's', verbose: 'sec' },
  { ms: 1, compact: 'ms', verbose: 'ms' },
] as const;

/**
 * Zero-DOM ES2022 humanized millisecond duration formatter matching
 * `packages/core/src/machines/duration-format.ts` and `MonokDurationService`.
 */
export function formatMonokDurationMs(
  valueMs: number,
  options: MonokFormatDurationOptions = {}
): string {
  if (!Number.isFinite(valueMs)) return '0ms';
  const safeMs = Math.max(0, Math.floor(Math.abs(valueMs)));
  const maxUnits =
    options.maxUnits !== undefined && Number.isFinite(options.maxUnits) && options.maxUnits >= 1
      ? Math.floor(options.maxUnits)
      : 2;
  const compact = options.compact !== false;

  if (safeMs === 0) return compact ? '0ms' : '0 ms';

  let remaining = safeMs;
  const parts: string[] = [];
  for (const unit of UNITS) {
    if (remaining >= unit.ms || (unit.ms === 1 && parts.length === 0)) {
      const count = Math.floor(remaining / unit.ms);
      remaining %= unit.ms;
      parts.push(compact ? `${count}${unit.compact}` : `${count} ${unit.verbose}`);
      if (parts.length >= maxUnits) break;
    }
  }
  return parts.join(' ');
}

function parseFiniteMs(raw: string | null): number | null {
  if (raw === null || raw.trim() === '') return null;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : null;
}

function parseMaxUnits(raw: string | null): number {
  if (raw === null || raw.trim() === '') return 2;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed < 1) return 2;
  return Math.floor(parsed);
}

function parseCompactAttr(raw: string | null): boolean {
  if (raw === null) return true;
  const normalized = raw.trim().toLowerCase();
  if (normalized === 'false' || normalized === '0') return false;
  return true;
}

/**
 * Tier-2 Light DOM Web Component enhancer for `<mk-wc-duration-badge>`.
 * Attributes:
 * - `ms`: finite duration in milliseconds (negative values use absolute magnitude; non-finite renders `0ms`)
 * - `max-units`: maximum unit parts to display (default `2`)
 * - `compact`: compact unit suffix toggle (default `true`; `"false"` or `"0"` switches to verbose units)
 *
 * Non-destructive invariants:
 * - Writes exact ms tooltip to `title` and accessible description to `aria-label` without clobbering hand-authored values.
 * - Updates `textContent` only inside an empty/auto-written `[data-part="label"]` child or empty/auto-written host.
 * - Preserves host child content when `ms` attribute is absent.
 * - Guards disconnected `attributeChangedCallback`.
 */
export class MonokDurationBadgeElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['ms', 'max-units', 'compact'];
  }

  private lastAutoTitle: string | null = null;
  private lastAutoAriaLabel: string | null = null;
  private lastAutoLabel: string | null = null;
  private lastAutoHost: string | null = null;

  get ms(): number | null {
    const parsed = parseFiniteMs(this.getAttribute('ms'));
    return parsed === null ? null : Math.max(0, Math.floor(Math.abs(parsed)));
  }

  set ms(next: number | null) {
    if (next === null) {
      this.removeAttribute('ms');
      return;
    }
    this.setAttribute('ms', String(next));
  }

  get maxUnits(): number {
    return parseMaxUnits(this.getAttribute('max-units'));
  }

  set maxUnits(next: number) {
    this.setAttribute('max-units', String(parseMaxUnits(String(next))));
  }

  get compact(): boolean {
    return parseCompactAttr(this.getAttribute('compact'));
  }

  set compact(next: boolean) {
    this.setAttribute('compact', next ? 'true' : 'false');
  }

  get formatted(): string {
    if (!this.hasAttribute('ms')) return '';
    const parsed = parseFiniteMs(this.getAttribute('ms'));
    return formatMonokDurationMs(parsed ?? Number.NaN, {
      maxUnits: this.maxUnits,
      compact: this.compact,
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

  private getLabelTarget(): HTMLElement | null {
    const candidate = this.querySelector<HTMLElement>('[data-part="label"]');
    return candidate && candidate.closest(MONOK_DURATION_BADGE_TAG) === this ? candidate : null;
  }

  private clearAutoMeta(): void {
    if (this.lastAutoTitle !== null && this.getAttribute('title') === this.lastAutoTitle) {
      this.removeAttribute('title');
    }
    this.lastAutoTitle = null;

    if (
      this.lastAutoAriaLabel !== null &&
      this.getAttribute('aria-label') === this.lastAutoAriaLabel
    ) {
      this.removeAttribute('aria-label');
    }
    this.lastAutoAriaLabel = null;
  }

  private syncState(): void {
    const hasMs = this.hasAttribute('ms');
    const maxUnits = this.maxUnits;
    const compact = this.compact;

    this.setAttribute('data-scope', 'duration-badge');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }
    this.setAttribute('data-max-units', String(maxUnits));
    this.setAttribute('data-compact', compact ? 'true' : 'false');
    this.style.fontVariantNumeric = 'tabular-nums';

    if (!hasMs) {
      this.removeAttribute('data-ms');
      this.removeAttribute('data-formatted');
      this.removeAttribute('data-valid');
      this.setAttribute('data-empty', 'true');
      this.clearAutoMeta();
      return;
    }

    const parsed = parseFiniteMs(this.getAttribute('ms'));
    const isValid = parsed !== null;
    const safeMs = isValid ? Math.max(0, Math.floor(Math.abs(parsed))) : 0;
    const formatted = formatMonokDurationMs(isValid ? parsed : Number.NaN, {
      maxUnits,
      compact,
    });
    const exactTitle = `${safeMs} ms`;
    const ariaLabel = `${formatted} (${safeMs} ms)`;

    this.setAttribute('data-ms', String(safeMs));
    this.setAttribute('data-formatted', formatted);
    this.setAttribute('data-valid', isValid ? 'true' : 'false');
    this.setAttribute('data-empty', 'false');

    if (!this.hasAttribute('title') || this.getAttribute('title') === this.lastAutoTitle) {
      this.setAttribute('title', exactTitle);
      this.lastAutoTitle = exactTitle;
    }
    if (
      !this.hasAttribute('aria-label') ||
      this.getAttribute('aria-label') === this.lastAutoAriaLabel
    ) {
      this.setAttribute('aria-label', ariaLabel);
      this.lastAutoAriaLabel = ariaLabel;
    }

    const labelTarget = this.getLabelTarget();
    if (labelTarget) {
      if (
        labelTarget.children.length === 0 &&
        (labelTarget.textContent === '' || labelTarget.textContent === this.lastAutoLabel)
      ) {
        labelTarget.textContent = formatted;
        this.lastAutoLabel = formatted;
      }
      return;
    }

    if (
      this.children.length === 0 &&
      (this.textContent === '' || this.textContent === this.lastAutoHost)
    ) {
      this.textContent = formatted;
      this.lastAutoHost = formatted;
    }
  }
}

export function registerMonokDurationBadge(): boolean {
  return defineCustomElementOnce(MONOK_DURATION_BADGE_TAG, MonokDurationBadgeElement);
}
