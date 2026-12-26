/**
 * Zero-DOM ES2022 RFC 9110 Section 12.5.4 `Accept-Language` parser & BCP-47 negotiator.
 * Respects `q=` quality weights (0..1), explicit `q=0` exclusions, wildcard `*`, and prefix fallback.
 */

export interface AcceptLanguageRange {
  readonly tag: string;
  readonly quality: number;
}

const LANG_TAG_RE = /^(?:\*|[a-zA-Z]{1,8}(?:-[a-zA-Z0-9]{1,8})*)$/;
const Q_VALUE_RE = /^(?:0(?:\.\d{0,3})?|1(?:\.0{0,3})?)$/;

export function parseAcceptLanguage(header: string | null | undefined): AcceptLanguageRange[] {
  if (typeof header !== 'string') return [];
  const trimmed = header.trim();
  if (!trimmed) return [];

  const parsed: Array<AcceptLanguageRange & { order: number }> = [];
  const items = trimmed.split(',');
  for (let i = 0; i < items.length; i += 1) {
    const rawItem = (items[i] ?? '').trim();
    if (!rawItem) continue;
    const parts = rawItem.split(';');
    const tag = (parts[0] ?? '').trim().toLowerCase();
    if (!LANG_TAG_RE.test(tag)) continue;

    let quality = 1;
    let seenQ = false;
    let valid = true;
    for (let j = 1; j < parts.length; j += 1) {
      const param = (parts[j] ?? '').trim();
      if (!param) continue;
      const eq = param.indexOf('=');
      if (eq <= 0) {
        valid = false;
        break;
      }
      const key = param.slice(0, eq).trim().toLowerCase();
      const val = param.slice(eq + 1).trim();
      if (key === 'q') {
        if (seenQ || !Q_VALUE_RE.test(val)) {
          valid = false;
          break;
        }
        seenQ = true;
        quality = Number(val);
      }
    }
    if (!valid) continue;
    parsed.push({ tag, quality, order: i });
  }

  parsed.sort((a, b) => (b.quality !== a.quality ? b.quality - a.quality : a.order - b.order));
  return parsed.map(({ tag, quality }) => ({ tag, quality }));
}

function matchScore(candidateLower: string, rangeTag: string): number {
  if (rangeTag === candidateLower) return 3;
  if (rangeTag === '*') return 1;
  if (candidateLower.startsWith(`${rangeTag}-`) || rangeTag.startsWith(`${candidateLower}-`)) {
    return 2;
  }
  return 0;
}

function isExcludedByPrefix(candLower: string, excluded: ReadonlySet<string>, accepted: readonly AcceptLanguageRange[]): boolean {
  if (excluded.has(candLower)) return true;
  if (accepted.some((r) => r.tag === candLower)) return false;
  const parts = candLower.split('-');
  for (let len = parts.length - 1; len >= 1; len -= 1) {
    const prefix = parts.slice(0, len).join('-');
    if (excluded.has(prefix)) return true;
  }
  return false;
}

export function negotiateLanguage(
  header: string | null | undefined,
  supported: readonly string[],
  fallback?: string,
): string | null {
  if (supported.length === 0) return fallback ?? null;
  const ranges = parseAcceptLanguage(header);
  if (ranges.length === 0) return fallback ?? supported[0] ?? null;

  const excluded = new Set(ranges.filter((r) => r.quality === 0).map((r) => r.tag));
  const accepted = ranges.filter((r) => r.quality > 0);

  let bestLang: string | null = null;
  let bestQ = -1;
  let bestSpecificity = -1;
  let bestOrder = Number.MAX_SAFE_INTEGER;

  for (const cand of supported) {
    const candLower = cand.trim().toLowerCase();
    if (!candLower) continue;

    if (isExcludedByPrefix(candLower, excluded, accepted)) continue;

    for (let order = 0; order < accepted.length; order += 1) {
      const r = accepted[order]!;
      if (r.tag === '*' && excluded.has('*')) continue;
      const spec = matchScore(candLower, r.tag);
      if (spec === 0) continue;
      if (
        r.quality > bestQ ||
        (r.quality === bestQ && spec > bestSpecificity) ||
        (r.quality === bestQ && spec === bestSpecificity && order < bestOrder)
      ) {
        bestQ = r.quality;
        bestSpecificity = spec;
        bestOrder = order;
        bestLang = cand;
      }
    }
  }

  return bestLang ?? fallback ?? null;
}
