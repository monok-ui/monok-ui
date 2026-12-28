/** Columns of a wheel picker, and the columns of a date or time in the reader's language. */

const clamp = (value: number, min: number, max: number): number => Math.min(max, Math.max(min, value));

export interface WheelItem {
  /** Value that is reported when this row is chosen. */
  value: string;
  /** Text of the row. */
  label: string;
  /** Shows the row, but the wheel skips it. */
  disabled?: boolean;
}

export interface WheelColumn {
  /** Identifies the column in the value. */
  id: string;
  /** Accessible name for this column. */
  label: string;
  /** Rows from top to bottom. */
  items: readonly WheelItem[];
  /** Optional unit or suffix rendered beside the column. */
  suffix?: string;
}

export type WheelValue = Record<string, string>;

/** Finds the closest enabled item index, preferring `direction` when navigating with keys. */
export function findNearestEnabledWheelIndex(
  items: readonly WheelItem[],
  targetIndex: number,
  direction?: -1 | 1
): number {
  if (items.length === 0) return -1;
  const clamped = clamp(targetIndex, 0, items.length - 1);
  if (!items[clamped]?.disabled) return clamped;

  if (direction) {
    for (let i = clamped + direction; i >= 0 && i < items.length; i += direction) {
      if (!items[i]?.disabled) return i;
    }
    for (let i = clamped - direction; i >= 0 && i < items.length; i -= direction) {
      if (!items[i]?.disabled) return i;
    }
    return -1;
  }

  for (let offset = 1; offset < items.length; offset += 1) {
    const prev = clamped - offset;
    if (prev >= 0 && !items[prev]?.disabled) return prev;
    const next = clamped + offset;
    if (next < items.length && !items[next]?.disabled) return next;
  }
  return -1;
}

/** Resolves a valid value map ensuring every column points at an existing enabled item when possible. */
export function resolveWheelValue(
  columns: readonly WheelColumn[],
  raw: WheelValue | undefined
): WheelValue {
  const next: WheelValue = {};
  for (const column of columns) {
    const desired = raw?.[column.id];
    const desiredIndex = desired !== undefined ? column.items.findIndex((item) => item.value === desired) : -1;
    if (desiredIndex >= 0 && !column.items[desiredIndex]?.disabled) {
      next[column.id] = column.items[desiredIndex]!.value;
      continue;
    }
    const fallback = findNearestEnabledWheelIndex(column.items, desiredIndex >= 0 ? desiredIndex : 0);
    if (fallback >= 0) next[column.id] = column.items[fallback]!.value;
    else if (column.items[0]) next[column.id] = column.items[0].value;
  }
  return next;
}

export type WheelDatePickerMode = 'date' | 'time' | 'datetime';

export interface WheelDateParts {
  year: number;
  month: number; // 1..12
  day: number; // 1..31
  hour: number; // 0..23
  minute: number; // 0..59
}

export interface WheelDateLabels {
  year: string;
  month: string;
  day: string;
  hour: string;
  minute: string;
  dayPeriod: string;
}

export interface WheelDatePickerModel {
  columns: WheelColumn[];
  wheelValue: WheelValue;
  parts: WheelDateParts;
  formattedValue: string;
  is12Hour: boolean;
}

const pad2 = (n: number): string => String(n).padStart(2, '0');
const pad4 = (n: number): string => String(n).padStart(4, '0');

export function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

export function formatWheelDateValue(parts: WheelDateParts, mode: WheelDatePickerMode): string {
  const dateStr = `${pad4(parts.year)}-${pad2(parts.month)}-${pad2(parts.day)}`;
  const timeStr = `${pad2(parts.hour)}:${pad2(parts.minute)}`;
  if (mode === 'date') return dateStr;
  if (mode === 'time') return timeStr;
  return `${dateStr}T${timeStr}`;
}

