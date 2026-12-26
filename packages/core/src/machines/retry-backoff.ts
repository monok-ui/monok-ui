/**
 * Zero-DOM ES2022 capped exponential retry backoff calculator with optional deterministic jitter
 * for network reconnection banners, webhook replay controls, and toast retry actions.
 */

export interface BackoffOptions {
  readonly attempt: number;
  readonly baseMs?: number;
  readonly maxMs?: number;
  /** Deterministic jitter sample in `[0, 1]` (defaults to `0`, no randomness). */
  readonly jitterSample?: number;
  /** Fraction of delay modulated by jitter in `[0, 1]` (defaults to `0`). */
  readonly jitterRatio?: number;
}

export function computeBackoffDelayMs(options: BackoffOptions): number {
  const attempt = Number.isFinite(options.attempt) ? Math.max(0, Math.floor(options.attempt)) : 0;
  const baseMs =
    options.baseMs !== undefined && Number.isFinite(options.baseMs) && options.baseMs > 0
      ? options.baseMs
      : 1000;
  const maxMs =
    options.maxMs !== undefined && Number.isFinite(options.maxMs) && options.maxMs >= baseMs
      ? options.maxMs
      : 30_000;

  const rawExp = Math.min(maxMs, baseMs * Math.pow(2, Math.min(attempt, 20)));
  const ratio =
    options.jitterRatio !== undefined && Number.isFinite(options.jitterRatio)
      ? Math.min(1, Math.max(0, options.jitterRatio))
      : 0;
  const sample =
    options.jitterSample !== undefined && Number.isFinite(options.jitterSample)
      ? Math.min(1, Math.max(0, options.jitterSample))
      : 0;

  if (ratio === 0) return Math.round(rawExp);
  const spread = rawExp * ratio;
  return Math.round(Math.min(maxMs, Math.max(0, rawExp - spread + spread * sample)));
}
