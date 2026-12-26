/**
 * Pure zero-DOM ES2022 URL slug & cross-OS safe filename sanitizer for uni-app
 * and WeChat Mini-Program runtimes, matching `MonokSlugService` and
 * `@monok-ui/core`.
 */

const WINDOWS_RESERVED = new Set([
  'con', 'prn', 'aux', 'nul',
  'com1', 'com2', 'com3', 'com4', 'com5', 'com6', 'com7', 'com8', 'com9',
  'lpt1', 'lpt2', 'lpt3', 'lpt4', 'lpt5', 'lpt6', 'lpt7', 'lpt8', 'lpt9',
]);

export function slugifyMp(raw: string, maxLength = 64): string {
  const cap = Number.isFinite(maxLength) ? Math.max(1, Math.floor(maxLength)) : 64;
  return raw
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, cap)
    .replace(/-+$/g, '');
}

export function sanitizeMpFilename(raw: string, fallback = 'export'): string {
  let cleaned = raw
    .trim()
    .replace(/[/\\:*?"<>|\u0000-\u001f\u007f]/g, '')
    .replace(/[. ]+$/g, '');
  if (!cleaned) cleaned = fallback;
  const stem = cleaned.split('.')[0]?.toLowerCase() ?? '';
  if (WINDOWS_RESERVED.has(stem)) cleaned = `_${cleaned}`;
  return cleaned.length > 120 ? cleaned.slice(0, 120) : cleaned;
}
