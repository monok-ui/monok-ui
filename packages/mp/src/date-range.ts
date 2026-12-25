export interface DateRangeValue {
  start: string | null;
  end: string | null;
}

export interface DateRangePreset {
  id: string;
  label: string;
  start: string;
  end: string;
}

export interface DateRangeBounds {
  min?: string | null;
  max?: string | null;
}

export interface DateRangeSnapshot {
  start: string | null;
  end: string | null;
  /** Inclusive calendar day count when both `start` and `end` are set (e.g. same day = `1`). */
  dayCount: number | null;
  complete: boolean;
  min: string | null;
  max: string | null;
}

export interface DateRangeOptions extends DateRangeBounds {
  initialStart?: string | null;
  initialEnd?: string | null;
  onChange?: (snapshot: DateRangeSnapshot) => void;
}

export interface DateRangeModel {
  getSnapshot(): DateRangeSnapshot;
  subscribe(listener: (snapshot: DateRangeSnapshot) => void): () => void;
  /**
   * Two-step date selection:
   * - If empty or already complete, starts a new range `{ start: clamped, end: null }`.
   * - If only `start` is set, completes the range and swaps when `isoDate < start`.
   */
  selectDate(isoDate: string): boolean;
  setRange(start: string | null, end: string | null): boolean;
  applyPreset(preset: Pick<DateRangePreset, 'start' | 'end'>): boolean;
  setBounds(min?: string | null, max?: string | null): void;
  clear(): boolean;
}

const ISO_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const MS_PER_DAY = 86_400_000;

function parseIsoParts(value: string): { year: number; month: number; day: number } | null {
  const match = ISO_DATE_RE.exec(value);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  const utc = new Date(Date.UTC(year, month - 1, day));
  if (
    utc.getUTCFullYear() !== year ||
    utc.getUTCMonth() !== month - 1 ||
    utc.getUTCDate() !== day
  ) {
    return null;
  }
  return { year, month, day };
}

function toUtcMs(value: string): number | null {
  const parts = parseIsoParts(value);
  if (!parts) return null;
  return Date.UTC(parts.year, parts.month - 1, parts.day);
}

