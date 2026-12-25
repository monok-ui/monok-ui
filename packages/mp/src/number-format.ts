export interface CurrencyFormatOptions {
  /** ISO 4217 currency code (defaults to `'USD'`). */
  currency?: string;
  /** BCP 47 locale tag passed to `Intl.NumberFormat` when available. */
  locale?: string;
  /** Fraction digits to display (defaults to `2`, or `0` for `JPY`/`KRW`). */
  decimals?: number;
  /** Optional explicit currency symbol override for fallback formatting. */
  symbol?: string;
  /** Enable thousands grouping (defaults to `true`). */
  useGrouping?: boolean;
  /** Returned when `value` is not finite (defaults to `'—'`). */
  fallbackValue?: string;
}

export interface CompactNumberOptions {
  /** BCP 47 locale tag passed to `Intl.NumberFormat` when available. */
  locale?: string;
  /** Maximum fraction digits (defaults to `1`). */
  maximumFractionDigits?: number;
  /** Returned when `value` is not finite (defaults to `'—'`). */
  fallbackValue?: string;
}

const CURRENCY_SYMBOLS: Record<string, string> = {
  USD: '$',
  EUR: '€',
  GBP: '£',
  CNY: '¥',
  JPY: '¥',
  KRW: '₩',
  HKD: 'HK$',
  TWD: 'NT$',
  CAD: 'CA$',
  AUD: 'A$',
};

const ZERO_DECIMAL_CURRENCIES = new Set(['JPY', 'KRW']);

const COMPACT_UNITS: ReadonlyArray<{ threshold: number; suffix: string }> = [
  { threshold: 1e12, suffix: 'T' },
  { threshold: 1e9, suffix: 'B' },
  { threshold: 1e6, suffix: 'M' },
  { threshold: 1e3, suffix: 'K' },
];

