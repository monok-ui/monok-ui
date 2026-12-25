export type MpRelativeTimeLocale = 'en-US' | 'zh-CN' | 'ar';
export type MpRelativeTimeUnit = 'second' | 'minute' | 'hour' | 'day' | 'month' | 'year';

export interface MpRelativeTimeOptions {
  /** Reference epoch milliseconds or Date (defaults to `Date.now()`). */
  now?: number | Date;
  /** Locale tag supporting `'en-US'`, `'zh-CN'`, and `'ar'` (defaults to `'en-US'`). */
  locale?: string;
  /** Formatting style matching `Intl.RelativeTimeFormat` (defaults to `'long'`). */
  style?: 'long' | 'short' | 'narrow';
  /** `'auto'` allows natural words like `'just now'`, `'yesterday'`, `'tomorrow'`. */
  numeric?: 'always' | 'auto';
  /** Seconds threshold considered `'just now'` when `numeric !== 'always'` (defaults to `5`). */
  justNowThresholdSeconds?: number;
  /** Returned when `target` or `now` is not a valid finite timestamp (defaults to `'—'`). */
  fallbackValue?: string;
}

const SECONDS_PER_MINUTE = 60;
const SECONDS_PER_HOUR = 3600;
const SECONDS_PER_DAY = 86400;
const SECONDS_PER_MONTH = 2592000; // 30 days
const SECONDS_PER_YEAR = 31536000; // 365 days

const EN_UNITS: Record<
  MpRelativeTimeUnit,
  { long: [string, string]; short: [string, string]; narrow: [string, string] }
> = {
  second: { long: ['second', 'seconds'], short: ['sec.', 'sec.'], narrow: ['s', 's'] },
  minute: { long: ['minute', 'minutes'], short: ['min.', 'min.'], narrow: ['m', 'm'] },
  hour: { long: ['hour', 'hours'], short: ['hr.', 'hr.'], narrow: ['h', 'h'] },
  day: { long: ['day', 'days'], short: ['day', 'days'], narrow: ['d', 'd'] },
  month: { long: ['month', 'months'], short: ['mo.', 'mo.'], narrow: ['mo', 'mo'] },
  year: { long: ['year', 'years'], short: ['yr.', 'yr.'], narrow: ['y', 'y'] },
};

const ZH_UNITS: Record<MpRelativeTimeUnit, string> = {
  second: '秒',
  minute: '分钟',
  hour: '小时',
  day: '天',
  month: '个月',
  year: '年',
};

const AR_UNITS: Record<
  MpRelativeTimeUnit,
  { one: string; two: string; few: string; other: string }
> = {
  second: { one: 'ثانية', two: 'ثانيتين', few: 'ثوانٍ', other: 'ثانية' },
  minute: { one: 'دقيقة', two: 'دقيقتين', few: 'دقائق', other: 'دقيقة' },
  hour: { one: 'ساعة', two: 'ساعتين', few: 'ساعات', other: 'ساعة' },
  day: { one: 'يوم', two: 'يومين', few: 'أيام', other: 'يومًا' },
  month: { one: 'شهر', two: 'شهرين', few: 'أشهر', other: 'شهرًا' },
  year: { one: 'سنة', two: 'سنتين', few: 'سنوات', other: 'سنة' },
};

function toEpochMs(input: number | Date): number {
  return input instanceof Date ? input.getTime() : input;
}

function normalizeLocale(raw?: string): MpRelativeTimeLocale {
  const lower = (raw ?? 'en-US').trim().toLowerCase();
  if (lower === 'zh' || lower.startsWith('zh-')) return 'zh-CN';
  if (lower === 'ar' || lower.startsWith('ar-')) return 'ar';
  return 'en-US';
}

