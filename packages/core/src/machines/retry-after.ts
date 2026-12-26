/**
 * Zero-DOM ES2022 RFC 9110 `Retry-After` parser supporting both `delta-seconds`
 * integers and HTTP-date timestamps with clock-skew clamping.
 */

export interface ParseRetryAfterOptions {
  readonly nowEpochMs?: number;
  readonly maxMs?: number;
}

const DIGITS_RE = /^\d+$/;

export function parseRetryAfterMs(
  raw: string | null | undefined,
  options: ParseRetryAfterOptions = {}
): number | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const maxMs =
    options.maxMs !== undefined && Number.isFinite(options.maxMs) && options.maxMs >= 0
      ? Math.floor(options.maxMs)
      : 86_400_000;

  if (DIGITS_RE.test(trimmed)) {
    const sec = Number(trimmed);
    if (!Number.isFinite(sec)) return maxMs;
    return Math.min(maxMs, Math.max(0, Math.round(sec * 1000)));
  }
  // Guard against V8 Date.parse('-5') returning year 2001 instead of NaN.
  if (/^[+-]?\d+(?:\.\d+)?$/.test(trimmed)) return null;

  const targetMs = Date.parse(trimmed);
  if (!Number.isFinite(targetMs)) return null;
  const nowMs =
    options.nowEpochMs !== undefined && Number.isFinite(options.nowEpochMs)
      ? options.nowEpochMs
      : Date.now();
  return Math.min(maxMs, Math.max(0, Math.round(targetMs - nowMs)));
}
