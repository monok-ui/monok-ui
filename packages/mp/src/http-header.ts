/**
 * Pure zero-DOM ES2022 RFC 9110 HTTP Header validator & Cache-Control / Content-Disposition helper
 * matching `packages/core/src/machines/http-header.ts` for uni-app & WeChat Mini-Programs.
 * Zero DOM globals and zero `@monok-ui/core` runtime imports.
 */

const TCHAR_RE = /^[!#$%&'*+\-.^_`|~0-9A-Za-z]+$/;

export function isValidMpHttpHeaderName(name: string): boolean {
  return name.length > 0 && TCHAR_RE.test(name);
}

export function isValidMpHttpHeaderValue(value: string): boolean {
  if (/[\r\n\0\x7f]/.test(value)) return false;
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i);
    if (code < 0x20 && code !== 0x09) return false;
  }
  return true;
}

export function parseMpCacheControlMaxAge(headerValue: string): number | null {
  if (!isValidMpHttpHeaderValue(headerValue)) return null;
  const parts = headerValue.split(',').map((p) => p.trim().toLowerCase());
  // RFC 9111: `no-store` forbids caching regardless of directive ordering.
  if (parts.includes('no-store')) return null;
  for (const part of parts) {
    if (part.startsWith('max-age=')) {
      const raw = part.slice('max-age='.length);
      if (!/^\d+$/.test(raw)) return null;
      const n = Number(raw);
      return Number.isSafeInteger(n) ? n : null;
    }
  }
  return null;
}

export function parseMpContentDispositionFilename(headerValue: string): string | null {
  if (!isValidMpHttpHeaderValue(headerValue)) return null;
  const extMatch = /filename\*\s*=\s*UTF-8''([^;\s]*)/i.exec(headerValue);
  let rawName: string | null = null;
  if (extMatch) {
    const encoded = extMatch[1] ?? '';
    if (!encoded) return null;
    try {
      rawName = decodeURIComponent(encoded);
    } catch {
      return null;
    }
    if (!isValidMpHttpHeaderValue(rawName)) return null;
  } else {
    const quoted = /filename\s*=\s*"([^"]+)"/i.exec(headerValue);
    const bare = /filename\s*=\s*([^;\s"]+)/i.exec(headerValue);
    rawName = quoted?.[1] ?? bare?.[1] ?? null;
  }
  if (!rawName) return null;
  // Strip any directory prefix to block path traversal.
  const base = rawName.split(/[/\\]/).pop()?.trim() ?? '';
  if (!base || base === '.' || base === '..') return null;
  return base;
}