function resolveUnitAndValue(diffSeconds: number): { value: number; unit: MpRelativeTimeUnit } {
  const abs = Math.abs(diffSeconds);
  const sign = diffSeconds < 0 ? -1 : 1;

  if (abs < SECONDS_PER_MINUTE) {
    return { value: sign * abs, unit: 'second' };
  }
  const minutes = Math.round(abs / SECONDS_PER_MINUTE);
  if (minutes < 60) {
    return { value: sign * minutes, unit: 'minute' };
  }
  const hours = Math.round(abs / SECONDS_PER_HOUR);
  if (hours < 24) {
    return { value: sign * hours, unit: 'hour' };
  }
  const days = Math.round(abs / SECONDS_PER_DAY);
  if (days < 30) {
    return { value: sign * days, unit: 'day' };
  }
  const months = Math.round(abs / SECONDS_PER_MONTH);
  if (months < 12) {
    return { value: sign * months, unit: 'month' };
  }
  const years = Math.max(1, Math.round(abs / SECONDS_PER_YEAR));
  return { value: sign * years, unit: 'year' };
}

function formatArabicPhrase(count: number, unit: MpRelativeTimeUnit, isPast: boolean): string {
  const forms = AR_UNITS[unit];
  let noun: string;
  if (count === 1) {
    noun = forms.one;
  } else if (count === 2) {
    noun = forms.two;
  } else if (count >= 3 && count <= 10) {
    noun = `${count} ${forms.few}`;
  } else {
    noun = `${count} ${forms.other}`;
  }
  return isPast ? `منذ ${noun}` : `خلال ${noun}`;
}

function fallbackFormat(
  value: number,
  unit: MpRelativeTimeUnit,
  locale: MpRelativeTimeLocale,
  style: 'long' | 'short' | 'narrow',
  numeric: 'always' | 'auto'
): string {
  const isPast = value < 0;
  const count = Math.abs(value);

  if (numeric === 'auto' && unit === 'day' && count === 1) {
    if (locale === 'zh-CN') return isPast ? '昨天' : '明天';
    if (locale === 'ar') return isPast ? 'أمس' : 'غدًا';
    return isPast ? 'yesterday' : 'tomorrow';
  }

  if (locale === 'zh-CN') {
    const unitLabel = ZH_UNITS[unit];
    return isPast ? `${count}${unitLabel}前` : `${count}${unitLabel}后`;
  }

  if (locale === 'ar') {
    return formatArabicPhrase(count, unit, isPast);
  }

  const pair = EN_UNITS[unit][style];
  const label = count === 1 ? pair[0] : pair[1];
  if (style === 'narrow') {
    return isPast ? `${count}${label} ago` : `in ${count}${label}`;
  }
  return isPast ? `${count} ${label} ago` : `in ${count} ${label}`;
}

/**
 * Pure zero-DOM ES2022 relative-time formatter safe for WeChat Mini-Program
 * runtimes that lack `Intl.RelativeTimeFormat`. Supports `en-US`, `zh-CN`, and `ar`.
 */
export function formatMpRelativeTime(
  target: number | Date,
  options: MpRelativeTimeOptions = {}
): string {
  const fallbackValue = options.fallbackValue ?? '—';
  const targetMs = toEpochMs(target);
  const nowMs = options.now !== undefined ? toEpochMs(options.now) : Date.now();
  if (!Number.isFinite(targetMs) || !Number.isFinite(nowMs)) {
    return fallbackValue;
  }

  const locale = normalizeLocale(options.locale);
  const style = options.style ?? 'long';
  const numeric = options.numeric ?? 'auto';
  const threshold = Math.max(0, options.justNowThresholdSeconds ?? 5);
  const rawDiffSeconds = Math.round((targetMs - nowMs) / 1000);
  const diffSeconds = Object.is(rawDiffSeconds, -0) ? 0 : rawDiffSeconds;

  if (numeric !== 'always' && Math.abs(diffSeconds) <= threshold) {
    if (locale === 'zh-CN') return '刚刚';
    if (locale === 'ar') return 'الآن';
    return 'just now';
  }

  const { value, unit } = resolveUnitAndValue(diffSeconds);
  const safeValue = Object.is(value, -0) ? 0 : value;

  if (
    typeof Intl !== 'undefined' &&
    typeof Intl.RelativeTimeFormat === 'function'
  ) {
    try {
      return new Intl.RelativeTimeFormat(locale, { numeric, style }).format(safeValue, unit);
    } catch {
      // Fall through to pure-JS formatting for constrained runtimes.
    }
  }

  return fallbackFormat(safeValue, unit, locale, style, numeric);
}