export function parseWheelDateValue(
  raw: string | undefined,
  mode: WheelDatePickerMode,
  fallback?: Partial<WheelDateParts>
): WheelDateParts {
  const base: WheelDateParts = {
    year: fallback?.year ?? 2026,
    month: fallback?.month ?? 1,
    day: fallback?.day ?? 1,
    hour: fallback?.hour ?? 9,
    minute: fallback?.minute ?? 0,
  };
  if (!raw) return base;

  const trimmed = raw.trim();
  if (mode === 'time') {
    const match = /^(\d{1,2}):(\d{2})/.exec(trimmed);
    if (match) {
      base.hour = clamp(Number(match[1]), 0, 23);
      base.minute = clamp(Number(match[2]), 0, 59);
    }
    return base;
  }

  const dtMatch = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{1,2}):(\d{2}))?/.exec(trimmed);
  if (dtMatch) {
    base.year = Number(dtMatch[1]);
    base.month = clamp(Number(dtMatch[2]), 1, 12);
    base.day = clamp(Number(dtMatch[3]), 1, daysInMonth(base.year, base.month));
    if (dtMatch[4] !== undefined && dtMatch[5] !== undefined) {
      base.hour = clamp(Number(dtMatch[4]), 0, 23);
      base.minute = clamp(Number(dtMatch[5]), 0, 59);
    }
  }
  return base;
}

function compareDateParts(a: WheelDateParts, b: WheelDateParts, mode: WheelDatePickerMode): number {
  if (mode === 'time') {
    return a.hour * 60 + a.minute - (b.hour * 60 + b.minute);
  }
  const ad = a.year * 10000 + a.month * 100 + a.day;
  const bd = b.year * 10000 + b.month * 100 + b.day;
  if (ad !== bd || mode === 'date') return ad - bd;
  return a.hour * 60 + a.minute - (b.hour * 60 + b.minute);
}

function clampDateParts(
  parts: WheelDateParts,
  mode: WheelDatePickerMode,
  minParts: WheelDateParts | null,
  maxParts: WheelDateParts | null
): WheelDateParts {
  const maxDay = daysInMonth(parts.year, parts.month);
  let next: WheelDateParts = { ...parts, day: clamp(parts.day, 1, maxDay) };
  if (minParts && compareDateParts(next, minParts, mode) < 0) {
    next = { ...minParts, day: clamp(minParts.day, 1, daysInMonth(minParts.year, minParts.month)) };
  }
  if (maxParts && compareDateParts(next, maxParts, mode) > 0) {
    next = { ...maxParts, day: clamp(maxParts.day, 1, daysInMonth(maxParts.year, maxParts.month)) };
  }
  return next;
}

function detectDateColumnOrder(locale: string): Array<'year' | 'month' | 'day'> {
  const parts = new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  }).formatToParts(new Date(Date.UTC(2026, 11, 27)));
  const order: Array<'year' | 'month' | 'day'> = [];
  for (const entry of parts) {
    if ((entry.type === 'year' || entry.type === 'month' || entry.type === 'day') && !order.includes(entry.type)) {
      order.push(entry.type);
    }
  }
  return order.length === 3 ? order : ['month', 'day', 'year'];
}

function detectTimeFormat(locale: string): {
  is12Hour: boolean;
  dayPeriodFirst: boolean;
  amLabel: string;
  pmLabel: string;
} {
  const fmt = new Intl.DateTimeFormat(locale, {
    hour: 'numeric',
    minute: 'numeric',
    timeZone: 'UTC',
  });
  const amParts = fmt.formatToParts(new Date(Date.UTC(2026, 0, 1, 9, 0)));
  const pmParts = fmt.formatToParts(new Date(Date.UTC(2026, 0, 1, 15, 0)));
  const amPeriod = amParts.find((entry) => entry.type === 'dayPeriod')?.value;
  const pmPeriod = pmParts.find((entry) => entry.type === 'dayPeriod')?.value;
  const resolved = fmt.resolvedOptions();
  const is12Hour =
    resolved.hourCycle === 'h11' ||
    resolved.hourCycle === 'h12' ||
    resolved.hour12 === true ||
    Boolean(amPeriod && pmPeriod);
  const periodIdx = amParts.findIndex((entry) => entry.type === 'dayPeriod');
  const hourIdx = amParts.findIndex((entry) => entry.type === 'hour');
  return {
    is12Hour,
    dayPeriodFirst: periodIdx >= 0 && hourIdx >= 0 && periodIdx < hourIdx,
    amLabel: amPeriod ?? 'AM',
    pmLabel: pmPeriod ?? 'PM',
  };
}

