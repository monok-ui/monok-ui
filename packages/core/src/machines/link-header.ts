/**
 * Zero-DOM ES2022 RFC 8288 Web Linking (`Link:`) HTTP header parser.
 * Splits entries with quote awareness so commas inside quoted `title="a, b"` parameters
 * never corrupt neighboring relations.
 */

export interface ParsedWebLink {
  readonly url: string;
  readonly rel: string;
  readonly title: string | null;
}

export interface PaginationLinks {
  readonly next: string | null;
  readonly prev: string | null;
  readonly first: string | null;
  readonly last: string | null;
}

function splitQuoteAware(input: string, delimiter: string): string[] {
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
    if (ch === delimiter && !inQuotes) {
      out.push(buf);
      buf = '';
    } else {
      buf += ch;
    }
  }
  out.push(buf);
  return out;
}

function unquoteParam(raw: string): string {
  const s = raw.trim();
  if (s.length >= 2 && s.startsWith('"') && s.endsWith('"')) {
    return s.slice(1, -1).replace(/\\(["\\])/g, '$1');
  }
  return s;
}

export function parseLinkHeader(header: string | null | undefined): ParsedWebLink[] {
  if (typeof header !== 'string') return [];
  if (/[\r\n\0\x7f]/.test(header)) return [];
  const results: ParsedWebLink[] = [];
  for (const rawEntry of splitQuoteAware(header, ',')) {
    const entry = rawEntry.trim();
    if (!entry) continue;
    const sections = splitQuoteAware(entry, ';');
    const urlPart = (sections[0] ?? '').trim();
    if (!urlPart.startsWith('<') || !urlPart.endsWith('>')) continue;
    const url = urlPart.slice(1, -1).trim();
    if (!url || /^(?:javascript|data|vbscript):/i.test(url)) continue;

    let rel = '';
    let title: string | null = null;
    for (let i = 1; i < sections.length; i += 1) {
      const seg = (sections[i] ?? '').trim();
      const eq = seg.indexOf('=');
      if (eq <= 0) continue;
      const key = seg.slice(0, eq).trim().toLowerCase();
      const val = unquoteParam(seg.slice(eq + 1));
      if (key === 'rel') rel = val.toLowerCase();
      else if (key === 'title' && val) title = val;
    }
    if (!rel) continue;
    for (const singleRel of rel.split(/\s+/).filter(Boolean)) {
      results.push({ url, rel: singleRel, title });
    }
  }
  return results;
}

export function getPaginationLinks(header: string | null | undefined): PaginationLinks {
  const links = parseLinkHeader(header);
  const find = (rel: string): string | null => links.find((l) => l.rel === rel)?.url ?? null;
  return {
    next: find('next'),
    prev: find('prev'),
    first: find('first'),
    last: find('last'),
  };
}
