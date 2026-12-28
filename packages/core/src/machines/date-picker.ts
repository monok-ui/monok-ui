import { createStoreMachine, type Machine } from '../kernel.js';
import { parseIsoDate, toIsoDate } from './calendar.js';

export interface DatePickerProps {
  /** Selected day as `YYYY-MM-DD`, or null when empty. */
  value?: string | null;
  defaultValue?: string | null;
  /** First and last day that can be selected, as `YYYY-MM-DD`. */
  min?: string;
  max?: string;
  /** First day of the week. 0 is Sunday. */
  weekStart?: number;
  /** Today as `YYYY-MM-DD`. The caller passes it, because only the device knows its time zone. */
  today?: string;
  disabled?: boolean;
  readOnly?: boolean;
  /** Returns true for a day that cannot be selected. */
  isDateDisabled?: (date: string) => boolean;
  onValueChange?: (value: string | null) => void;
  onOpenChange?: (open: boolean) => void;
}

export interface DatePickerDay {
  date: string;
  day: number;
  /** Belongs to the month before or after the one on screen. */
  outside: boolean;
  selected: boolean;
  today: boolean;
  disabled: boolean;
}

interface DatePickerState {
  value: string | null;
  open: boolean;
  /** Day the keyboard is on. Its month is the one on screen. */
  focused: string;
}

export interface DatePickerSnapshot {
  value: string | null;
  open: boolean;
  focused: string;
  year: number;
  /** 0 is January. */
  month: number;
  /** Six rows of seven days, so the panel keeps its height from month to month. */
  weeks: DatePickerDay[][];
  canGoBack: boolean;
  canGoForward: boolean;
  disabled: boolean;
  readOnly: boolean;
}

export type DatePickerMove =
  | 'next-day'
  | 'previous-day'
  | 'next-week'
  | 'previous-week'
  | 'week-start'
  | 'week-end'
  | 'next-month'
  | 'previous-month'
  | 'next-year'
  | 'previous-year';

export type DatePickerEvent =
  | { type: 'OPEN' }
  | { type: 'CLOSE' }
  | { type: 'TOGGLE' }
  | { type: 'MOVE'; to: DatePickerMove }
  | { type: 'SELECT'; date: string }
  | { type: 'CLEAR' }
  | { type: 'SYNC_EXTERNAL'; value: string | null };

export type DatePickerMachine = Machine<DatePickerSnapshot, DatePickerEvent, DatePickerProps>;

const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;

/** Accepts only days that exist, so 2026-02-30 is not a value. */
export function isIsoDay(value: unknown): value is string {
  if (typeof value !== 'string' || !ISO_DAY.test(value)) return false;
  const { year, month, day } = parseIsoDate(value);
  return toIsoDate(year, month, day) === value;
}

const addDays = (date: string, days: number): string => {
  const { year, month, day } = parseIsoDate(date);
  return toIsoDate(year, month, day + days);
};

/** Keeps the day of the month, or takes the last one: a month after 31 January is 28 February. */
const addMonths = (date: string, months: number): string => {
  const { year, month, day } = parseIsoDate(date);
  const last = new Date(Date.UTC(year, month + months + 1, 0)).getUTCDate();
  return toIsoDate(year, month + months, Math.min(day, last));
};

const weekday = (date: string): number => new Date(`${date}T00:00:00Z`).getUTCDay();

const clamp = (date: string, min?: string, max?: string): string =>
  min && date < min ? min : max && date > max ? max : date;

