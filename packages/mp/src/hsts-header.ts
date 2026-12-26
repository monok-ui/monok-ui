/**
 * Pure zero-DOM ES2022 RFC 6797 `Strict-Transport-Security` (HSTS) header parser &
 * preload eligibility checker for uni-app & WeChat Mini-Programs.
 */

const MAX_AGE_RE = /^\d+$/;
const DIRECTIVE_NAME_RE = /^[!#$%&'*+\-.^_`|~0-9A-Za-z]+$/;
const HSTS_PRELOAD_MIN_SECONDS = 31_536_000;

export interface MpHstsPolicy {
  readonly maxAge: number;
  readonly includeSubDomains: boolean;
  readonly preload: boolean;
  readonly preloadEligible: boolean;
}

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

function splitQuoteAwareSemicolons(input: string): string[] | null {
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
    if (ch === '"') {
      inQuotes = !inQuotes;
      buf += ch;
      continue;
    }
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

/**
 * Strictly parses an RFC 6797 `Strict-Transport-Security` header value.
 * - Rejects CRLF/NUL/DEL/C0 controls (allows HTAB per RFC 9110 §5.5).
 * - Uses quote-aware `;` splitting so quoted extension values cannot spoof directives.
 * - Rejects duplicate directives, invalid directive name tokens, malformed/overflowing `max-age`,
 *   and unexpected values on valueless flags (`includeSubDomains`, `preload`).
 */
export function parseMpHstsHeader(header: string | null | undefined): MpHstsPolicy | null {
  if (typeof header !== 'string' || hasUnsafeHeaderControlChars(header)) return null;
  const trimmed = trimHttpOws(header);
  if (!trimmed) return null;

  const segments = splitQuoteAwareSemicolons(trimmed);
  if (!segments) return null;

  let maxAge: number | null = null;
  let includeSubDomains = false;
  let preload = false;
  const seen = new Set<string>();

  for (const rawPart of segments) {
    const part = trimHttpOws(rawPart);
    if (!part) continue;
    const eq = part.indexOf('=');
    const name = trimHttpOws(eq === -1 ? part : part.slice(0, eq)).toLowerCase();
    if (!name || !DIRECTIVE_NAME_RE.test(name) || seen.has(name)) return null;
    seen.add(name);

    if (name === 'max-age') {
      if (eq === -1) return null;
      let val = trimHttpOws(part.slice(eq + 1));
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

/**
 * Returns `true` when the HSTS header satisfies preload eligibility
 * (`max-age >= 31536000`, `includeSubDomains`, and `preload`).
 */
export function isMpHstsPreloadEligible(header: string | null | undefined): boolean {
  return parseMpHstsHeader(header)?.preloadEligible === true;
}
