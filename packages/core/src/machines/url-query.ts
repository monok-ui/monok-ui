/**
 * Zero-DOM ES2022 deterministic URL query parser, safe merger (blocks prototype pollution keys),
 * and canonically sorted serializer for shareable filter URLs.
 */

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export function parseSafeQuery(rawSearch: string): Record<string, string> {
  const cleaned = rawSearch.startsWith('?') ? rawSearch.slice(1) : rawSearch;
  const out: Record<string, string> = Object.create(null) as Record<string, string>;
  if (!cleaned) return out;
  for (const part of cleaned.split('&')) {
    if (!part) continue;
    const eq = part.indexOf('=');
    const rawKey = eq >= 0 ? part.slice(0, eq) : part;
    const rawVal = eq >= 0 ? part.slice(eq + 1) : '';
    let key: string;
    let val: string;
    try {
      key = decodeURIComponent(rawKey.replace(/\+/g, ' '));
      val = decodeURIComponent(rawVal.replace(/\+/g, ' '));
    } catch {
      continue;
    }
    if (!key || FORBIDDEN_KEYS.has(key)) continue;
    out[key] = val;
  }
  return out;
}

export function mergeSafeQuery(
  base: Record<string, string>,
  patch: Record<string, string | null | undefined>
): Record<string, string> {
  const next: Record<string, string> = Object.create(null) as Record<string, string>;
  for (const [k, v] of Object.entries(base)) {
    if (!FORBIDDEN_KEYS.has(k)) next[k] = v;
  }
  for (const [k, v] of Object.entries(patch)) {
    if (!k || FORBIDDEN_KEYS.has(k)) continue;
    if (v === null || v === undefined || v === '') delete next[k];
    else next[k] = v;
  }
  return next;
}

export function stringifySafeQuery(params: Record<string, string>): string {
  const keys = Object.keys(params)
    .filter((k) => !FORBIDDEN_KEYS.has(k) && params[k] !== '')
    .sort();
  if (keys.length === 0) return '';
  return `?${keys.map((k) => `${encodeURIComponent(k)}=${encodeURIComponent(params[k]!)}`).join('&')}`;
}
