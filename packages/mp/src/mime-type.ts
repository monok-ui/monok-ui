/**
 * Pure zero-DOM ES2022 RFC 9110 Section 8.3.1 Media Type (MIME) parser & active-content safety guard
 * matching `packages/core/src/machines/mime-type.ts` for uni-app & WeChat Mini-Programs.
 * Zero DOM globals and zero `@monok-ui/core` runtime imports.
 */

export interface MpParsedMimeType {
  readonly type: string;
  readonly subtype: string;
  readonly essence: string;
  readonly charset: string | null;
  readonly isSafeInline: boolean;
}

const MIME_TOKEN_RE = /^[a-z0-9!#$&^_.+-]+$/i;
const UNSAFE_INLINE_ESSENCES = new Set([
  'text/html',
  'text/javascript',
  'text/ecmascript',
  'text/xml',
  'application/javascript',
  'application/x-javascript',
  'application/ecmascript',
  'application/xhtml+xml',
  'application/xml',
  'image/svg+xml',
]);

function hasUnsafeControlChars(value: string): boolean {
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i);
    if (code < 0x20 || code === 0x7f) return true;
  }
  return false;
}

export function parseMpMimeType(raw: string | null | undefined): MpParsedMimeType | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const segments = trimmed.split(';');
  const essenceRaw = (segments[0] ?? '').trim().toLowerCase();
  const slashIdx = essenceRaw.indexOf('/');
  if (slashIdx <= 0 || slashIdx !== essenceRaw.lastIndexOf('/')) return null;
  const type = essenceRaw.slice(0, slashIdx).trim();
  const subtype = essenceRaw.slice(slashIdx + 1).trim();
  if (!MIME_TOKEN_RE.test(type) || !MIME_TOKEN_RE.test(subtype)) return null;

  let charset: string | null = null;
  for (let i = 1; i < segments.length; i += 1) {
    const part = (segments[i] ?? '').trim();
    if (!part) continue;
    const eq = part.indexOf('=');
    if (eq <= 0) continue;
    const key = part.slice(0, eq).trim().toLowerCase();
    const val = part.slice(eq + 1).trim().replace(/^"(.*)"$/, '$1').trim();
    if (key === 'charset' && val && !hasUnsafeControlChars(val)) {
      charset = val.toLowerCase();
    }
  }

  const essence = `${type}/${subtype}`;
  return {
    type,
    subtype,
    essence,
    charset,
    isSafeInline: !UNSAFE_INLINE_ESSENCES.has(essence),
  };
}

export function matchesMpMimePattern(rawMime: string, pattern: string): boolean {
  const parsed = parseMpMimeType(rawMime);
  if (!parsed || typeof pattern !== 'string') return false;
  const p = (pattern.split(';')[0] ?? '').trim().toLowerCase();
  if (!p) return false;
  if (p === '*/*') return true;
  if (p.endsWith('/*')) {
    return parsed.type === p.slice(0, -2);
  }
  const patParsed = parseMpMimeType(p);
  return patParsed !== null && parsed.essence === patParsed.essence;
}
