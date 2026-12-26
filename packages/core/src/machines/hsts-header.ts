/**
 * Zero-DOM ES2022 RFC 6797 `Strict-Transport-Security` (HSTS) parser and preload eligibility guard.
 * Uses quote-aware `;` splitting, strict HTTP token validation on directive names,
 * allows RFC 9110 §5.5 HTAB, and rejects duplicate directives and malformed `max-age` values.
 */

const MAX_AGE_RE = /^\d+$/;
const TOKEN_RE = /^[!#$%&'*+\-.^_`|~0-9A-Za-z]+$/;
const HSTS_PRELOAD_MIN_SECONDS = 31_536_000;

export interface HstsPolicy {
  readonly maxAge: number;
  readonly includeSubDomains: boolean;
  readonly preload: boolean;
  readonly preloadEligible: boolean;
}

function splitQuoteAwareSemicolon(input: string): string[] | null {
  const out: string[] = [];
  let buf = '';
  let inQuotes = false;
  let escaped = false;
  for (let i = 0; i < input.length; i += 1) {
    const ch = input[i]!;
    if (escaped) {
      buf += ch;
      escaped = false;
      continue;
    }
    if (ch === '\\' && inQuotes) {
      buf += ch;
      escaped = true;
      continue;
    }
    if (ch === '"') inQuotes = !inQuotes;
    if (ch === ';' && !inQuotes) {
      out.push(buf);
      buf = '';
    } else {
      buf += ch;
    }
  }
  if (inQuotes || escaped) return null;
  out.push(buf);
  return out;
}

export function parseHstsHeader(header: string | null | undefined): HstsPolicy | null {
  if (typeof header !== 'string') return null;
  if (/[\x00-\x08\x0a-\x1f\x7f]/.test(header)) return null;
  const trimmed = header.replace(/^[ \t]+|[ \t]+$/g, '');
  if (!trimmed) return null;

  const parts = splitQuoteAwareSemicolon(trimmed);
  if (!parts) return null;

  let maxAge: number | null = null;
  let includeSubDomains = false;
  let preload = false;
  const seen = new Set<string>();

  for (const rawPart of parts) {
    const part = rawPart.replace(/^[ \t]+|[ \t]+$/g, '');
    if (!part) continue;
    const eq = part.indexOf('=');
    const name = (eq === -1 ? part : part.slice(0, eq)).replace(/^[ \t]+|[ \t]+$/g, '').toLowerCase();
    if (!name || !TOKEN_RE.test(name) || seen.has(name)) return null;
    seen.add(name);

    if (name === 'max-age') {
      if (eq === -1) return null;
      let val = part.slice(eq + 1).replace(/^[ \t]+|[ \t]+$/g, '');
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
