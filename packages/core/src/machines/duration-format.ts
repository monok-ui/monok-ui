/**
 * Zero-DOM ES2022 humanized millisecond duration formatter inspired by Geist / Primer / Mantine.
 */

export interface FormatDurationOptions {
  readonly maxUnits?: number;
  readonly compact?: boolean;
}

const UNITS = [
  { ms: 86_400_000, compact: 'd', verbose: 'day' },
  { ms: 3_600_000, compact: 'h', verbose: 'hr' },
  { ms: 60_000, compact: 'm', verbose: 'min' },
  { ms: 1_000, compact: 's', verbose: 'sec' },
  { ms: 1, compact: 'ms', verbose: 'ms' },
] as const;

export function formatDurationMs(valueMs: number, options: FormatDurationOptions = {}): string {
  if (!Number.isFinite(valueMs)) return '0ms';
  const safeMs = Math.max(0, Math.floor(Math.abs(valueMs)));
  const maxUnits =
    options.maxUnits !== undefined && Number.isFinite(options.maxUnits) && options.maxUnits >= 1
      ? Math.floor(options.maxUnits)
      : 2;
  const compact = options.compact !== false;

  if (safeMs === 0) return compact ? '0ms' : '0 ms';

  let remaining = safeMs;
  const parts: string[] = [];
  for (const unit of UNITS) {
    if (remaining >= unit.ms || (unit.ms === 1 && parts.length === 0)) {
      const count = Math.floor(remaining / unit.ms);
      remaining %= unit.ms;
      parts.push(compact ? `${count}${unit.compact}` : `${count} ${unit.verbose}`);
      if (parts.length >= maxUnits) break;
    }
  }
  return parts.join(' ');
}
