/**
 * Pure zero-DOM ES2022 finite-safe ratio clamping and WHATWG `<meter>` status
 * classifier for uni-app and WeChat Mini-Program runtimes, matching
 * `@monok-ui/core`.
 */

export type MpRatioMeterStatus = 'optimum' | 'suboptimum' | 'even-less-good';

export interface MpRatioInput {
  readonly value: number;
  readonly min?: number;
  readonly max?: number;
}

export interface MpRatioResult {
  readonly value: number;
  readonly ratio: number;
  readonly percent: number;
}

export interface MpMeterStatusInput extends MpRatioInput {
  readonly low?: number;
  readonly high?: number;
  readonly optimum?: number;
}

export function clampMpRatio(input: MpRatioInput): MpRatioResult {
  const min = Number.isFinite(input.min) ? (input.min as number) : 0;
  const rawMax = Number.isFinite(input.max) ? (input.max as number) : 100;
  const max = rawMax > min ? rawMax : min + 1;
  const rawValue = Number.isFinite(input.value) ? input.value : min;
  const value = Math.min(max, Math.max(min, rawValue));
  const ratio = (value - min) / (max - min);
  return {
    value,
    ratio,
    percent: Math.round(ratio * 100),
  };
}

export function computeMpMeterStatus(input: MpMeterStatusInput): MpRatioMeterStatus {
  const min = Number.isFinite(input.min) ? (input.min as number) : 0;
  const rawMax = Number.isFinite(input.max) ? (input.max as number) : 100;
  const max = rawMax > min ? rawMax : min + 1;
  const { value } = clampMpRatio({ value: input.value, min, max });
  const low = Number.isFinite(input.low) ? Math.min(max, Math.max(min, input.low as number)) : min;
  const high = Number.isFinite(input.high) ? Math.min(max, Math.max(low, input.high as number)) : max;
  const optimum = Number.isFinite(input.optimum)
    ? Math.min(max, Math.max(min, input.optimum as number))
    : (min + max) / 2;

  if (optimum >= low && optimum <= high) {
    return value >= low && value <= high ? 'optimum' : 'suboptimum';
  }
  if (optimum < low) {
    if (value < low) return 'optimum';
    if (value <= high) return 'suboptimum';
    return 'even-less-good';
  }
  if (value > high) return 'optimum';
  if (value >= low) return 'suboptimum';
  return 'even-less-good';
}
