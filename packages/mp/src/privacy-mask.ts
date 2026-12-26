/**
 * Pure zero-DOM ES2022 PII & secret masking helpers for uni-app and WeChat
 * Mini-Program runtimes, matching Swift/Kotlin `MonokPrivacyMaskService` and
 * `@monok-ui/core`.
 */

export function maskMpLast4(raw: string, maskChar = '•'): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  const chars = Array.from(trimmed);
  if (chars.length <= 4) return maskChar.repeat(chars.length);
  return `${maskChar.repeat(4)} ${chars.slice(-4).join('')}`;
}

export function maskMpSecret(raw: string, visiblePrefix = 3, visibleSuffix = 4): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  const chars = Array.from(trimmed);
  const pre = Number.isFinite(visiblePrefix) ? Math.max(0, Math.floor(visiblePrefix)) : 0;
  const suf = Number.isFinite(visibleSuffix) ? Math.max(0, Math.floor(visibleSuffix)) : 0;
  if (chars.length <= pre + suf + 2) {
    return '•'.repeat(Math.max(4, chars.length));
  }
  const start = pre > 0 ? chars.slice(0, pre).join('') : '';
  const end = suf > 0 ? chars.slice(-suf).join('') : '';
  return `${start}••••${end}`;
}

export function maskMpEmail(raw: string): string {
  const trimmed = raw.trim();
  const at = trimmed.indexOf('@');
  if (at <= 0 || at >= trimmed.length - 1) {
    return maskMpSecret(trimmed, 0, 0);
  }
  const local = Array.from(trimmed.slice(0, at));
  const domain = trimmed.slice(at + 1);
  const head = local.length <= 1 ? '*' : `${local[0]}***`;
  return `${head}@${domain}`;
}
