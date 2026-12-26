export type MpByteStandard = 'iec' | 'si';

export interface MpFormatBytesOptions {
  /** Unit standard: `'iec'` (1024-based KiB/MiB, default) or `'si'` (1000-based KB/MB). */
  standard?: MpByteStandard;
  /** Fraction digits for scaled units, clamped to `0..6` (default `1`). */
  decimals?: number;
  /** Returned when `bytes` is non-finite or negative (default `'—'`). */
  fallback?: string;
}

const IEC_UNITS = ['B', 'KiB', 'MiB', 'GiB', 'TiB', 'PiB'] as const;
const SI_UNITS = ['B', 'KB', 'MB', 'GB', 'TB', 'PB'] as const;

function normalizeDecimals(raw: number | undefined): number {
  if (raw === undefined || !Number.isFinite(raw) || raw < 0) return 1;
  return Math.min(6, Math.trunc(raw));
}

/**
 * Pure zero-DOM ES2022 byte-size formatter safe for uni-app and WeChat
 * Mini-Program runtimes. Formats finite non-negative byte counts using IEC
 * (`1024`, default) or SI (`1000`) units and guards unit-boundary rounding.
 */
export function formatMpBytes(bytes: number, options: MpFormatBytesOptions = {}): string {
  const fallback = options.fallback ?? '—';
  if (!Number.isFinite(bytes) || bytes < 0) return fallback;

  const standard: MpByteStandard = options.standard === 'si' ? 'si' : 'iec';
  const decimals = normalizeDecimals(options.decimals);
  const base = standard === 'si' ? 1000 : 1024;
  const units = standard === 'si' ? SI_UNITS : IEC_UNITS;

  if (bytes < base) {
    return `${Math.round(bytes)} ${units[0]}`;
  }

  let value = bytes;
  let unitIndex = 0;
  while (unitIndex < units.length - 1) {
    value /= base;
    unitIndex += 1;
    if (value < base || unitIndex === units.length - 1) {
      break;
    }
  }

  if (unitIndex < units.length - 1 && Number(value.toFixed(decimals)) >= base) {
    value /= base;
    unitIndex += 1;
  }

  return `${value.toFixed(decimals)} ${units[unitIndex]}`;
}

/**
 * Pure zero-DOM ES2022 storage/quota percentage calculator clamped to `[0, 100]`.
 * Returns `0` for non-finite inputs, negative `used`, or non-positive `limit`.
 */
export function computeMpQuotaPercent(used: number, limit: number, decimals = 0): number {
  if (!Number.isFinite(used) || !Number.isFinite(limit) || limit <= 0 || used <= 0) {
    return 0;
  }
  const safeDecimals =
    Number.isFinite(decimals) && decimals >= 0 ? Math.min(4, Math.trunc(decimals)) : 0;
  const raw = Math.min(100, Math.max(0, (used / limit) * 100));
  const rounded = Number(raw.toFixed(safeDecimals));
  return Object.is(rounded, -0) ? 0 : rounded;
}
