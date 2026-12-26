/**
 * Zero-DOM ES2022 RFC 9110 HTTP Header validator & Cache-Control / Content-Disposition helper (140th subpath milestone!).
 * Rejects CRLF injection (`\r`, `\n`, `\0`), invalid `tchar` header names, and unsafe control chars.
 */

const TCHAR_RE = /^[!#$%&'*+\-.^_`|~0-9A-Za-z]+$/;

export function isValidHttpHeaderName(name: string): boolean {
  return name.length > 0 && TCHAR_RE.test(name);
}

export function isValidHttpHeaderValue(value: string): boolean {
  if (/[\r\n\0\x7f]/.test(value)) return false;
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i);
    if (code < 0x20 && code !== 0x09) return false;
  }
  return true;
}

export function parseCacheControlMaxAge(headerValue: string): number | null {
  if (!isValidHttpHeaderValue(headerValue)) return null;
  const parts = headerValue.split(',').map((p) => p.trim().toLowerCase());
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

export function parseContentDispositionFilename(headerValue: string): string | null {
  if (!isValidHttpHeaderValue(headerValue)) return null;
  const extMatch = /(?:^|;)\s*filename\*\s*=\s*UTF-8''([^;\s]*)/i.exec(headerValue);
  let rawName: string | null = null;
  if (extMatch) {
    if (!extMatch[1]) return null;
    try {
      rawName = decodeURIComponent(extMatch[1]);
    } catch {
      return null;
    }
    if (!isValidHttpHeaderValue(rawName)) return null;
  } else {
    const quoted = /(?:^|;)\s*filename\s*=\s*"([^"]+)"/i.exec(headerValue);
    const bare = /(?:^|;)\s*filename\s*=\s*([^;\s"]+)/i.exec(headerValue);
    rawName = quoted?.[1] ?? bare?.[1] ?? null;
  }
  if (!rawName) return null;
  // Strip any directory prefix to block path traversal
  const base = rawName.split(/[/\\]/).pop()?.trim() ?? '';
  if (!base || base === '.' || base === '..') return null;
  return base;
}
