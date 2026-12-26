import { createStoreMachine, type Machine } from '../kernel.js';

/**
 * Zero-DOM ES2022 NumberField state machine modeled after React Aria / Base UI / Ark UI:
 * - Projects `role: 'textbox'` + `inputMode` to avoid iOS VoiceOver `spinbutton` quirks.
 * - Handles localized decimal/grouping separators and Unicode minus (`\u2212`).
 * - Rounds step arithmetic to `step` precision to eliminate IEEE-754 drift (`0.1 + 0.2`).
 */
export interface NumberFieldProps {
  value?: number | null;
  defaultValue?: number | null;
  min?: number;
  max?: number;
  step?: number;
  decimalSeparator?: string;
  groupSeparator?: string;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  invalid?: boolean;
  onValueChange?: (value: number | null) => void;
}

export interface NumberFieldState {
  value: number | null;
  draft: string;
  isEditing: boolean;
}

export type NumberFieldEvent =
  | { type: 'INCREMENT' }
  | { type: 'DECREMENT' }
  | { type: 'STEP_BY'; steps: number }
  | { type: 'SET_INPUT'; raw: string }
  | { type: 'COMMIT' }
  | { type: 'SYNC_EXTERNAL'; value: number | null }
  | { type: 'SET_MIN' }
  | { type: 'SET_MAX' };

export interface NumberFieldSnapshot {
  value: number | null;
  inputValue: string;
  role: 'textbox';
  inputMode: 'decimal' | 'numeric';
  min: number | undefined;
  max: number | undefined;
  step: number;
  canIncrement: boolean;
  canDecrement: boolean;
  disabled: boolean;
  readOnly: boolean;
  required: boolean;
  invalid: boolean;
  ariaValueNow: number | undefined;
  ariaValueMin: number | undefined;
  ariaValueMax: number | undefined;
  ariaValueText: string | undefined;
}

export type NumberFieldMachine = Machine<NumberFieldSnapshot, NumberFieldEvent, NumberFieldProps>;

function countDecimalPlaces(n: number): number {
  if (!Number.isFinite(n)) return 0;
  const s = n.toString().toLowerCase();
  const expIdx = s.indexOf('e-');
  if (expIdx >= 0) {
    const mantissa = s.slice(0, expIdx);
    const exp = Number(s.slice(expIdx + 2));
    const dot = mantissa.indexOf('.');
    const frac = dot >= 0 ? mantissa.length - dot - 1 : 0;
    return frac + exp;
  }
  const dot = s.indexOf('.');
  return dot >= 0 ? s.length - dot - 1 : 0;
}

function roundToPrecision(value: number, step: number): number {
  const decimals = Math.min(10, Math.max(0, countDecimalPlaces(step)));
  if (decimals === 0) return Object.is(Math.round(value), -0) ? 0 : Math.round(value);
  const factor = 10 ** decimals;
  const rounded = Math.round((value + Number.EPSILON) * factor) / factor;
  return Object.is(rounded, -0) ? 0 : rounded;
}

function clampValue(value: number, min: number | undefined, max: number | undefined): number {
  let out = value;
  if (typeof min === 'number' && Number.isFinite(min) && out < min) out = min;
  if (typeof max === 'number' && Number.isFinite(max) && out > max) out = max;
  return Object.is(out, -0) ? 0 : out;
}

function resolveStep(step: number | undefined): number {
  return typeof step === 'number' && Number.isFinite(step) && step > 0 ? step : 1;
}

function formatNumber(value: number | null, decimalSeparator: string): string {
  if (value === null || !Number.isFinite(value)) return '';
  const s = String(value);
  return decimalSeparator === '.' ? s : s.replace('.', decimalSeparator);
}

export function parseLocalizedNumber(
  raw: string,
  options: { decimalSeparator?: string; groupSeparator?: string } = {},
): number | null {
  const dec = options.decimalSeparator && options.decimalSeparator.length === 1 ? options.decimalSeparator : '.';
  const grp = options.groupSeparator ?? (dec === ',' ? '.' : ',');
  let normalized = raw.trim().replace(/\u2212/g, '-').replace(/[\s\u00A0\u202F]/g, '');
  if (!normalized) return null;
  if (grp && grp !== dec) {
    normalized = normalized.split(grp).join('');
  }
  if (dec !== '.') {
    normalized = normalized.split(dec).join('.');
  }
  if (!/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(normalized)) return null;
  const parsed = Number(normalized);
  if (!Number.isFinite(parsed)) return null;
  return Object.is(parsed, -0) ? 0 : parsed;
}

