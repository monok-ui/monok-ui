/**
 * Pure zero-DOM ES2022 RFC 9110 Section 12.5.3 `Accept-Encoding` negotiator
 * for uni-app & WeChat Mini-Programs.
 * Zero DOM globals and zero `@monok-ui/core` runtime imports.
 */

export interface MpAcceptEncodingRange {
  readonly coding: string;
  readonly quality: number;
}

export interface MpContentEncodingOptions {
  /**
   * Tie-breaking strategy when two supported codings share the same effective quality weight.
   * - `'server'` (default, matches `@monok-ui/core`): prefers earlier position in `supported`.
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

/**
 * Parses an RFC 9110 §12.5.3 `Accept-Encoding` header.
 * Rejects control characters, malformed codings, invalid `q=` values, and duplicate `q=` params.
 * Sorted by descending quality, then header order.
 */
export function parseMpAcceptEncoding(
  header: string | null | undefined
): MpAcceptEncodingRange[] {
  if (typeof header !== 'string' || hasUnsafeHeaderControlChars(header)) return [];
  const trimmed = header.trim();
  if (!trimmed) return [];

  const parsed: Array<MpAcceptEncodingRange & { order: number }> = [];
  const items = trimmed.split(',');
  for (let i = 0; i < items.length; i += 1) {
    const item = (items[i] ?? '').trim();
    if (!item) continue;
    const parts = item.split(';');
    const coding = (parts[0] ?? '').trim().toLowerCase();
    if (!CODING_RE.test(coding)) continue;

    let q = 1;
    let seenQ = false;
    let valid = true;
    for (let j = 1; j < parts.length; j += 1) {
      const p = (parts[j] ?? '').trim();
      if (!p) continue;
      const eq = p.indexOf('=');
      if (eq <= 0) {
        valid = false;
        break;
      }
      const k = p.slice(0, eq).trim().toLowerCase();
      const v = p.slice(eq + 1).trim();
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
 * - Tie-breaks equal quality weights using `options.tieBreak` (default `'server'`).
 */
export function negotiateMpContentEncoding(
  header: string | null | undefined,
  supported: readonly string[] = ['br', 'gzip', 'identity'],
  options?: MpContentEncodingOptions
): string | null {
  if (supported.length === 0) return null;
  const tieBreak = options?.tieBreak ?? 'server';
  const identityCandidate = supported.find((s) => s.trim().toLowerCase() === 'identity') ?? null;

  if (typeof header !== 'string' || !header.trim()) {
    return identityCandidate;
  }
  if (hasUnsafeHeaderControlChars(header)) return null;

  const ranges = parseMpAcceptEncoding(header);
  if (ranges.length === 0) {
    return identityCandidate;
  }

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
    const prev = weights.get(r.coding);
    if (prev === undefined) {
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
    const lower = cand.trim().toLowerCase();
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
