/**
 * Zero-DOM ES2022 RFC 9110 Section 12.5.3 `Accept-Encoding` negotiator.
 * Honors `q=` quality weights (0..1), rejects duplicate `q=` parameters,
 * applies explicit `q=0` exclusions before wildcard `*`, and prefers server order on ties.
 */

const Q_RE = /^(?:0(?:\.\d{0,3})?|1(?:\.0{0,3})?)$/;
const CODING_RE = /^(?:\*|[a-z0-9-]+)$/i;

export function negotiateContentEncoding(
  header: string | null | undefined,
  supported: readonly string[] = ['br', 'gzip', 'identity'],
): string | null {
  if (supported.length === 0) return null;
  if (typeof header !== 'string' || !header.trim()) return 'identity';
  if (/[\r\n\0\x7f]/.test(header)) return null;

  const weights = new Map<string, number>();
  let validRanges = 0;
  for (const rawItem of header.split(',')) {
    const item = rawItem.trim();
    if (!item) continue;
    const parts = item.split(';');
    const coding = (parts[0] ?? '').trim().toLowerCase();
    if (!CODING_RE.test(coding)) continue;
    let q = 1;
    let seenQ = false;
    let ok = true;
    for (let i = 1; i < parts.length; i += 1) {
      const p = (parts[i] ?? '').trim();
      if (!p) continue;
      const eq = p.indexOf('=');
      if (eq <= 0) { ok = false; break; }
      const k = p.slice(0, eq).trim().toLowerCase();
      const v = p.slice(eq + 1).trim();
      if (k === 'q') {
        if (seenQ || !Q_RE.test(v)) { ok = false; break; }
        seenQ = true;
        q = Number(v);
      }
    }
    if (ok) {
      validRanges += 1;
      weights.set(coding, q);
    }
  }

  if (validRanges === 0) return null;

  let bestCoding: string | null = null;
  let bestQ = -1;
  const wildcardQ = weights.get('*');

  for (const cand of supported) {
    const lower = cand.trim().toLowerCase();
    if (!lower) continue;
    const explicit = weights.get(lower);
    const effectiveQ = explicit !== undefined ? explicit : (wildcardQ !== undefined ? wildcardQ : (lower === 'identity' ? 0.0001 : 0));
    if (effectiveQ <= 0) continue;
    if (effectiveQ > bestQ) {
      bestQ = effectiveQ;
      bestCoding = cand;
    }
  }

  return bestCoding;
}
