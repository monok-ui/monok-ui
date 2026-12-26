import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_RANGE_HEADER_BADGE_TAG = 'mk-wc-range-header-badge';

export type MonokRangeHeaderState = 'valid' | 'invalid';

export interface MonokResolvedByteRange {
  readonly start: number;
  readonly end: number;
  readonly length: number;
  readonly contentRange: string;
}

const SINGLE_RANGE_RE = /^bytes=(\d*)-(\d*)$/i;

function trimHttpOws(value: string): string {
  let start = 0;
  let end = value.length;
  while (start < end && (value[start] === ' ' || value[start] === '\t')) start += 1;
  while (end > start && (value[end - 1] === ' ' || value[end - 1] === '\t')) end -= 1;
  return value.slice(start, end);
}

/**
 * RFC 9110 Section 14.1.2 HTTP `Range: bytes=...` single-range parser.
 * Supports explicit (`bytes=0-99`), open-ended (`bytes=500-`), and suffix (`bytes=-200`) specs.
 * Rejects CRLF/NUL/DEL/C0 controls, non-bytes units, inverted intervals, overflow, `bytes=-`,
 * `bytes=-0`, multi-range specs, non-ASCII OWS stripping, and non-positive or non-safe `totalLength`.
 */
export function parseMonokByteRangeHeader(
  header: string | null | undefined,
  totalLength: number
): MonokResolvedByteRange | null {
  if (typeof header !== 'string') return null;
  if (/[\x00-\x08\x0a-\x1f\x7f]/.test(header)) return null;
  if (!Number.isSafeInteger(totalLength) || totalLength <= 0) return null;

  const trimmed = trimHttpOws(header);
  const match = SINGLE_RANGE_RE.exec(trimmed);
  if (!match) return null;

  const startRaw = match[1] ?? '';
  const endRaw = match[2] ?? '';
  if (!startRaw && !endRaw) return null;

  let start: number;
  let end: number;

  if (!startRaw) {
    const suffix = Number(endRaw);
    if (!Number.isSafeInteger(suffix) || suffix <= 0) return null;
    start = Math.max(0, totalLength - suffix);
    end = totalLength - 1;
  } else {
    start = Number(startRaw);
    if (!Number.isSafeInteger(start) || start < 0 || start >= totalLength) return null;
    if (!endRaw) {
      end = totalLength - 1;
    } else {
      end = Number(endRaw);
      if (!Number.isSafeInteger(end) || end < start) return null;
      end = Math.min(end, totalLength - 1);
    }
  }

  return {
    start,
    end,
    length: end - start + 1,
    contentRange: `bytes ${start}-${end}/${totalLength}`,
  };
}

/**
 * Tier-2 non-destructive Light DOM Web Component enhancer for `<mk-wc-range-header-badge>`.
 * Attributes:
 * - `header`: RFC 9110 `Range` header value (e.g. `bytes=0-99`)
 * - `total-length`: positive safe integer resource byte length
 */
export class MonokRangeHeaderBadgeElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['header', 'total-length'];
  }

  private lastAutoAriaLabel: string | null = null;
  private lastAutoTitle: string | null = null;
  private lastAutoRange: string | null = null;
  private lastAutoLength: string | null = null;
  private lastAutoHost: string | null = null;

  get header(): string {
    return this.getAttribute('header') ?? '';
  }

  set header(next: string) {
    this.setAttribute('header', next);
  }

  get totalLength(): number {
    const raw = (this.getAttribute('total-length') ?? '').trim();
    if (!raw || !/^\d+$/.test(raw)) return 0;
    const n = Number(raw);
    return Number.isSafeInteger(n) ? n : 0;
  }

  set totalLength(next: number) {
    this.setAttribute('total-length', String(next));
  }

  get resolved(): MonokResolvedByteRange | null {
    return parseMonokByteRangeHeader(this.header, this.totalLength);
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
    return candidate && candidate.closest(MONOK_RANGE_HEADER_BADGE_TAG) === this
      ? candidate
      : null;
  }

  private setAutoAttr(
    name: 'aria-label' | 'title',
    nextValue: string,
    lastValue: string | null
  ): string | null {
    if (!this.hasAttribute(name) || this.getAttribute(name) === lastValue) {
      this.setAttribute(name, nextValue);
      return nextValue;
    }
    return lastValue;
  }

  private writeAutoPart(
    target: HTMLElement | null,
    display: string,
    lastValue: string | null
  ): string | null {
    if (!target) return lastValue;
    if (
      target.children.length === 0 &&
      (target.textContent === '' || target.textContent === lastValue)
    ) {
      target.textContent = display;
      return display;
    }
    return lastValue;
  }

  private syncState(): void {
    this.setAttribute('data-scope', 'range-header-badge');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }
    if (!this.hasAttribute('role')) {
      this.setAttribute('role', 'status');
    }

    const resolved = this.resolved;
    const state: MonokRangeHeaderState = resolved ? 'valid' : 'invalid';
    this.setAttribute('data-state', state);
    this.setAttribute('data-valid', String(resolved !== null));
    if (resolved) {
      this.setAttribute('data-start', String(resolved.start));
      this.setAttribute('data-end', String(resolved.end));
      this.setAttribute('data-length', String(resolved.length));
    } else {
      this.removeAttribute('data-start');
      this.removeAttribute('data-end');
      this.removeAttribute('data-length');
    }

    const rangeText = resolved ? resolved.contentRange : 'Invalid range';
    const lengthText = resolved ? `${resolved.length} B` : '';
    const ariaText = lengthText ? `${rangeText} · ${lengthText}` : rangeText;

    this.lastAutoAriaLabel = this.setAutoAttr('aria-label', ariaText, this.lastAutoAriaLabel);
    this.lastAutoTitle = this.setAutoAttr('title', ariaText, this.lastAutoTitle);

    const rangePart = this.getPart('range');
    const lengthPart = this.getPart('length');
    if (rangePart || lengthPart) {
      this.lastAutoRange = this.writeAutoPart(rangePart, rangeText, this.lastAutoRange);
      if (lengthPart) {
        this.lastAutoLength = this.writeAutoPart(lengthPart, lengthText, this.lastAutoLength);
        lengthPart.hidden = !lengthText;
      }
      return;
    }

    if (
      this.children.length === 0 &&
      (this.textContent === '' || this.textContent === this.lastAutoHost)
    ) {
      this.textContent = ariaText;
      this.lastAutoHost = ariaText;
    }
  }
}

export function registerMonokRangeHeaderBadge(): boolean {
  return defineCustomElementOnce(MONOK_RANGE_HEADER_BADGE_TAG, MonokRangeHeaderBadgeElement);
}
