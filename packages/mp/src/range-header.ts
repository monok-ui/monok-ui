/**
 * Pure zero-DOM ES2022 RFC 9110 Section 14.1.2 HTTP `Range: bytes=...` single-range parser
 * matching `packages/core/src/machines/range-header.ts` for uni-app & WeChat Mini-Programs.
 * Zero DOM globals and zero `@monok-ui/core` runtime imports.
 */

export interface MpResolvedByteRange {
  readonly start: number;
  readonly end: number;
  readonly length: number;
  readonly contentRange: string;
}

const SINGLE_RANGE_RE = /^bytes=(\d*)-(\d*)$/i;

export function parseMpByteRangeHeader(
  header: string | null | undefined,
  totalLength: number
): MpResolvedByteRange | null {
  if (typeof header !== 'string') return null;
  if (/[\x00-\x08\x0a-\x1f\x7f]/.test(header)) return null;
  if (!Number.isSafeInteger(totalLength) || totalLength <= 0) return null;
  const trimmed = header.trim();
  const match = SINGLE_RANGE_RE.exec(trimmed);
  if (!match) return null;

  const startRaw = match[1] ?? '';
  const endRaw = match[2] ?? '';
  if (!startRaw && !endRaw) return null;

  let start: number;
  let end: number;

  if (!startRaw) {
    // Suffix byte-range-spec: bytes=-500
    const suffix = Number(endRaw);
    if (!Number.isSafeInteger(suffix) || suffix <= 0) return null;
    start = Math.max(0, totalLength - suffix);
    end = totalLength - 1;
  } else {
    start = Number(startRaw);
    if (!Number.isSafeInteger(start) || start < 0 || start >= totalLength) return null;
    if (!endRaw) {
      end = totalLength - 1;
    } else {
      end = Number(endRaw);
      if (!Number.isSafeInteger(end) || end < start) return null;
      end = Math.min(end, totalLength - 1);
    }
  }

  return {
    start,
    end,
    length: end - start + 1,
    contentRange: `bytes ${start}-${end}/${totalLength}`,
  };
}
