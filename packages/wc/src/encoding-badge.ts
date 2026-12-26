import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_ENCODING_BADGE_TAG = 'mk-wc-encoding-badge';

export type MonokEncodingState = 'matched' | 'none';

export interface MonokAcceptEncodingRange {
  readonly coding: string;
  readonly quality: number;
}

export interface MonokContentEncodingOptions {
  /**
   * Tie-breaking strategy when two supported codings share the same effective quality weight.
   * - `'server'` (default): prefers earlier position in `supported`.
   * - `'client'`: prefers earlier position in the `Accept-Encoding` header.
   */
  readonly tieBreak?: 'server' | 'client';
}

const Q_RE = /^(?:0(?:\.\d{0,3})?|1(?:\.0{0,3})?)$/;
const CODING_RE = /^(?:\*|[a-z0-9-]+)$/i;

function hasUnsafeHeaderControlChars(value: string): boolean {
  // Reject CRLF, NUL, DEL, and all C0 controls except HTAB (\t) per RFC 9110 §5.5.
  return /[\x00-\x08\x0a-\x1f\x7f]/.test(value);
}

function trimHttpOws(value: string): string {
  let start = 0;
  let end = value.length;
  while (start < end && (value[start] === ' ' || value[start] === '\t')) start += 1;
  while (end > start && (value[end - 1] === ' ' || value[end - 1] === '\t')) end -= 1;
  return value.slice(start, end);
}

/**
 * Parses an RFC 9110 §12.5.3 `Accept-Encoding` header.
 * Rejects CRLF/NUL/DEL/C0 controls, malformed codings, invalid `q=` values, and duplicate `q=` params.
 * Sorted by descending quality, then header order.
 */
export function parseMonokAcceptEncoding(
  header: string | null | undefined
): MonokAcceptEncodingRange[] {
  if (typeof header !== 'string' || hasUnsafeHeaderControlChars(header)) return [];
  const trimmed = trimHttpOws(header);
  if (!trimmed) return [];

  const parsed: Array<MonokAcceptEncodingRange & { order: number }> = [];
  const items = trimmed.split(',');
  for (let i = 0; i < items.length; i += 1) {
    const item = trimHttpOws(items[i] ?? '');
    if (!item) continue;
    const parts = item.split(';');
    const coding = trimHttpOws(parts[0] ?? '').toLowerCase();
    if (!CODING_RE.test(coding)) continue;

    let q = 1;
    let seenQ = false;
    let valid = true;
    for (let j = 1; j < parts.length; j += 1) {
      const p = trimHttpOws(parts[j] ?? '');
      if (!p) continue;
      const eq = p.indexOf('=');
      if (eq <= 0) {
        valid = false;
        break;
      }
      const k = trimHttpOws(p.slice(0, eq)).toLowerCase();
      const v = trimHttpOws(p.slice(eq + 1));
      if (k === 'q') {
        if (seenQ || !Q_RE.test(v)) {
          valid = false;
          break;
        }
        seenQ = true;
        q = Number(v);
      }
    }
    if (!valid) continue;
    parsed.push({ coding, quality: q, order: i });
  }

  parsed.sort((a, b) => (b.quality !== a.quality ? b.quality - a.quality : a.order - b.order));
  return parsed.map(({ coding, quality }) => ({ coding, quality }));
}

/**
 * Negotiates a single content coding per RFC 9110 §12.5.3.
 * - Rejects CRLF/NUL/DEL/C0 controls and duplicate `q=` params.
 * - Applies explicit `q=0` exclusions before wildcard `*` matching.
 * - Treats duplicate coding entries conservatively (`q=0` wins if present).
 * - Returns `identity` for empty headers only when `identity` is present in `supported`.
 * - Returns `null` when a non-empty header has zero valid ranges (avoids bypassing malformed `identity;q=0`).
 * - Tie-breaks equal quality weights using `options.tieBreak` (default `'server'`).
 */
