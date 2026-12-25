export type MeterStatus = 'optimum' | 'suboptimum' | 'even-less-good';

export interface MeterInput {
  value: number;
  min?: number;
  max?: number;
  low?: number;
  high?: number;
  optimum?: number;
}

export interface MeterState {
  value: number;
  min: number;
  max: number;
  low: number;
  high: number;
  optimum: number;
  /** Normalized fill percentage in `[0, 100]` rounded to one decimal place. */
  percent: number;
  status: MeterStatus;
}

function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

/**
 * Pure zero-DOM scalar gauge computation following the WHATWG HTML `<meter>`
 * threshold algorithm (`optimum < low`, `low <= optimum <= high`, `optimum > high`).
 */
export function computeMeterState(input: MeterInput): MeterState {
  const rawMin = Number.isFinite(input.min) ? (input.min as number) : 0;
  const rawMax = Number.isFinite(input.max) ? (input.max as number) : 1;
  const min = rawMin;
  const max = rawMax < min ? min : rawMax;

  const value = Number.isFinite(input.value) ? clamp(input.value, min, max) : min;
  const low =
    input.low !== undefined && Number.isFinite(input.low) ? clamp(input.low, min, max) : min;
  const high =
    input.high !== undefined && Number.isFinite(input.high) ? clamp(input.high, low, max) : max;
  const optimum =
    input.optimum !== undefined && Number.isFinite(input.optimum)
      ? clamp(input.optimum, min, max)
      : (min + max) / 2;

  let status: MeterStatus;
  if (optimum < low) {
    if (value < low) status = 'optimum';
    else if (value <= high) status = 'suboptimum';
    else status = 'even-less-good';
  } else if (optimum > high) {
    if (value > high) status = 'optimum';
    else if (value >= low) status = 'suboptimum';
    else status = 'even-less-good';
  } else {
    status = value >= low && value <= high ? 'optimum' : 'suboptimum';
  }

  const range = max - min;
  const percent = range <= 0 ? 0 : Math.round(((value - min) / range) * 1000) / 10;

  return {
    value,
    min,
    max,
    low,
    high,
    optimum,
    percent,
    status,
  };
}