/** Builds locale-ordered wheel columns and normalized values for WheelDatePicker. */
export function buildWheelDatePickerModel(options: {
  mode: WheelDatePickerMode;
  value: string | undefined;
  locale: string;
  labels: WheelDateLabels;
  min?: string;
  max?: string;
  minuteStep?: number;
  baseYear?: number;
}): WheelDatePickerModel {
  const { mode, locale, labels, min, max } = options;
  const step = Math.max(1, Math.min(30, Math.floor(options.minuteStep ?? 1)));
  const fallbackYear = options.baseYear ?? 2026;
  const minParts = min ? parseWheelDateValue(min, mode, { year: fallbackYear }) : null;
  const maxParts = max ? parseWheelDateValue(max, mode, { year: fallbackYear }) : null;
  const parsed = parseWheelDateValue(options.value, mode, { year: fallbackYear });
  const parts = clampDateParts(parsed, mode, minParts, maxParts);
  const snappedMinute = Math.round(parts.minute / step) * step;
  parts.minute = clamp(snappedMinute >= 60 ? 60 - step : snappedMinute, 0, 59);

  const numFmt = new Intl.NumberFormat(locale, { useGrouping: false });
  const twoDigitFmt = new Intl.NumberFormat(locale, { useGrouping: false, minimumIntegerDigits: 2 });
  // Next to the time there is no room for long names on a phone.
  const monthFmt = new Intl.DateTimeFormat(locale, { month: mode === 'datetime' ? 'short' : 'long', timeZone: 'UTC' });
  const timeInfo = detectTimeFormat(locale);
  const columns: WheelColumn[] = [];
  const wheelValue: WheelValue = {};

  if (mode === 'date' || mode === 'datetime') {
    const minYear = minParts ? minParts.year : Math.min(parts.year, fallbackYear) - 50;
    const maxYear = maxParts ? maxParts.year : Math.max(parts.year, fallbackYear) + 50;
    const yearCol: WheelColumn = {
      id: 'year',
      label: labels.year,
      items: Array.from({ length: Math.max(1, maxYear - minYear + 1) }, (_, idx) => {
        const y = minYear + idx;
        return { value: String(y), label: numFmt.format(y) };
      }),
    };
    const monthCol: WheelColumn = {
      id: 'month',
      label: labels.month,
      items: Array.from({ length: 12 }, (_, idx) => {
        const m = idx + 1;
        const tooEarly = Boolean(minParts && (parts.year < minParts.year || (parts.year === minParts.year && m < minParts.month)));
        const tooLate = Boolean(maxParts && (parts.year > maxParts.year || (parts.year === maxParts.year && m > maxParts.month)));
        return {
          value: String(m),
          label: monthFmt.format(new Date(Date.UTC(2026, idx, 1))),
          disabled: tooEarly || tooLate,
        };
      }),
    };
    const maxDay = daysInMonth(parts.year, parts.month);
    const dayCol: WheelColumn = {
      id: 'day',
      label: labels.day,
      items: Array.from({ length: maxDay }, (_, idx) => {
        const d = idx + 1;
        const candidate: WheelDateParts = { ...parts, day: d };
        const disabled = Boolean(
          (minParts && compareDateParts(candidate, minParts, 'date') < 0) ||
            (maxParts && compareDateParts(candidate, maxParts, 'date') > 0)
        );
        return { value: String(d), label: numFmt.format(d), disabled };
      }),
    };

    const byId = { year: yearCol, month: monthCol, day: dayCol };
    for (const key of detectDateColumnOrder(locale)) {
      columns.push(byId[key]);
    }
    wheelValue.year = String(parts.year);
    wheelValue.month = String(parts.month);
    wheelValue.day = String(parts.day);
  }

  if (mode === 'time' || mode === 'datetime') {
    const isPm = parts.hour >= 12;
    const isTimeDisabled = (hour: number, minute: number): boolean => {
      const candidate: WheelDateParts = { ...parts, hour, minute };
      return Boolean(
        (minParts && compareDateParts(candidate, minParts, mode) < 0) ||
          (maxParts && compareDateParts(candidate, maxParts, mode) > 0)
      );
    };

    const hourCol: WheelColumn = timeInfo.is12Hour
      ? {
          id: 'hour',
          label: labels.hour,
          items: Array.from({ length: 12 }, (_, idx) => {
            const displayHour = idx === 0 ? 12 : idx;
            const hour24 = (isPm ? 12 : 0) + idx;
            const allMinutesDisabled = Array.from(
              { length: Math.ceil(60 / step) },
              (_, mIdx) => mIdx * step
            ).every((m) => m < 60 && isTimeDisabled(hour24, m));
            return {
              value: String(displayHour),
              label: numFmt.format(displayHour),
              disabled: allMinutesDisabled,
            };
          }),
        }
      : {
          id: 'hour',
          label: labels.hour,
          items: Array.from({ length: 24 }, (_, hour24) => {
            const allMinutesDisabled = Array.from(
              { length: Math.ceil(60 / step) },
              (_, mIdx) => mIdx * step
            ).every((m) => m < 60 && isTimeDisabled(hour24, m));
            return {
              value: String(hour24),
              label: twoDigitFmt.format(hour24),
              disabled: allMinutesDisabled,
            };
          }),
        };

    const minuteCol: WheelColumn = {
      id: 'minute',
      label: labels.minute,
      items: Array.from({ length: Math.ceil(60 / step) }, (_, idx) => {
        const minute = idx * step;
        return {
          value: String(minute),
          label: twoDigitFmt.format(minute),
          disabled: isTimeDisabled(parts.hour, minute),
        };
      }),
    };

    const periodCol: WheelColumn = {
      id: 'period',
      label: labels.dayPeriod,
      items: [
        {
          value: 'am',
          label: timeInfo.amLabel,
          disabled: Array.from({ length: 12 }, (_, h) => h).every((h) => isTimeDisabled(h, 59)),
        },
        {
          value: 'pm',
          label: timeInfo.pmLabel,
          disabled: Array.from({ length: 12 }, (_, h) => h + 12).every((h) => isTimeDisabled(h, 59)),
        },
      ],
    };

    if (timeInfo.is12Hour && timeInfo.dayPeriodFirst) {
      columns.push(periodCol, hourCol, minuteCol);
    } else if (timeInfo.is12Hour) {
      columns.push(hourCol, minuteCol, periodCol);
    } else {
      columns.push(hourCol, minuteCol);
    }

    if (timeInfo.is12Hour) {
      wheelValue.hour = String(parts.hour % 12 === 0 ? 12 : parts.hour % 12);
      wheelValue.period = isPm ? 'pm' : 'am';
    } else {
      wheelValue.hour = String(parts.hour);
    }
    wheelValue.minute = String(parts.minute);
  }

  return {
    columns,
    wheelValue,
    parts,
    formattedValue: formatWheelDateValue(parts, mode),
    is12Hour: timeInfo.is12Hour,
  };
}