function formatUtcIso(utcMs: number): string {
  const d = new Date(utcMs);
  const y = String(d.getUTCFullYear()).padStart(4, '0');
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/**
 * Pure ES2022 zero-DOM ISO `YYYY-MM-DD` calendar validator (handles leap years
 * and rejects rolled dates such as `2026-02-30` or `2023-02-29`).
 */
export function isValidIsoDate(value: string): boolean {
  return parseIsoParts(value) !== null;
}

/** Lexicographic comparator safe for validated `YYYY-MM-DD` strings. */
export function compareIsoDates(a: string, b: string): number {
  if (a < b) return -1;
  if (a > b) return 1;
  return 0;
}

/** Shift a valid ISO date by `days` calendar days in UTC without DST drift. */
export function addDaysToIsoDate(isoDate: string, days: number): string {
  const ms = toUtcMs(isoDate);
  if (ms === null || !Number.isFinite(days)) return isoDate;
  return formatUtcIso(ms + Math.trunc(days) * MS_PER_DAY);
}

function normalizeBounds(
  rawMin?: string | null,
  rawMax?: string | null
): { min: string | null; max: string | null } {
  const min = rawMin && isValidIsoDate(rawMin) ? rawMin : null;
  const max = rawMax && isValidIsoDate(rawMax) ? rawMax : null;
  if (min && max && compareIsoDates(min, max) > 0) {
    return { min: max, max: min };
  }
  return { min, max };
}

/** Clamp an ISO date string into optional `[min, max]` bounds. */
export function clampIsoDate(
  value: string,
  min?: string | null,
  max?: string | null
): string {
  const bounds = normalizeBounds(min, max);
  let next = value;
  if (bounds.min && compareIsoDates(next, bounds.min) < 0) {
    next = bounds.min;
  }
  if (bounds.max && compareIsoDates(next, bounds.max) > 0) {
    next = bounds.max;
  }
  return next;
}

/**
 * Calculate the inclusive number of calendar days between `start` and `end`.
 * Swaps automatically if `end < start`; returns `null` if either bound is missing/invalid.
 */
export function calculateDayCount(start: string | null, end: string | null): number | null {
  if (!start || !end) return null;
  const startMs = toUtcMs(start);
  const endMs = toUtcMs(end);
  if (startMs === null || endMs === null) return null;
  const diff = Math.abs(endMs - startMs);
  return Math.round(diff / MS_PER_DAY) + 1;
}

/**
 * Build standard preset date ranges relative to `referenceDate` (`YYYY-MM-DD`),
 * optionally clamped to `[min, max]`.
 */
export function createDateRangePresets(
  referenceDate: string,
  bounds: DateRangeBounds = {}
): DateRangePreset[] {
  if (!isValidIsoDate(referenceDate)) return [];
  const parts = parseIsoParts(referenceDate)!;
  const monthStart = `${String(parts.year).padStart(4, '0')}-${String(parts.month).padStart(2, '0')}-01`;
  const { min, max } = normalizeBounds(bounds.min, bounds.max);

  const clampPair = (start: string, end: string): { start: string; end: string } => {
    const s = clampIsoDate(start, min, max);
    const e = clampIsoDate(end, min, max);
    return compareIsoDates(s, e) <= 0 ? { start: s, end: e } : { start: e, end: s };
  };

  return [
    { id: 'today', label: 'Today', ...clampPair(referenceDate, referenceDate) },
    { id: 'last-7-days', label: 'Last 7 days', ...clampPair(addDaysToIsoDate(referenceDate, -6), referenceDate) },
    { id: 'last-30-days', label: 'Last 30 days', ...clampPair(addDaysToIsoDate(referenceDate, -29), referenceDate) },
    { id: 'this-month', label: 'This month', ...clampPair(monthStart, referenceDate) },
  ];
}

function normalizePair(
  rawStart: string | null,
  rawEnd: string | null,
  min: string | null,
  max: string | null
): DateRangeValue {
  const validStart = rawStart && isValidIsoDate(rawStart) ? clampIsoDate(rawStart, min, max) : null;
  const validEnd = rawEnd && isValidIsoDate(rawEnd) ? clampIsoDate(rawEnd, min, max) : null;

  if (validStart && validEnd && compareIsoDates(validEnd, validStart) < 0) {
    return { start: validEnd, end: validStart };
  }
  if (!validStart && validEnd) {
    return { start: validEnd, end: null };
  }
  return { start: validStart, end: validEnd };
}

/**
 * Pure zero-DOM ES2022 date-range state model for uni-app, Mini-Programs,
 * React Native, and Web.
 */
export function createDateRangeModel(options: DateRangeOptions = {}): DateRangeModel {
  const listeners = new Set<(snapshot: DateRangeSnapshot) => void>();
  let { min, max } = normalizeBounds(options.min, options.max);
  let { start, end } = normalizePair(
    options.initialStart ?? null,
    options.initialEnd ?? null,
    min,
    max
  );

  const getSnapshot = (): DateRangeSnapshot => ({
    start,
    end,
    dayCount: calculateDayCount(start, end),
    complete: Boolean(start && end),
    min,
    max,
  });

  const notify = () => {
    const snapshot = getSnapshot();
    for (const listener of Array.from(listeners)) {
      listener(snapshot);
    }
    options.onChange?.(snapshot);
  };

  const commit = (nextStart: string | null, nextEnd: string | null): boolean => {
    if (nextStart === start && nextEnd === end) return false;
    start = nextStart;
    end = nextEnd;
    notify();
    return true;
  };

  return {
    getSnapshot,
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    selectDate(isoDate) {
      if (!isValidIsoDate(isoDate)) return false;
      const clamped = clampIsoDate(isoDate, min, max);
      if (!start || (start && end)) {
        return commit(clamped, null);
      }
      if (compareIsoDates(clamped, start) < 0) {
        return commit(clamped, start);
      }
      return commit(start, clamped);
    },
    setRange(rawStart, rawEnd) {
      if (rawStart !== null && !isValidIsoDate(rawStart)) return false;
      if (rawEnd !== null && !isValidIsoDate(rawEnd)) return false;
      const next = normalizePair(rawStart, rawEnd, min, max);
      return commit(next.start, next.end);
    },
    applyPreset(preset) {
      if (!isValidIsoDate(preset.start) || !isValidIsoDate(preset.end)) return false;
      const next = normalizePair(preset.start, preset.end, min, max);
      return commit(next.start, next.end);
    },
    setBounds(rawMin, rawMax) {
      const nextBounds = normalizeBounds(rawMin, rawMax);
      const nextPair = normalizePair(start, end, nextBounds.min, nextBounds.max);
      const changed =
        nextBounds.min !== min ||
        nextBounds.max !== max ||
        nextPair.start !== start ||
        nextPair.end !== end;
      min = nextBounds.min;
      max = nextBounds.max;
      start = nextPair.start;
      end = nextPair.end;
      if (changed) {
        notify();
      }
    },
    clear() {
      return commit(null, null);
    },
  };
}
