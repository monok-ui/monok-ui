import { createStoreMachine, type Machine } from '../kernel.js';

/**
 * Pure Behavior Contract `@monok/number-input@1` (Stepper / NumberInput).
 */
export interface NumberInputProps {
  value?: number;
  defaultValue?: number;
  min?: number;
  max?: number;
  step?: number;
  precision?: number;
  disabled?: boolean;
  readOnly?: boolean;
  onValueChange?: (value: number) => void;
}

interface NumberInputInternalState {
  value: number;
  focused: boolean;
}

export interface NumberInputSnapshot {
  value: number;
  formattedValue: string;
  canIncrement: boolean;
  canDecrement: boolean;
  focused: boolean;
  disabled: boolean;
  readOnly: boolean;
}

export type NumberInputEvent =
  | { type: 'INCREMENT'; large?: boolean }
  | { type: 'DECREMENT'; large?: boolean }
  | { type: 'SET'; value: number }
  | { type: 'SET_BOUND'; bound: 'min' | 'max' }
  | { type: 'FOCUS' }
  | { type: 'BLUR' };

export type NumberInputMachine = Machine<NumberInputSnapshot, NumberInputEvent, NumberInputProps>;

function clampNumber(raw: number, min: number, max: number, precision?: number): number {
  const safeMin = Math.min(min, max);
  const safeMax = Math.max(min, max);
  const fallback = Number.isFinite(safeMin) ? safeMin : Number.isFinite(safeMax) ? safeMax : 0;
  const clamped = Math.min(safeMax, Math.max(safeMin, Number.isFinite(raw) ? raw : fallback));
  if (precision !== undefined && Number.isFinite(precision) && precision >= 0) {
    return Number(clamped.toFixed(precision));
  }
  return Number(clamped.toFixed(6));
}

export function createNumberInputMachine(
  initialProps: NumberInputProps = {}
): NumberInputMachine {
  const min = initialProps.min ?? -Infinity;
  const max = initialProps.max ?? Infinity;
  const initialVal = clampNumber(
    initialProps.value ?? initialProps.defaultValue ?? 0,
    min,
    max,
    initialProps.precision
  );

  const project = (
    internal: NumberInputInternalState,
    props: NumberInputProps
  ): NumberInputSnapshot => {
    const pMin = props.min ?? -Infinity;
    const pMax = props.max ?? Infinity;
    const value = clampNumber(
      props.value !== undefined ? props.value : internal.value,
      pMin,
      pMax,
      props.precision
    );
    const disabled = Boolean(props.disabled);
    const readOnly = Boolean(props.readOnly);
    return {
      value,
      formattedValue:
        props.precision !== undefined ? value.toFixed(props.precision) : String(value),
      canIncrement: !disabled && !readOnly && value < pMax,
      canDecrement: !disabled && !readOnly && value > pMin,
      focused: disabled ? false : internal.focused,
      disabled,
      readOnly,
    };
  };

  return createStoreMachine<
    NumberInputInternalState,
    NumberInputEvent,
    NumberInputProps,
    NumberInputSnapshot
  >({
    initialProps,
    initialState: { value: initialVal, focused: false },
    projectSnapshot: project,
    onPropsChange(state, _prev, next) {
      if (next.value === undefined) return state;
      const val = clampNumber(
        next.value,
        next.min ?? -Infinity,
        next.max ?? Infinity,
        next.precision
      );
      return val === state.value ? state : { ...state, value: val };
    },
    reduce(state, event, props, effects) {
      const snap = project(state, props);
      const step = props.step ?? 1;
      const minBound = props.min ?? -Infinity;
      const maxBound = props.max ?? Infinity;

      switch (event.type) {
        case 'FOCUS':
          return snap.disabled || state.focused ? state : { ...state, focused: true };
        case 'BLUR':
          return state.focused ? { ...state, focused: false } : state;
        case 'INCREMENT': {
          if (!snap.canIncrement) return state;
          const next = clampNumber(
            snap.value + step * (event.large ? 10 : 1),
            minBound,
            maxBound,
            props.precision
          );
          if (next === snap.value) return state;
          effects.defer(() => props.onValueChange?.(next));
          return props.value !== undefined ? state : { ...state, value: next };
        }
        case 'DECREMENT': {
          if (!snap.canDecrement) return state;
          const next = clampNumber(
            snap.value - step * (event.large ? 10 : 1),
            minBound,
            maxBound,
            props.precision
          );
          if (next === snap.value) return state;
          effects.defer(() => props.onValueChange?.(next));
          return props.value !== undefined ? state : { ...state, value: next };
        }
        case 'SET': {
          if (snap.disabled || snap.readOnly) return state;
          const next = clampNumber(event.value, minBound, maxBound, props.precision);
          if (next === snap.value) return state;
          effects.defer(() => props.onValueChange?.(next));
          return props.value !== undefined ? state : { ...state, value: next };
        }
        case 'SET_BOUND': {
          if (snap.disabled || snap.readOnly) return state;
          const target = event.bound === 'min' ? minBound : maxBound;
          if (!Number.isFinite(target) || target === snap.value) return state;
          effects.defer(() => props.onValueChange?.(target));
          return props.value !== undefined ? state : { ...state, value: target };
        }
        default:
          return state;
      }
    },
  });
}
