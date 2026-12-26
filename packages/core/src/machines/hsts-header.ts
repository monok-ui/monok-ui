/**
 * Zero-DOM ES2022 RFC 6797 `Strict-Transport-Security` (HSTS) parser and preload eligibility guard.
 * Rejects CRLF/NUL/DEL injection, duplicate directives, malformed `max-age`, and unknown directive payloads.
 */

const MAX_AGE_RE = /^\d+$/;
const HSTS_PRELOAD_MIN_SECONDS = 31_536_000;

export interface HstsPolicy {
  readonly maxAge: number;
  readonly includeSubDomains: boolean;
  readonly preload: boolean;
  readonly preloadEligible: boolean;
}

export function parseHstsHeader(header: string | null | undefined): HstsPolicy | null {
  if (typeof header !== 'string') return null;
  if (/[\x00-\x1f\x7f]/.test(header)) return null;
  const trimmed = header.trim();
  if (!trimmed) return null;

  let maxAge: number | null = null;
  let includeSubDomains = false;
  let preload = false;
  const seen = new Set<string>();

  for (const rawPart of trimmed.split(';')) {
    const part = rawPart.trim();
    if (!part) continue;
    const eq = part.indexOf('=');
    const name = (eq === -1 ? part : part.slice(0, eq)).trim().toLowerCase();
    if (!name || seen.has(name)) return null;
    seen.add(name);

    if (name === 'max-age') {
      if (eq === -1) return null;
      let val = part.slice(eq + 1).trim();
      if (val.startsWith('"') && val.endsWith('"') && val.length >= 2) {
        val = val.slice(1, -1);
      }
      if (!MAX_AGE_RE.test(val)) return null;
      const parsed = Number(val);
      if (!Number.isSafeInteger(parsed) || parsed < 0) return null;
      maxAge = parsed;
    } else if (name === 'includesubdomains') {
      if (eq !== -1) return null;
      includeSubDomains = true;
    } else if (name === 'preload') {
      if (eq !== -1) return null;
      preload = true;
    }
  }

  if (maxAge === null) return null;
  return {
    maxAge,
    includeSubDomains,
    preload,
    preloadEligible: maxAge >= HSTS_PRELOAD_MIN_SECONDS && includeSubDomains && preload,
  };
}

export function isHstsPreloadEligible(header: string | null | undefined): boolean {
  return parseHstsHeader(header)?.preloadEligible === true;
}
