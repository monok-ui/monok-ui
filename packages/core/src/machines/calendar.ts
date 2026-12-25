import { createStoreMachine, type Machine } from '../kernel.js';

export type CalendarSelectionMode = 'single' | 'range';

export interface CalendarDayCell {
  iso: string;
  day: number;
  inCurrentMonth: boolean;
  disabled: boolean;
  selected: boolean;
  inRange: boolean;
}

/**
 * Pure Behavior Contract `@monok/calendar@1` (Wot Design Uni & shadcn/DayPicker inspired).
 * Operates strictly on ISO `YYYY-MM-DD` strings in UTC so SSR & client timezones never drift.
 */
export interface CalendarProps {
  mode?: CalendarSelectionMode;
  value?: string | null;
  defaultValue?: string | null;
  rangeStart?: string | null;
  rangeEnd?: string | null;
  defaultMonth?: string;
  minDate?: string;
  maxDate?: string;
  onValueChange?: (iso: string) => void;
  onRangeChange?: (start: string | null, end: string | null) => void;
}

interface CalendarInternalState {
  year: number;
  month: number; // 0..11
  value: string | null;
  rangeStart: string | null;
  rangeEnd: string | null;
  focusedIso: string;
}

export interface CalendarSnapshot {
  year: number;
  month: number;
  monthLabel: string;
  mode: CalendarSelectionMode;
  value: string | null;
  rangeStart: string | null;
  rangeEnd: string | null;
  focusedIso: string;
  days: CalendarDayCell[];
}

export type CalendarEvent =
  | { type: 'SELECT_DATE'; iso: string }
  | { type: 'PREV_MONTH' }
  | { type: 'NEXT_MONTH' }
  | { type: 'FOCUS_OFFSET'; days: number }
  | { type: 'SET_MONTH'; year: number; month: number };

export type CalendarMachine = Machine<CalendarSnapshot, CalendarEvent, CalendarProps>;

