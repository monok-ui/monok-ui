import { createStoreMachine, type Machine } from '../kernel.js';

/**
 * Pure Behavior Contract `@monok/rating@1`.
 */
export interface RatingProps {
  value?: number;
  defaultValue?: number;
  max?: number;
  allowHalf?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  onValueChange?: (value: number) => void;
}

interface RatingInternalState {
  value: number;
  hoverValue: number | null;
}

export interface RatingSnapshot {
  value: number;
  displayValue: number;
  hoverValue: number | null;
  max: number;
  allowHalf: boolean;
  disabled: boolean;
  readOnly: boolean;
}

export type RatingEvent =
  | { type: 'SET'; value: number }
  | { type: 'HOVER'; value: number | null }
  | { type: 'STEP'; direction: 'inc' | 'dec' }
  | { type: 'SET_BOUND'; bound: 'min' | 'max' };

export type RatingMachine = Machine<RatingSnapshot, RatingEvent, RatingProps>;

function normalizeRating(raw: number, max: number, allowHalf: boolean): number {
  const safeMax = Number.isFinite(max) ? Math.max(1, max) : 5;
  const finiteRaw = Number.isFinite(raw) ? raw : 0;
  const clamped = Math.min(safeMax, Math.max(0, finiteRaw));
  return allowHalf ? Math.round(clamped * 2) / 2 : Math.round(clamped);
}

export function createRatingMachine(initialProps: RatingProps = {}): RatingMachine {
  const max = initialProps.max ?? 5;
  const allowHalf = Boolean(initialProps.allowHalf);
  const initialVal = normalizeRating(
    initialProps.value ?? initialProps.defaultValue ?? 0,
    max,
    allowHalf
  );

  const project = (internal: RatingInternalState, props: RatingProps): RatingSnapshot => {
    const rawMax = props.max ?? 5;
    const pMax = Number.isFinite(rawMax) ? Math.max(1, rawMax) : 5;
    const pHalf = Boolean(props.allowHalf);
    const value = normalizeRating(
      props.value !== undefined ? props.value : internal.value,
      pMax,
      pHalf
    );
    const interactive = !props.disabled && !props.readOnly;
    const hoverValue = interactive && internal.hoverValue !== null
      ? normalizeRating(internal.hoverValue, pMax, pHalf)
      : null;
    return {
      value,
      displayValue: hoverValue ?? value,
      hoverValue,
      max: pMax,
      allowHalf: pHalf,
      disabled: Boolean(props.disabled),
      readOnly: Boolean(props.readOnly),
    };
  };

  return createStoreMachine<RatingInternalState, RatingEvent, RatingProps, RatingSnapshot>({
    initialProps,
    initialState: { value: initialVal, hoverValue: null },
    projectSnapshot: project,
    onPropsChange(state, _prev, next) {
      if (next.value === undefined) return state;
      const val = normalizeRating(next.value, next.max ?? 5, Boolean(next.allowHalf));
      return val === state.value ? state : { ...state, value: val };
    },
    reduce(state, event, props, effects) {
      const snap = project(state, props);
      if (snap.disabled || snap.readOnly) return state;
      const step = snap.allowHalf ? 0.5 : 1;

      switch (event.type) {
        case 'HOVER':
          return { ...state, hoverValue: event.value };
        case 'SET': {
          const next = normalizeRating(event.value, snap.max, snap.allowHalf);
          if (next === snap.value) return state.hoverValue === null ? state : { ...state, hoverValue: null };
          effects.defer(() => props.onValueChange?.(next));
          return props.value !== undefined
            ? { ...state, hoverValue: null }
            : { value: next, hoverValue: null };
        }
        case 'STEP': {
          const delta = event.direction === 'inc' ? step : -step;
          const next = normalizeRating(snap.value + delta, snap.max, snap.allowHalf);
          if (next === snap.value) return state;
          effects.defer(() => props.onValueChange?.(next));
          return props.value !== undefined ? state : { ...state, value: next };
        }
        case 'SET_BOUND': {
          const next = event.bound === 'min' ? 0 : snap.max;
          if (next === snap.value) return state;
          effects.defer(() => props.onValueChange?.(next));
          return props.value !== undefined ? state : { ...state, value: next };
        }
        default:
          return state;
      }
    },
  });
}