function groupIntegerPart(digits: string): string {
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

function getDecimalPlaces(num: number): number {
  if (!Number.isFinite(num)) return 0;
  const text = num.toString().toLowerCase();
  const expIdx = text.indexOf('e-');
  if (expIdx !== -1) {
    const mantissa = text.slice(0, expIdx);
    const dotIdx = mantissa.indexOf('.');
    const mantissaDecimals = dotIdx === -1 ? 0 : mantissa.length - dotIdx - 1;
    const exp = Number(text.slice(expIdx + 2));
    return mantissaDecimals + (Number.isFinite(exp) ? exp : 0);
  }
  const dotIdx = text.indexOf('.');
  return dotIdx === -1 ? 0 : text.length - dotIdx - 1;
}

function fallbackFormatCurrency(
  value: number,
  currency: string,
  decimals: number,
  useGrouping: boolean,
  symbolOverride?: string
): string {
  const fixed = Math.abs(value).toFixed(decimals);
  const negative = value < 0 && Number(fixed) !== 0;
  const [rawInt = '0', frac] = fixed.split('.');
  const intPart = useGrouping ? groupIntegerPart(rawInt) : rawInt;
  const formattedNumber = frac !== undefined ? `${intPart}.${frac}` : intPart;
  const symbol = symbolOverride ?? CURRENCY_SYMBOLS[currency] ?? `${currency} `;
  return `${negative ? '-' : ''}${symbol}${formattedNumber}`;
}

/**
 * Pure zero-DOM currency formatter with safe pure-JS fallback when `Intl` is
 * unavailable or throws inside constrained Mini-Program JS engines.
 */
export function formatCurrency(value: number, options: CurrencyFormatOptions = {}): string {
  const fallbackValue = options.fallbackValue ?? '—';
  if (!Number.isFinite(value)) return fallbackValue;

  const currency = (options.currency ?? 'USD').trim().toUpperCase() || 'USD';
  const defaultDecimals = ZERO_DECIMAL_CURRENCIES.has(currency) ? 0 : 2;
  const rawDecimals = options.decimals ?? defaultDecimals;
  const decimals = Math.min(6, Math.max(0, Math.trunc(rawDecimals)));
  const useGrouping = options.useGrouping !== false;

  if (
    !options.symbol &&
    typeof Intl !== 'undefined' &&
    typeof Intl.NumberFormat === 'function'
  ) {
    try {
      const normalized = Math.abs(value) < Math.pow(10, -decimals) / 2 ? 0 : value;
      return new Intl.NumberFormat(options.locale ?? 'en-US', {
        style: 'currency',
        currency,
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
        useGrouping,
      }).format(normalized);
    } catch {
      // Fall through to pure-JS formatting.
    }
  }

  return fallbackFormatCurrency(value, currency, decimals, useGrouping, options.symbol);
}

function fallbackFormatCompact(value: number, maxFractionDigits: number): string {
  const abs = Math.abs(value);
  const sign = value < 0 ? '-' : '';

  if (abs < 1000) {
    const rounded = Number(abs.toFixed(maxFractionDigits));
    if (rounded === 0) return '0';
    if (rounded >= 1000) return `${sign}1K`;
    return `${sign}${rounded}`;
  }

  for (let i = 0; i < COMPACT_UNITS.length; i++) {
    const unit = COMPACT_UNITS[i]!;
    if (abs >= unit.threshold) {
      let scaled = Number((abs / unit.threshold).toFixed(maxFractionDigits));
      let suffix = unit.suffix;
      if (scaled >= 1000 && i > 0) {
        const nextUnit = COMPACT_UNITS[i - 1]!;
        scaled = Number((abs / nextUnit.threshold).toFixed(maxFractionDigits));
        suffix = nextUnit.suffix;
      }
      const formatted = scaled.toString();
      return `${sign}${formatted}${suffix}`;
    }
  }

  return `${sign}${abs}`;
}

/**
 * Pure zero-DOM compact number formatter (e.g. `1250` -> `1.3K`, `2400000` -> `2.4M`)
 * with safe pure-JS fallback when `Intl` or compact notation is unavailable.
 */
export function formatCompactNumber(
  value: number,
  options: CompactNumberOptions = {}
): string {
  const fallbackValue = options.fallbackValue ?? '—';
  if (!Number.isFinite(value)) return fallbackValue;

  const rawMax = options.maximumFractionDigits ?? 1;
  const maxFractionDigits = Math.min(4, Math.max(0, Math.trunc(rawMax)));

  if (typeof Intl !== 'undefined' && typeof Intl.NumberFormat === 'function') {
    try {
      return new Intl.NumberFormat(options.locale ?? 'en-US', {
        notation: 'compact',
        maximumFractionDigits: maxFractionDigits,
      }).format(value === 0 ? 0 : value);
    } catch {
      // Fall through to pure-JS compact formatting.
    }
  }

  return fallbackFormatCompact(value, maxFractionDigits);
}

/**
 * Clamp `value` into `[min, max]` and snap cleanly to `step` intervals while
 * guarding swapped bounds, non-finite inputs, and IEEE-754 floating-point drift.
 */
export function clampStepValue(
  value: number,
  min: number = Number.NEGATIVE_INFINITY,
  max: number = Number.POSITIVE_INFINITY,
  step: number = 1
): number {
  const low = Number.isFinite(min) && Number.isFinite(max) && min > max ? max : min;
  const high = Number.isFinite(min) && Number.isFinite(max) && min > max ? min : max;
  const base = Number.isFinite(low) ? low : 0;

  if (!Number.isFinite(value)) {
    const fallback = Number.isFinite(low) ? low : Number.isFinite(high) ? high : 0;
    return Object.is(fallback, -0) ? 0 : fallback;
  }

  const clamped = Math.min(high, Math.max(low, value));
  if (!Number.isFinite(step) || step <= 0) {
    return Object.is(clamped, -0) ? 0 : clamped;
  }

  const snapped = base + Math.round((clamped - base) / step) * step;
  const bounded = Math.min(high, Math.max(low, snapped));
  const precision = Math.min(12, Math.max(getDecimalPlaces(step), Number.isFinite(low) ? getDecimalPlaces(low) : 0));
  const rounded = Number(bounded.toFixed(precision));
  return Object.is(rounded, -0) ? 0 : rounded;
}
