export interface MpTruncateOptions {
  /** Ellipsis token inserted at truncation boundary (default `'…'`). */
  ellipsis?: string;
}

export interface MpTruncateMiddleOptions extends MpTruncateOptions {
  /** Minimum characters preserved at the end when space allows (default `4`). */
  keepEnd?: number;
}

function toCodePoints(input: string): string[] {
  return Array.from(input);
}

/**
 * Pure zero-DOM ES2022 Unicode code-point-safe end truncator safe for
 * uni-app and WeChat Mini-Program runtimes. Never splits surrogate pairs.
 */
export function truncateMpEnd(
  text: string,
  maxLength: number,
  options: MpTruncateOptions = {}
): string {
  if (!text) return '';
  if (!Number.isFinite(maxLength) || maxLength <= 0) return '';

  const limit = Math.trunc(maxLength);
  const chars = toCodePoints(text);
  if (chars.length <= limit) return text;

  const ellipsis = options.ellipsis ?? '…';
  const ellipsisChars = toCodePoints(ellipsis);
  if (limit <= ellipsisChars.length) {
    return ellipsisChars.slice(0, limit).join('');
  }

  const headCount = limit - ellipsisChars.length;
  return chars.slice(0, headCount).join('') + ellipsis;
}

/**
 * Pure zero-DOM ES2022 Unicode code-point-safe middle truncator ideal for
 * file names, hashes, and paths (e.g. `report-2026-final.tar.gz` -> `report…r.gz`).
 */
export function truncateMpMiddle(
  text: string,
  maxLength: number,
  options: MpTruncateMiddleOptions = {}
): string {
  if (!text) return '';
  if (!Number.isFinite(maxLength) || maxLength <= 0) return '';

  const limit = Math.trunc(maxLength);
  const chars = toCodePoints(text);
  if (chars.length <= limit) return text;

  const ellipsis = options.ellipsis ?? '…';
  const ellipsisChars = toCodePoints(ellipsis);
  if (limit <= ellipsisChars.length) {
    return ellipsisChars.slice(0, limit).join('');
  }

  const available = limit - ellipsisChars.length;
  const requestedEnd =
    options.keepEnd !== undefined && Number.isFinite(options.keepEnd) && options.keepEnd >= 0
      ? Math.trunc(options.keepEnd)
      : Math.floor(available / 2);
  const tailCount = Math.min(requestedEnd, Math.max(0, available - 1));
  const headCount = Math.max(1, available - tailCount);

  if (tailCount === 0) {
    return chars.slice(0, headCount).join('') + ellipsis;
  }

  return (
    chars.slice(0, headCount).join('') +
    ellipsis +
    chars.slice(chars.length - tailCount).join('')
  );
}
