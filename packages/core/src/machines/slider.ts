import { createStoreMachine, type Machine } from '../kernel.js';

export interface SliderProps {
  value?: number;
  defaultValue?: number;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  readOnly?: boolean;
  onValueChange?: (value: number) => void;
  onValueCommit?: (value: number) => void;
}

interface SliderInternalState {
  value: number;
  dragging: boolean;
  focused: boolean;
}

export interface SliderSnapshot {
  value: number;
  min: number;
  max: number;
  step: number;
  ratio: number;
  dragging: boolean;
  focused: boolean;
  disabled: boolean;
  readOnly: boolean;
}

export type SliderEvent =
  | { type: 'SET'; value: number; commit?: boolean }
  | { type: 'STEP'; direction: 'inc' | 'dec'; large?: boolean }
  | { type: 'SET_BOUND'; bound: 'min' | 'max' }
  | { type: 'SYNC_EXTERNAL'; value: number }
  | { type: 'DRAG_START' }
  | { type: 'DRAG_END' }
  | { type: 'FOCUS' }
  | { type: 'BLUR' };

export type SliderMachine = Machine<SliderSnapshot, SliderEvent, SliderProps>;

function clampAndStep(raw: number, min: number, max: number, step: number): number {
  const finiteMin = Number.isFinite(min) ? min : 0;
  const finiteMax = Number.isFinite(max) ? max : 100;
  const safeMin = Math.min(finiteMin, finiteMax);
  const safeMax = Math.max(finiteMin, finiteMax);
  const safeStep = Number.isFinite(step) && step > 0 ? step : 1;
  const finiteRaw = Number.isFinite(raw) ? raw : safeMin;
  const clamped = Math.min(safeMax, Math.max(safeMin, finiteRaw));
  const stepped = Math.round((clamped - safeMin) / safeStep) * safeStep + safeMin;
  return Number(Math.min(safeMax, Math.max(safeMin, stepped)).toFixed(6));
}

/**
 * Pure Behavior Contract `@monok/slider@1`.
 */
export function createSliderMachine(initialProps: SliderProps = {}): SliderMachine {
  const min = initialProps.min ?? 0;
  const max = initialProps.max ?? 100;
  const step = initialProps.step ?? 1;
  const initialVal = clampAndStep(initialProps.value ?? initialProps.defaultValue ?? min, min, max, step);

  const project = (internal: SliderInternalState, props: SliderProps): SliderSnapshot => {
    const rawMin = props.min ?? 0;
    const rawMax = props.max ?? 100;
    const pMin = Math.min(Number.isFinite(rawMin) ? rawMin : 0, Number.isFinite(rawMax) ? rawMax : 100);
    const pMax = Math.max(Number.isFinite(rawMin) ? rawMin : 0, Number.isFinite(rawMax) ? rawMax : 100);
    const rawStep = props.step ?? 1;
    const pStep = Number.isFinite(rawStep) && rawStep > 0 ? rawStep : 1;
    const value = clampAndStep(props.value !== undefined ? props.value : internal.value, pMin, pMax, pStep);
    const span = pMax - pMin;
    const disabled = Boolean(props.disabled);
    const readOnly = Boolean(props.readOnly);
    return {
      value,
      min: pMin,
      max: pMax,
      step: pStep,
      ratio: span > 0 ? (value - pMin) / span : 0,
      dragging: disabled || readOnly ? false : internal.dragging,
      focused: disabled ? false : internal.focused,
      disabled,
      readOnly,
    };
  };

  return createStoreMachine<SliderInternalState, SliderEvent, SliderProps, SliderSnapshot>({
    initialProps,
    initialState: { value: initialVal, dragging: false, focused: false },
    projectSnapshot: project,
    onPropsChange(state, _prev, next) {
      if (next.value === undefined) return state;
      const val = clampAndStep(next.value, next.min ?? 0, next.max ?? 100, next.step ?? 1);
      if (val === state.value && !next.disabled) return state;
      return { ...state, value: val, dragging: next.disabled ? false : state.dragging };
    },
    reduce(state, event, props, effects) {
      const snap = project(state, props);
      switch (event.type) {
        case 'SYNC_EXTERNAL':
          return { ...state, value: clampAndStep(event.value, snap.min, snap.max, snap.step) };
        case 'FOCUS':
          return snap.disabled || state.focused ? state : { ...state, focused: true };
        case 'BLUR':
          return state.focused ? { ...state, focused: false } : state;
        case 'DRAG_START':
          return snap.disabled || snap.readOnly ? state : { ...state, dragging: true };
        case 'DRAG_END': {
          if (!state.dragging) return state;
          effects.defer(() => props.onValueCommit?.(snap.value));
          return { ...state, dragging: false };
        }
        case 'SET': {
          if (snap.disabled || snap.readOnly) return state;
          const next = clampAndStep(event.value, snap.min, snap.max, snap.step);
          if (next === snap.value && !event.commit) return state;
          if (next !== snap.value) {
            effects.defer(() => props.onValueChange?.(next));
          }
          if (event.commit) {
            effects.defer(() => props.onValueCommit?.(next));
          }
          return props.value !== undefined ? state : { ...state, value: next };
        }
        case 'STEP': {
          if (snap.disabled || snap.readOnly) return state;
          const delta = snap.step * (event.large ? 10 : 1) * (event.direction === 'inc' ? 1 : -1);
          const next = clampAndStep(snap.value + delta, snap.min, snap.max, snap.step);
          if (next === snap.value) return state;
          effects.defer(() => {
            props.onValueChange?.(next);
            props.onValueCommit?.(next);
          });
          return props.value !== undefined ? state : { ...state, value: next };
        }
        case 'SET_BOUND': {
          if (snap.disabled || snap.readOnly) return state;
          const next = event.bound === 'min' ? snap.min : snap.max;
          if (next === snap.value) return state;
          effects.defer(() => {
            props.onValueChange?.(next);
            props.onValueCommit?.(next);
          });
          return props.value !== undefined ? state : { ...state, value: next };
        }
        default:
          return state;
      }
    },
  });
}