export function negotiateMonokContentEncoding(
  header: string | null | undefined,
  supported: readonly string[] = ['br', 'gzip', 'identity'],
  options?: MonokContentEncodingOptions
): string | null {
  if (supported.length === 0) return null;
  const tieBreak = options?.tieBreak ?? 'server';
  const identityCandidate =
    supported.find((s) => trimHttpOws(s).toLowerCase() === 'identity') ?? null;

  if (typeof header !== 'string') return identityCandidate;
  if (hasUnsafeHeaderControlChars(header)) return null;
  if (!trimHttpOws(header)) return identityCandidate;

  const ranges = parseMonokAcceptEncoding(header);
  if (ranges.length === 0) return null;

  const weights = new Map<string, number>();
  const orders = new Map<string, number>();
  const excluded = new Set<string>();

  for (let idx = 0; idx < ranges.length; idx += 1) {
    const r = ranges[idx]!;
    if (r.quality === 0) {
      excluded.add(r.coding);
      weights.set(r.coding, 0);
      continue;
    }
    if (excluded.has(r.coding)) continue;
    if (!weights.has(r.coding)) {
      weights.set(r.coding, r.quality);
      orders.set(r.coding, idx);
    }
  }

  const wildcardQ = excluded.has('*') ? 0 : weights.get('*');
  const wildcardOrder = orders.get('*') ?? Number.POSITIVE_INFINITY;

  let bestCoding: string | null = null;
  let bestQ = -1;
  let bestOrder = Number.POSITIVE_INFINITY;

  for (const cand of supported) {
    const lower = trimHttpOws(cand).toLowerCase();
    if (!lower) continue;
    if (excluded.has(lower)) continue;

    const explicitQ = weights.get(lower);
    let effectiveQ: number;
    let effectiveOrder: number;
    if (explicitQ !== undefined) {
      effectiveQ = explicitQ;
      effectiveOrder = orders.get(lower) ?? Number.POSITIVE_INFINITY;
    } else if (wildcardQ !== undefined) {
      effectiveQ = wildcardQ;
      effectiveOrder = wildcardOrder;
    } else if (lower === 'identity') {
      effectiveQ = 0.0001;
      effectiveOrder = Number.POSITIVE_INFINITY;
    } else {
      effectiveQ = 0;
      effectiveOrder = Number.POSITIVE_INFINITY;
    }

    if (effectiveQ <= 0) continue;

    const winsTie = tieBreak === 'client' && effectiveOrder < bestOrder;
    if (effectiveQ > bestQ || (effectiveQ === bestQ && winsTie)) {
      bestQ = effectiveQ;
      bestOrder = effectiveOrder;
      bestCoding = cand;
    }
  }

  return bestCoding;
}

/**
 * Tier-2 non-destructive Light DOM Web Component enhancer for `<mk-wc-encoding-badge>`.
 * Attributes:
 * - `header`: raw RFC 9110 §12.5.3 `Accept-Encoding` header value
 * - `supported`: comma-separated supported codings (default `br,gzip,identity`)
 * - `tie-break`: `'server'` (default) or `'client'`
 */
export class MonokEncodingBadgeElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['header', 'supported', 'tie-break'];
  }

  private lastAutoAriaLabel: string | null = null;
  private lastAutoTitle: string | null = null;
  private lastAutoEncoding: string | null = null;
  private lastAutoStatus: string | null = null;
  private lastAutoHost: string | null = null;

  get header(): string {
    return this.getAttribute('header') ?? '';
  }

  set header(next: string) {
    this.setAttribute('header', next);
  }

  get supported(): string[] {
    const raw = this.getAttribute('supported');
    if (raw === null) return ['br', 'gzip', 'identity'];
    return raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }

  set supported(next: string[]) {
    this.setAttribute('supported', next.join(','));
  }

  get negotiated(): string | null {
    const tieBreak = this.getAttribute('tie-break') === 'client' ? 'client' : 'server';
    return negotiateMonokContentEncoding(this.header, this.supported, { tieBreak });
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
    return candidate && candidate.closest(MONOK_ENCODING_BADGE_TAG) === this ? candidate : null;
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
    this.setAttribute('data-scope', 'encoding-badge');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }
    if (!this.hasAttribute('role')) {
      this.setAttribute('role', 'status');
    }

    const negotiated = this.negotiated;
    const state: MonokEncodingState = negotiated ? 'matched' : 'none';
    this.setAttribute('data-state', state);
    this.setAttribute('data-matched', String(negotiated !== null));
    if (negotiated) {
      this.setAttribute('data-encoding', negotiated);
    } else {
      this.removeAttribute('data-encoding');
    }

    const encodingText = negotiated ?? 'No match';
    const statusText = negotiated ? 'Negotiated' : '406';
    const ariaText = `${encodingText} · ${statusText}`;

    this.lastAutoAriaLabel = this.setAutoAttr('aria-label', ariaText, this.lastAutoAriaLabel);
    this.lastAutoTitle = this.setAutoAttr('title', ariaText, this.lastAutoTitle);

    const encodingPart = this.getPart('encoding');
    const statusPart = this.getPart('status');
    if (encodingPart || statusPart) {
      this.lastAutoEncoding = this.writeAutoPart(
        encodingPart,
        encodingText,
        this.lastAutoEncoding
      );
      this.lastAutoStatus = this.writeAutoPart(statusPart, statusText, this.lastAutoStatus);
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

export function registerMonokEncodingBadge(): boolean {
  return defineCustomElementOnce(MONOK_ENCODING_BADGE_TAG, MonokEncodingBadgeElement);
}
