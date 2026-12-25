/**
 * Pure zero-DOM geometry & WAI-ARIA `role="progressbar"` calculator for `ProgressCircle`.
 * Non-chart single scalar indicator modeled on Ark UI `Progress.Circle` / HeroUI `ProgressCircle`.
 */
export interface ProgressCircleInput {
  value?: number | null;
  min?: number;
  max?: number;
  sizePx?: number;
  strokeWidthPx?: number;
}

export interface ProgressCircleGeometry {
  role: 'progressbar';
  indeterminate: boolean;
  percent: number;
  min: number;
  max: number;
  valueNow: number | undefined;
  radius: number;
  center: number;
  circumference: number;
  strokeDashoffset: number;
}

export function computeProgressCircle(input: ProgressCircleInput): ProgressCircleGeometry {
  const rawMin = input.min !== undefined && Number.isFinite(input.min) ? input.min : 0;
  const rawMax = input.max !== undefined && Number.isFinite(input.max) ? input.max : 100;
  const min = Math.min(rawMin, rawMax);
  const max = Math.max(rawMin, rawMax);
  const size = input.sizePx !== undefined && Number.isFinite(input.sizePx) ? Math.max(12, input.sizePx) : 40;
  const stroke =
    input.strokeWidthPx !== undefined && Number.isFinite(input.strokeWidthPx)
      ? Math.max(1, Math.min(size / 2, input.strokeWidthPx))
      : 4;
  const radius = Math.max(1, (size - stroke) / 2);
  const circumference = Math.round(2 * Math.PI * radius * 1000) / 1000;
  const center = size / 2;

  const isIndeterminate = input.value === null || input.value === undefined || !Number.isFinite(input.value);
  if (isIndeterminate) {
    return {
      role: 'progressbar',
      indeterminate: true,
      percent: 25,
      min,
      max,
      valueNow: undefined,
      radius,
      center,
      circumference,
      strokeDashoffset: Math.round(circumference * 0.75 * 1000) / 1000,
    };
  }

  const clamped = Math.min(max, Math.max(min, input.value as number));
  const span = max - min;
  const ratio = span > 0 ? (clamped - min) / span : 1;
  const percent = Math.round(ratio * 1000) / 10;
  const strokeDashoffset = Math.round(circumference * (1 - ratio) * 1000) / 1000;

  return {
    role: 'progressbar',
    indeterminate: false,
    percent,
    min,
    max,
    valueNow: clamped,
    radius,
    center,
    circumference,
    strokeDashoffset,
  };
}
