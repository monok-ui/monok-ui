/**
 * Zero-DOM ES2022 WAI-ARIA `progressbar` projection helper modeled after React Aria / Radix UI.
 * Suppresses `aria-valuenow` and `aria-valuetext` when indeterminate so assistive tech announces
 * busy state accurately rather than "0%".
 */

export interface ProgressLabelOptions {
  readonly value?: number | null;
  readonly min?: number;
  readonly max?: number;
  readonly indeterminate?: boolean;
  readonly unit?: string;
}

export interface ProgressLabelSnapshot {
  readonly role: 'progressbar';
  readonly min: number;
  readonly max: number;
  readonly value: number | null;
  readonly percent: number | null;
  readonly indeterminate: boolean;
  readonly ariaValueNow: number | undefined;
  readonly ariaValueMin: number;
  readonly ariaValueMax: number;
  readonly ariaValueText: string | undefined;
}

export function resolveProgressLabel(options: ProgressLabelOptions = {}): ProgressLabelSnapshot {
  const min = typeof options.min === 'number' && Number.isFinite(options.min) ? options.min : 0;
  const maxRaw = typeof options.max === 'number' && Number.isFinite(options.max) ? options.max : 100;
  const max = maxRaw > min ? maxRaw : min + 100;
  const indeterminate = Boolean(options.indeterminate) || options.value === null || options.value === undefined || !Number.isFinite(options.value);

  if (indeterminate) {
    return {
      role: 'progressbar',
      min,
      max,
      value: null,
      percent: null,
      indeterminate: true,
      ariaValueNow: undefined,
      ariaValueMin: min,
      ariaValueMax: max,
      ariaValueText: undefined,
    };
  }

  const clamped = Math.min(max, Math.max(min, options.value!));
  const percent = Math.round(((clamped - min) / (max - min)) * 100);
  const unit = options.unit ?? '%';
  const ariaValueText = unit === '%' ? `${percent}%` : `${clamped} ${unit}`;
  return {
    role: 'progressbar',
    min,
    max,
    value: clamped,
    percent,
    indeterminate: false,
    ariaValueNow: clamped,
    ariaValueMin: min,
    ariaValueMax: max,
    ariaValueText,
  };
}
