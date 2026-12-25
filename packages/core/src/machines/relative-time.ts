import { normalizeLocale, type MonokLocale } from './i18n.js';

export interface RelativeTimeOptions {
  /** Reference epoch timestamp in ms (defaults to `Date.now()`). */
  nowMs?: number;
  locale?: string;
}

type RelativeUnit = 'year' | 'month' | 'week' | 'day' | 'hour' | 'minute' | 'second';

const UNIT_SECONDS: ReadonlyArray<[RelativeUnit, number]> = [
  ['year', 31_536_000],
  ['month', 2_592_000],
  ['week', 604_800],
  ['day', 86_400],
  ['hour', 3_600],
  ['minute', 60],
  ['second', 1],
];

const ZH_UNIT: Readonly<Record<RelativeUnit, string>> = {
  year: '年',
  month: '个月',
  week: '周',
  day: '天',
  hour: '小时',
  minute: '分钟',
  second: '秒',
};

const AR_UNIT: Readonly<Record<RelativeUnit, string>> = {
  year: 'سنة',
  month: 'شهر',
  week: 'أسبوع',
  day: 'يوم',
  hour: 'ساعة',
  minute: 'دقيقة',
  second: 'ثانية',
};

function pureFallback(diffSeconds: number, bundle: MonokLocale): string {
  const abs = Math.abs(diffSeconds);
  if (abs < 10) {
    if (bundle === 'zh-CN') return '刚刚';
    if (bundle === 'ar') return 'الآن';
    return 'just now';
  }

  for (const [unit, size] of UNIT_SECONDS) {
    if (abs >= size || unit === 'second') {
      const value = Math.max(1, Math.round(abs / size));
      const isPast = diffSeconds < 0;
      if (bundle === 'zh-CN') {
        return `${value}${ZH_UNIT[unit]}${isPast ? '前' : '后'}`;
      }
      if (bundle === 'ar') {
        return isPast ? `منذ ${value} ${AR_UNIT[unit]}` : `خلال ${value} ${AR_UNIT[unit]}`;
      }
      const label = value === 1 ? unit : `${unit}s`;
      return isPast ? `${value} ${label} ago` : `in ${value} ${label}`;
    }
  }
  return 'just now';
}

/**
 * Pure zero-DOM relative timestamp formatter safe for Hermes and WeChat Mini-Programs.
 * Uses `Intl.RelativeTimeFormat` when available (inside `try/catch`) and falls back to
 * lightweight zero-dependency `en-US` / `zh-CN` / `ar` formatting otherwise.
 */
export function formatRelativeTime(targetMs: number, options: RelativeTimeOptions = {}): string {
  const nowMs = options.nowMs ?? Date.now();
  const locale = options.locale ?? 'en-US';
  const bundle = normalizeLocale(locale);
  if (!Number.isFinite(targetMs) || !Number.isFinite(nowMs)) {
    return pureFallback(0, bundle);
  }

  const diffSeconds = Math.round((targetMs - nowMs) / 1000);
  if (Math.abs(diffSeconds) < 10) {
    return pureFallback(diffSeconds, bundle);
  }

  if (typeof Intl !== 'undefined' && typeof Intl.RelativeTimeFormat === 'function') {
    try {
      const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
      for (const [unit, size] of UNIT_SECONDS) {
        if (Math.abs(diffSeconds) >= size || unit === 'second') {
          const val = Math.round(diffSeconds / size);
          return rtf.format(val, unit);
        }
      }
    } catch {
      // Fall through to pure JS formatter
    }
  }

  return pureFallback(diffSeconds, bundle);
}
