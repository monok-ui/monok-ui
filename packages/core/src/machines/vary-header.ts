/**
 * Zero-DOM ES2022 RFC 9110 Section 12.5.5 `Vary:` HTTP header parser, normalizer, and merger.
 * Rejects CRLF/NUL/DEL injection and invalid HTTP field-name tokens.
 */

const TOKEN_RE = /^[!#$%&'*+\-.^_`|~0-9A-Za-z]+$/;

export interface ParsedVaryHeader {
  readonly headers: string[];
  readonly wildcard: boolean;
}

export function parseVaryHeader(header: string | null | undefined): ParsedVaryHeader | null {
  if (typeof header !== 'string') return null;
  if (/[\x00-\x1f\x7f]/.test(header)) return null;
  const trimmed = header.trim();
  if (!trimmed) return { headers: [], wildcard: false };

  const seen = new Set<string>();
  const out: string[] = [];
  let wildcard = false;

  for (const rawPart of trimmed.split(',')) {
    const token = rawPart.trim();
    if (!token) continue;
    if (token === '*') {
      wildcard = true;
      continue;
    }
    if (!TOKEN_RE.test(token)) return null;
    const lower = token.toLowerCase();
    if (!seen.has(lower)) {
      seen.add(lower);
      out.push(lower);
    }
  }

  return wildcard ? { headers: ['*'], wildcard: true } : { headers: out, wildcard: false };
}

export function mergeVaryHeaders(...headers: Array<string | null | undefined>): string | null {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const h of headers) {
    if (h === null || h === undefined || h === '') continue;
    const parsed = parseVaryHeader(h);
    if (!parsed) return null;
    if (parsed.wildcard) return '*';
    for (const name of parsed.headers) {
      if (!seen.has(name)) {
        seen.add(name);
        out.push(name);
      }
    }
  }
  return out.join(', ');
}
