/**
 * Pure zero-DOM UTC ISO-8601 date-range presets resolver (timezone-deterministic).
 */
export type DateRangePresetKey = 'today' | 'last7d' | 'last30d' | 'thisMonth';

export interface IsoDateRange {
  start: string;
  end: string;
}

function toIsoDateUtc(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function resolveDateRangePreset(
  preset: DateRangePresetKey,
  anchorIso: string
): IsoDateRange {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(anchorIso.trim());
  if (!match) {
    return { start: anchorIso, end: anchorIso };
  }
  const normalized = `${match[1]}-${match[2]}-${match[3]}`;
  const base = new Date(`${normalized}T00:00:00.000Z`);
  if (Number.isNaN(base.getTime()) || toIsoDateUtc(base) !== normalized) {
    return { start: anchorIso, end: anchorIso };
  }
  const end = toIsoDateUtc(base);

  if (preset === 'today') {
    return { start: end, end };
  }
  if (preset === 'last7d') {
    const s = new Date(base.getTime() - 6 * 86_400_000);
    return { start: toIsoDateUtc(s), end };
  }
  if (preset === 'last30d') {
    const s = new Date(base.getTime() - 29 * 86_400_000);
    return { start: toIsoDateUtc(s), end };
  }
  // thisMonth
  const start = `${base.getUTCFullYear()}-${String(base.getUTCMonth() + 1).padStart(2, '0')}-01`;
  return { start, end };
}
