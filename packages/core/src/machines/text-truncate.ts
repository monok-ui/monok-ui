/**
 * Zero-DOM ES2022 code-point-safe text truncation helpers (end & middle ellipsis)
 * preserving file extensions, commit SHAs, and wallet/API key suffixes.
 */

export function truncateEnd(text: string, maxLength: number, ellipsis = '…'): string {
  const safeMax = Number.isFinite(maxLength) ? Math.max(0, Math.floor(maxLength)) : 0;
  if (safeMax === 0) return '';
  const chars = Array.from(text);
  if (chars.length <= safeMax) return text;
  const eLen = Array.from(ellipsis).length;
  if (safeMax <= eLen) return chars.slice(0, safeMax).join('');
  return chars.slice(0, safeMax - eLen).join('') + ellipsis;
}

export function truncateMiddle(
  text: string,
  headChars = 6,
  tailChars = 4,
  ellipsis = '…'
): string {
  const head = Number.isFinite(headChars) ? Math.max(0, Math.floor(headChars)) : 0;
  const tail = Number.isFinite(tailChars) ? Math.max(0, Math.floor(tailChars)) : 0;
  const chars = Array.from(text);
  const eLen = Array.from(ellipsis).length;
  if (chars.length <= head + tail + eLen) return text;
  return `${chars.slice(0, head).join('')}${ellipsis}${tail > 0 ? chars.slice(-tail).join('') : ''}`;
}