export function toIsoDate(year: number, monthZeroBased: number, day: number): string {
  const dt = new Date(Date.UTC(year, monthZeroBased, day));
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseIsoDate(iso: string): { year: number; month: number; day: number } {
  const [y, m, d] = iso.split('-').map((part) => Number.parseInt(part, 10));
  return { year: y || 2026, month: (m || 1) - 1, day: d || 1 };
}

function addDaysIso(iso: string, offsetDays: number): string {
  const { year, month, day } = parseIsoDate(iso);
  return toIsoDate(year, month, day + offsetDays);
}

function isOutOfBounds(iso: string, minDate?: string, maxDate?: string): boolean {
  if (minDate && iso < minDate) return true;
  if (maxDate && iso > maxDate) return true;
  return false;
}

function buildMonthGrid(
  year: number,
  month: number,
  mode: CalendarSelectionMode,
  value: string | null,
  rangeStart: string | null,
  rangeEnd: string | null,
  minDate?: string,
  maxDate?: string
): CalendarDayCell[] {
  const firstDayUtc = new Date(Date.UTC(year, month, 1));
  const startWeekday = firstDayUtc.getUTCDay(); // 0=Sun..6=Sat
  const cells: CalendarDayCell[] = [];

  for (let i = 0; i < 42; i += 1) {
    const dayNum = i - startWeekday + 1;
    const dt = new Date(Date.UTC(year, month, dayNum));
    const cellYear = dt.getUTCFullYear();
    const cellMonth = dt.getUTCMonth();
    const cellDay = dt.getUTCDate();
    const iso = toIsoDate(cellYear, cellMonth, cellDay);
    const inCurrentMonth = cellYear === year && cellMonth === month;
    const disabled = isOutOfBounds(iso, minDate, maxDate);
    const selected =
      mode === 'single'
        ? value === iso
        : rangeStart === iso || rangeEnd === iso;
    const inRange =
      mode === 'range' &&
      Boolean(rangeStart && rangeEnd && iso > rangeStart && iso < rangeEnd);

    cells.push({ iso, day: cellDay, inCurrentMonth, disabled, selected, inRange });
  }
  return cells;
}

export function createCalendarMachine(initialProps: CalendarProps = {}): CalendarMachine {
  const seedIso = initialProps.defaultMonth
    ? `${initialProps.defaultMonth}-01`
    : initialProps.value ?? initialProps.defaultValue ?? '2026-12-01';
  const parsedSeed = parseIsoDate(seedIso);

  let lastGridKey = '';
  let lastGridDays: CalendarDayCell[] = [];

  const project = (internal: CalendarInternalState, props: CalendarProps): CalendarSnapshot => {
    const mode = props.mode ?? 'single';
    const value = props.value !== undefined ? props.value : internal.value;
    const rangeStart = props.rangeStart !== undefined ? props.rangeStart : internal.rangeStart;
    const rangeEnd = props.rangeEnd !== undefined ? props.rangeEnd : internal.rangeEnd;
    const monthLabel = `${internal.year}-${String(internal.month + 1).padStart(2, '0')}`;
    const gridKey = [
      internal.year,
      internal.month,
      mode,
      value ?? '',
      rangeStart ?? '',
      rangeEnd ?? '',
      props.minDate ?? '',
      props.maxDate ?? '',
    ].join('|');

    if (gridKey !== lastGridKey) {
      lastGridKey = gridKey;
      lastGridDays = buildMonthGrid(
        internal.year,
        internal.month,
        mode,
        value,
        rangeStart,
        rangeEnd,
        props.minDate,
        props.maxDate
      );
    }

    return {
      year: internal.year,
      month: internal.month,
      monthLabel,
      mode,
      value,
      rangeStart,
      rangeEnd,
      focusedIso: internal.focusedIso,
      days: lastGridDays,
    };
  };

  return createStoreMachine<
    CalendarInternalState,
    CalendarEvent,
    CalendarProps,
    CalendarSnapshot
  >({
    initialProps,
    initialState: {
      year: parsedSeed.year,
      month: parsedSeed.month,
      value: initialProps.value ?? initialProps.defaultValue ?? null,
      rangeStart: initialProps.rangeStart ?? null,
      rangeEnd: initialProps.rangeEnd ?? null,
      focusedIso: seedIso,
    },
    projectSnapshot: project,
    onPropsChange(state, _prev, next) {
      const value = next.value !== undefined ? next.value : state.value;
      const rangeStart = next.rangeStart !== undefined ? next.rangeStart : state.rangeStart;
      const rangeEnd = next.rangeEnd !== undefined ? next.rangeEnd : state.rangeEnd;
      if (value === state.value && rangeStart === state.rangeStart && rangeEnd === state.rangeEnd) {
        return state;
      }
      return { ...state, value, rangeStart, rangeEnd };
    },
    reduce(state, event, props, effects) {
      const snap = project(state, props);
      switch (event.type) {
        case 'PREV_MONTH': {
          const dt = new Date(Date.UTC(state.year, state.month - 1, 1));
          return { ...state, year: dt.getUTCFullYear(), month: dt.getUTCMonth() };
        }
        case 'NEXT_MONTH': {
          const dt = new Date(Date.UTC(state.year, state.month + 1, 1));
          return { ...state, year: dt.getUTCFullYear(), month: dt.getUTCMonth() };
        }
        case 'SET_MONTH':
          return { ...state, year: event.year, month: Math.min(11, Math.max(0, event.month)) };
        case 'FOCUS_OFFSET': {
          const nextIso = addDaysIso(state.focusedIso, event.days);
          const p = parseIsoDate(nextIso);
          return { ...state, focusedIso: nextIso, year: p.year, month: p.month };
        }
        case 'SELECT_DATE': {
          if (isOutOfBounds(event.iso, props.minDate, props.maxDate)) return state;
          const p = parseIsoDate(event.iso);
          if (snap.mode === 'single') {
            effects.defer(() => props.onValueChange?.(event.iso));
            return {
              ...state,
              year: p.year,
              month: p.month,
              focusedIso: event.iso,
              value: props.value !== undefined ? state.value : event.iso,
            };
          }
          // Range selection: start -> end (auto-swapping if end < start) -> restart
          let nextStart: string | null = snap.rangeStart;
          let nextEnd: string | null = snap.rangeEnd;
          if (!snap.rangeStart || (snap.rangeStart && snap.rangeEnd)) {
            nextStart = event.iso;
            nextEnd = null;
          } else if (event.iso < snap.rangeStart) {
            nextStart = event.iso;
            nextEnd = snap.rangeStart;
          } else {
            nextStart = snap.rangeStart;
            nextEnd = event.iso;
          }
          effects.defer(() => props.onRangeChange?.(nextStart, nextEnd));
          return {
            ...state,
            year: p.year,
            month: p.month,
            focusedIso: event.iso,
            rangeStart: props.rangeStart !== undefined ? state.rangeStart : nextStart,
            rangeEnd: props.rangeEnd !== undefined ? state.rangeEnd : nextEnd,
          };
        }
        default:
          return state;
      }
    },
  });
}
