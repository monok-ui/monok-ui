/**
 * Zero-DOM ES2022 file/storage byte-size formatter supporting explicit SI (1000) and IEC (1024)
 * bases with finite and non-negative guards.
 */

export type ByteStandard = 'iec' | 'si';

export interface FormatBytesOptions {
  readonly standard?: ByteStandard;
  readonly decimals?: number;
}

const IEC_UNITS = ['B', 'KiB', 'MiB', 'GiB', 'TiB', 'PiB'] as const;
const SI_UNITS = ['B', 'KB', 'MB', 'GB', 'TB', 'PB'] as const;

export function formatBytes(bytes: number, options: FormatBytesOptions = {}): string {
  const safe = Number.isFinite(bytes) && bytes > 0 ? bytes : 0;
  const standard: ByteStandard = options.standard === 'si' ? 'si' : 'iec';
  const base = standard === 'si' ? 1000 : 1024;
  const units = standard === 'si' ? SI_UNITS : IEC_UNITS;
  const decimals =
    options.decimals !== undefined && Number.isFinite(options.decimals)
      ? Math.min(4, Math.max(0, Math.floor(options.decimals)))
      : 1;

  if (safe < base) {
    return `${Math.round(safe)} B`;
  }
  const exp = Math.min(units.length - 1, Math.floor(Math.log(safe) / Math.log(base)));
  const scaled = safe / Math.pow(base, exp);
  return `${scaled.toFixed(decimals)} ${units[exp]}`;
}

export function computeQuotaPercent(usedBytes: number, totalBytes: number): number {
  if (!Number.isFinite(usedBytes) || !Number.isFinite(totalBytes) || totalBytes <= 0 || usedBytes <= 0) {
    return 0;
  }
  return Math.min(100, Math.round((usedBytes / totalBytes) * 100));
}
