/**
 * Zero-DOM ES2022 `DownloadTrigger` descriptor helper inspired by Ark UI v5.
 * Validates safe download filenames (anti-path-traversal, anti-CRLF) and MIME essence tokens.
 */

const MIME_RE = /^[a-z0-9][a-z0-9!#$&^_.+-]*\/[a-z0-9][a-z0-9!#$&^_.+-]*$/i;
const WINDOWS_RESERVED_RE = /^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\..*)?$/i;

export interface DownloadDescriptor {
  readonly fileName: string;
  readonly mimeType: string;
  readonly valid: boolean;
}

export function sanitizeDownloadFilename(raw: string | null | undefined, fallback = 'download.txt'): string {
  if (typeof raw !== 'string') return fallback;
  const cleaned = raw
    .replace(/[\x00-\x1f\x7f\\/:*?"<>|]/g, '-')
    .replace(/\.{2,}/g, '')
    .replace(/-{2,}/g, '-')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^[-.\s]+/, '')
    .replace(/[-.\s]+$/, '');
  if (!cleaned || WINDOWS_RESERVED_RE.test(cleaned)) return fallback;
  return cleaned.slice(0, 128);
}

export function createDownloadDescriptor(
  fileName: string,
  mimeType = 'application/octet-stream',
): DownloadDescriptor {
  const safeName = sanitizeDownloadFilename(fileName);
  const essence = (mimeType || '').split(';')[0]?.trim().toLowerCase() ?? '';
  const validMime = MIME_RE.test(essence);
  return {
    fileName: safeName,
    mimeType: validMime ? essence : 'application/octet-stream',
    valid: validMime && safeName.length > 0,
  };
}
