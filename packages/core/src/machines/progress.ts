import { createStoreMachine, type Machine } from '../kernel.js';

/**
 * Pure Behavior Contract `@monok/progress@1`.
 */
export interface ProgressProps {
  value?: number | null;
  defaultValue?: number | null;
  min?: number;
  max?: number;
}

export interface ProgressSnapshot {
  value: number | null;
  min: number;
  max: number;
  indeterminate: boolean;
  percent: number | null;
}

export type ProgressEvent = { type: 'SET'; value: number | null };

export type ProgressMachine = Machine<ProgressSnapshot, ProgressEvent, ProgressProps>;

export function computeProgressSnapshot(
  value: number | null | undefined,
  min = 0,
  max = 100
): ProgressSnapshot {
  const safeMin = Math.min(min, max);
  const safeMax = Math.max(min, max);
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return { value: null, min: safeMin, max: safeMax, indeterminate: true, percent: null };
  }
  const clamped = Math.min(safeMax, Math.max(safeMin, value));
  const span = safeMax - safeMin;
  const percent = span > 0 ? Math.round(((clamped - safeMin) / span) * 10000) / 100 : 0;
  return { value: clamped, min: safeMin, max: safeMax, indeterminate: false, percent };
}

export function createProgressMachine(initialProps: ProgressProps = {}): ProgressMachine {
  const initialVal =
    initialProps.value !== undefined ? initialProps.value : initialProps.defaultValue ?? null;
  const initial = computeProgressSnapshot(initialVal, initialProps.min, initialProps.max);
  return createStoreMachine<
    { value: number | null },
    ProgressEvent,
    ProgressProps,
    ProgressSnapshot
  >({
    initialProps,
    initialState: { value: initial.value },
    projectSnapshot: (internal, props) =>
      computeProgressSnapshot(
        props.value !== undefined ? props.value : internal.value,
        props.min,
        props.max
      ),
    onPropsChange(state, _prev, next) {
      if (next.value === undefined) return state;
      return next.value === state.value ? state : { value: next.value };
    },
    reduce(state, event, props) {
      if (event.type === 'SET') {
        return props.value !== undefined ? state : { value: event.value };
      }
      return state;
    },
  });
}