export function createDatePickerMachine(initialProps: DatePickerProps = {}): DatePickerMachine {
  const read = (value: string | null | undefined) => (isIsoDay(value) ? value : null);
  const firstFocus = (value: string | null, props: DatePickerProps) =>
    clamp(value ?? read(props.today) ?? '2026-01-01', read(props.min) ?? undefined, read(props.max) ?? undefined);
  const isBlocked = (date: string, props: DatePickerProps) =>
    Boolean((props.min && date < props.min) || (props.max && date > props.max) || props.isDateDisabled?.(date));
  const valueOf = (state: DatePickerState, props: DatePickerProps) =>
    props.value !== undefined ? read(props.value) : state.value;

  // Frameworks compare snapshots, so days that did not change have to stay the same object.
  let lastWeeks: DatePickerDay[][] = [];
  let lastWeeksKey = '';

  const initialValue = read(initialProps.value !== undefined ? initialProps.value : initialProps.defaultValue);

  return createStoreMachine<DatePickerState, DatePickerEvent, DatePickerProps, DatePickerSnapshot>({
    initialProps,
    initialState: { value: initialValue, open: false, focused: firstFocus(initialValue, initialProps) },
    projectSnapshot(state, props) {
      const value = valueOf(state, props);
      const { year, month } = parseIsoDate(state.focused);
      const first = toIsoDate(year, month, 1);
      const offset = (weekday(first) - (props.weekStart ?? 0) + 7) % 7;
      const nextWeeks = Array.from({ length: 6 }, (_, row) =>
        Array.from({ length: 7 }, (_, column): DatePickerDay => {
          const date = addDays(first, row * 7 + column - offset);
          const parsed = parseIsoDate(date);
          return {
            date,
            day: parsed.day,
            outside: parsed.month !== month,
            selected: date === value,
            today: date === props.today,
            disabled: isBlocked(date, props),
          };
        })
      );
      const key = JSON.stringify(nextWeeks);
      if (key !== lastWeeksKey) {
        lastWeeksKey = key;
        lastWeeks = nextWeeks;
      }
      return {
        value,
        open: state.open && !props.disabled,
        focused: state.focused,
        year,
        month,
        weeks: lastWeeks,
        canGoBack: !props.min || first > props.min,
        canGoForward: !props.max || toIsoDate(year, month + 1, 0) < props.max,
        disabled: Boolean(props.disabled),
        readOnly: Boolean(props.readOnly),
      };
    },
    reduce(state, event, props, effects) {
      const setOpen = (open: boolean): DatePickerState => {
        if (open === state.open || (open && (props.disabled || props.readOnly))) return state;
        effects.defer(() => props.onOpenChange?.(open));
        // Always starts at the selected day, wherever the user went the last time.
        return { ...state, open, focused: open ? firstFocus(valueOf(state, props), props) : state.focused };
      };

      switch (event.type) {
        case 'OPEN':
          return setOpen(true);
        case 'CLOSE':
          return setOpen(false);
        case 'TOGGLE':
          return setOpen(!state.open);
        case 'MOVE': {
          const { focused } = state;
          const column = (weekday(focused) - (props.weekStart ?? 0) + 7) % 7;
          const target = {
            'next-day': () => addDays(focused, 1),
            'previous-day': () => addDays(focused, -1),
            'next-week': () => addDays(focused, 7),
            'previous-week': () => addDays(focused, -7),
            'week-start': () => addDays(focused, -column),
            'week-end': () => addDays(focused, 6 - column),
            'next-month': () => addMonths(focused, 1),
            'previous-month': () => addMonths(focused, -1),
            'next-year': () => addMonths(focused, 12),
            'previous-year': () => addMonths(focused, -12),
          }[event.to]();
          return { ...state, focused: clamp(target, props.min, props.max) };
        }
        case 'SELECT': {
          if (props.disabled || props.readOnly || !isIsoDay(event.date) || isBlocked(event.date, props)) return state;
          if (event.date !== valueOf(state, props)) effects.defer(() => props.onValueChange?.(event.date));
          if (state.open) effects.defer(() => props.onOpenChange?.(false));
          return { value: event.date, focused: event.date, open: false };
        }
        case 'CLEAR':
          if (props.disabled || props.readOnly || valueOf(state, props) === null) return state;
          effects.defer(() => props.onValueChange?.(null));
          return { ...state, value: null };
        case 'SYNC_EXTERNAL':
          return { ...state, value: read(event.value) };
        default:
          return state;
      }
    },
  });
}

const formatters = new Map<string, Intl.DateTimeFormat>();

/** A day in words. Days have no time zone, so they are formatted in the one they were built in. */
export function formatDay(date: string, locale: string, options: Intl.DateTimeFormatOptions): string {
  if (typeof Intl === 'undefined') {
    // Some mini-programs have no `Intl`.
    if (options.weekday) return (/^zh/i.test(locale) ? '日一二三四五六' : 'SMTWTFS')[weekday(date)]!;
    return options.dateStyle || options.day ? date : date.slice(0, 7);
  }
  const key = `${locale}|${JSON.stringify(options)}`;
  let formatter = formatters.get(key);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' });
    formatters.set(key, formatter);
  }
  return formatter.format(new Date(`${date}T00:00:00Z`));
}

/** Today on this device as `YYYY-MM-DD`. */
export function getToday(now: Date = new Date()): string {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** First day of the week in a language, where the browser knows it. 0 is Sunday. */
export function getWeekStart(locale: string): number {
  try {
    const info = new Intl.Locale(locale) as Intl.Locale & {
      getWeekInfo?: () => { firstDay: number };
      weekInfo?: { firstDay: number };
    };
    return (info.getWeekInfo?.() ?? info.weekInfo)!.firstDay % 7;
  } catch {
    return /^(en-(US|CA)|he|ja|ko|pt-BR|zh-TW)\b/i.test(locale) ? 0 : /^(ar|fa)\b/i.test(locale) ? 6 : 1;
  }
}
