/**
 * Zero-DOM ES2022 CWE-601 open-redirect-safe relative path validator.
 * Rejects protocol-relative URLs (`//evil.com`), backslash tricks (`/\evil.com`),
 * ASCII control characters (`/\t/evil.com`), and any origin change via `new URL`.
 */

const DUMMY_ORIGIN = 'https://monok.invalid';
const CONTROL_CHAR_RE = /[\u0000-\u001f\u007f]/;

export function isSafeRelativeRedirectPath(raw: string | null | undefined): boolean {
  if (typeof raw !== 'string' || raw.length === 0 || raw.length > 2048) return false;
  if (CONTROL_CHAR_RE.test(raw)) return false;
  if (!raw.startsWith('/') || raw.startsWith('//') || /^\/[/\\]/.test(raw)) return false;
  if (raw.includes('\\')) return false;
  try {
    const parsed = new URL(raw, DUMMY_ORIGIN);
    return parsed.origin === DUMMY_ORIGIN && parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function resolveSafeRedirect(raw: string | null | undefined, fallback = '/'): string {
  if (isSafeRelativeRedirectPath(raw)) return raw as string;
  return isSafeRelativeRedirectPath(fallback) ? fallback : '/';
}