/** Applies a single column selection to the current date/time parts and clamps day and range. */
export function applyWheelDateSelection(options: {
  mode: WheelDatePickerMode;
  current: WheelDateParts;
  columnId: string;
  selectedValue: string;
  is12Hour: boolean;
  min?: string;
  max?: string;
}): string {
  const { mode, current, columnId, selectedValue, is12Hour, min, max } = options;
  const next: WheelDateParts = { ...current };

  if (columnId === 'year') {
    next.year = Number(selectedValue);
    next.day = clamp(next.day, 1, daysInMonth(next.year, next.month));
  } else if (columnId === 'month') {
    next.month = clamp(Number(selectedValue), 1, 12);
    next.day = clamp(next.day, 1, daysInMonth(next.year, next.month));
  } else if (columnId === 'day') {
    next.day = clamp(Number(selectedValue), 1, daysInMonth(next.year, next.month));
  } else if (columnId === 'hour') {
    const numeric = Number(selectedValue);
    if (is12Hour) {
      const isPm = current.hour >= 12;
      next.hour = (numeric % 12) + (isPm ? 12 : 0);
    } else {
      next.hour = clamp(numeric, 0, 23);
    }
  } else if (columnId === 'period') {
    const wantsPm = selectedValue === 'pm';
    if (wantsPm && next.hour < 12) next.hour += 12;
    else if (!wantsPm && next.hour >= 12) next.hour -= 12;
  } else if (columnId === 'minute') {
    next.minute = clamp(Number(selectedValue), 0, 59);
  }

  const minParts = min ? parseWheelDateValue(min, mode, { year: next.year }) : null;
  const maxParts = max ? parseWheelDateValue(max, mode, { year: next.year }) : null;
  return formatWheelDateValue(clampDateParts(next, mode, minParts, maxParts), mode);
}