export function createNumberFieldMachine(initialProps: NumberFieldProps = {}): NumberFieldMachine {
  const initialStep = resolveStep(initialProps.step);
  const initialDec = initialProps.decimalSeparator ?? '.';
  const seedRaw = initialProps.value !== undefined ? initialProps.value : (initialProps.defaultValue ?? null);
  const seedVal =
    seedRaw !== null && Number.isFinite(seedRaw)
      ? clampValue(roundToPrecision(seedRaw, initialStep), initialProps.min, initialProps.max)
      : null;

  return createStoreMachine<NumberFieldState, NumberFieldEvent, NumberFieldProps, NumberFieldSnapshot>({
    initialState: {
      value: seedVal,
      draft: formatNumber(seedVal, initialDec),
      isEditing: false,
    },
    initialProps,
    reduce(state, event, props, effects) {
      const disabled = Boolean(props.disabled);
      const readOnly = Boolean(props.readOnly);
      const step = resolveStep(props.step);
      const dec = props.decimalSeparator ?? '.';
      const current = props.value !== undefined ? props.value : state.value;

      if (event.type === 'SYNC_EXTERNAL') {
        const next =
          event.value !== null && Number.isFinite(event.value)
            ? clampValue(roundToPrecision(event.value, step), props.min, props.max)
            : null;
        return { value: next, draft: formatNumber(next, dec), isEditing: false };
      }

      if (event.type === 'SET_INPUT') {
        if (disabled || readOnly) return state;
        return { ...state, draft: event.raw, isEditing: true };
      }

      if (disabled || readOnly) return state;

      const commitValue = (nextVal: number | null): NumberFieldState => {
        const clamped =
          nextVal !== null && Number.isFinite(nextVal)
            ? clampValue(roundToPrecision(nextVal, step), props.min, props.max)
            : null;
        if (!Object.is(clamped, current)) {
          effects.defer(() => props.onValueChange?.(clamped));
        }
        return {
          value: props.value !== undefined ? state.value : clamped,
          draft: formatNumber(clamped, dec),
          isEditing: false,
        };
      };

      if (event.type === 'COMMIT') {
        if (!state.isEditing) return state;
        const parsed = parseLocalizedNumber(state.draft, {
          decimalSeparator: props.decimalSeparator,
          groupSeparator: props.groupSeparator,
        });
        if (!state.draft.trim()) {
          return commitValue(null);
        }
        if (parsed === null) {
          return { ...state, draft: formatNumber(current, dec), isEditing: false };
        }
        return commitValue(parsed);
      }

      if (event.type === 'INCREMENT' || event.type === 'DECREMENT' || event.type === 'STEP_BY') {
        const deltaSteps =
          event.type === 'INCREMENT'
            ? 1
            : event.type === 'DECREMENT'
              ? -1
              : Number.isFinite(event.steps)
                ? Math.trunc(event.steps)
                : 0;
        if (deltaSteps === 0) return state;
        const anchor = typeof props.min === 'number' && Number.isFinite(props.min) ? props.min : 0;
        const base =
          current !== null && Number.isFinite(current)
            ? current
            : deltaSteps > 0
              ? (typeof props.min === 'number' && Number.isFinite(props.min) ? props.min - step : 0 - step)
              : (typeof props.max === 'number' && Number.isFinite(props.max) ? props.max + step : 0 + step);
        const rawGrid = (base - anchor) / step;
        const eps = 1e-9;
        const snappedIndex =
          deltaSteps > 0
            ? Math.floor(rawGrid + eps) + deltaSteps
            : Math.ceil(rawGrid - eps) + deltaSteps;
        const rawNext = anchor + snappedIndex * step;
        return commitValue(rawNext);
      }

      if (event.type === 'SET_MIN') {
        return typeof props.min === 'number' && Number.isFinite(props.min) ? commitValue(props.min) : state;
      }

      if (event.type === 'SET_MAX') {
        return typeof props.max === 'number' && Number.isFinite(props.max) ? commitValue(props.max) : state;
      }

      return state;
    },
    projectSnapshot(state, props) {
      const step = resolveStep(props.step);
      const dec = props.decimalSeparator ?? '.';
      const value = props.value !== undefined ? props.value : state.value;
      const disabled = Boolean(props.disabled);
      const readOnly = Boolean(props.readOnly);
      const min = typeof props.min === 'number' && Number.isFinite(props.min) ? props.min : undefined;
      const max = typeof props.max === 'number' && Number.isFinite(props.max) ? props.max : undefined;
      const isInteger =
        countDecimalPlaces(step) === 0 && (min === undefined || min >= 0) && (max === undefined || max >= 0);
      const inputValue = state.isEditing ? state.draft : formatNumber(value, dec);
      const canIncrement = !disabled && !readOnly && (max === undefined || value === null || value < max);
      const canDecrement = !disabled && !readOnly && (min === undefined || value === null || value > min);
      return {
        value,
        inputValue,
        role: 'textbox',
        inputMode: isInteger ? 'numeric' : 'decimal',
        min,
        max,
        step,
        canIncrement,
        canDecrement,
        disabled,
        readOnly,
        required: Boolean(props.required),
        invalid: Boolean(props.invalid),
        ariaValueNow: value ?? undefined,
        ariaValueMin: min,
        ariaValueMax: max,
        ariaValueText: value !== null ? formatNumber(value, dec) : undefined,
      };
    },
  });
}
