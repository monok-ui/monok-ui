/**
 * Pure zero-DOM ES2022 RFC 8288 Web Linking (`Link:`) HTTP header parser & pagination helper
 * for uni-app & WeChat Mini-Programs.
 * Zero DOM globals and zero `@monok-ui/core` runtime imports.
 */

export interface MpParsedWebLink {
  readonly url: string;
  readonly rel: string;
  readonly title: string | null;
}

export interface MpPaginationLinks {
  readonly next: string | null;
  readonly prev: string | null;
  readonly first: string | null;
  readonly last: string | null;
}

const UNSAFE_SCHEME_RE = /^(?:javascript|data|vbscript):/i;
const CONTROL_AND_SPACE_RE = /[\u0000-\u0020\u007f]+/g;

function hasUnsafeHeaderControlChars(value: string): boolean {
  // Reject CRLF, NUL, DEL, and all C0 controls except HTAB (\t) per RFC 9110 §5.5.
  return /[\x00-\x08\x0a-\x1f\x7f]/.test(value);
}

function isBlockedLinkTarget(url: string): boolean {
  if (!url || url.includes('<') || url.includes('>')) return true;
  const normalized = url.replace(CONTROL_AND_SPACE_RE, '');
  return !normalized || UNSAFE_SCHEME_RE.test(normalized);
}

function splitQuoteAware(input: string, delimiter: string): string[] | null {
  const out: string[] = [];
  let buf = '';
  let inQuotes = false;
  let inAngle = false;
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
    if (ch === '"' && !inAngle) {
      inQuotes = !inQuotes;
      buf += ch;
      continue;
    }
    if (!inQuotes) {
      if (ch === '<') {
        if (inAngle) return null;
        inAngle = true;
      } else if (ch === '>') {
        if (!inAngle) return null;
        inAngle = false;
      }
    }
    if (ch === delimiter && !inQuotes && !inAngle) {
      out.push(buf);
      buf = '';
    } else {
      buf += ch;
    }
  }
  if (inQuotes || inAngle || escaped) return null;
  out.push(buf);
  return out;
}

function unquoteParam(raw: string): string {
  const s = raw.trim();
  if (s.length >= 2 && s.startsWith('"') && s.endsWith('"')) {
    return s.slice(1, -1).replace(/\\(.)/g, '$1');
  }
  return s;
}

/**
 * Parses an RFC 8288 `Link:` header with quote-aware splitting, keeping the first `rel`
 * parameter per link entry and rejecting CRLF/NUL/DEL/C0 controls and dangerous target schemes
 * (including tab/space-obfuscated `javascript:`, `data:`, and `vbscript:` URLs).
 */
export function parseMpLinkHeader(header: string | null | undefined): MpParsedWebLink[] {
  if (typeof header !== 'string' || hasUnsafeHeaderControlChars(header)) return [];
  const entries = splitQuoteAware(header, ',');
  if (!entries) return [];

  const results: MpParsedWebLink[] = [];
  for (const rawEntry of entries) {
    const entry = rawEntry.trim();
    if (!entry) continue;
    const sections = splitQuoteAware(entry, ';');
    if (!sections) continue;
    const urlPart = (sections[0] ?? '').trim();
    if (!urlPart.startsWith('<') || !urlPart.endsWith('>')) continue;
    const url = urlPart.slice(1, -1).trim();
    if (isBlockedLinkTarget(url)) continue;

    let rel = '';
    let seenRel = false;
    let title: string | null = null;
    for (let i = 1; i < sections.length; i += 1) {
      const seg = (sections[i] ?? '').trim();
      const eq = seg.indexOf('=');
      if (eq <= 0) continue;
      const key = seg.slice(0, eq).trim().toLowerCase();
      const val = unquoteParam(seg.slice(eq + 1));
      if (key === 'rel') {
        if (!seenRel) {
          seenRel = true;
          rel = val.toLowerCase();
        }
      } else if (key === 'title' && val && title === null) {
        title = val;
      }
    }
    if (!rel) continue;
    for (const singleRel of rel.split(/\s+/).filter(Boolean)) {
      results.push({ url, rel: singleRel, title });
    }
  }
  return results;
}

/**
 * Extracts standard pagination links (`next`, `prev`, `first`, `last`) from an RFC 8288 `Link:` header.
 */
export function getMpPaginationLinks(header: string | null | undefined): MpPaginationLinks {
  const links = parseMpLinkHeader(header);
  const find = (rel: string): string | null => links.find((l) => l.rel === rel)?.url ?? null;
  return {
    next: find('next'),
    prev: find('prev'),
    first: find('first'),
    last: find('last'),
  };
}
