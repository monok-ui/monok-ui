import { createStoreMachine, type Machine } from '../kernel.js';

export interface RadioItemSpec {
  value: string;
  disabled?: boolean;
}

/**
 * Pure Behavior Contract `@monok/radio-group@1` (shared foundation for RadioGroup & SegmentedControl).
 */
export interface RadioGroupProps {
  value?: string;
  defaultValue?: string;
  items: RadioItemSpec[];
  disabled?: boolean;
  /** Selects the first enabled item when there is no value. Defaults to true. */
  autoSelect?: boolean;
  loop?: boolean;
  onValueChange?: (value: string) => void;
}

interface RadioGroupInternalState {
  value: string | null;
  focusedValue: string | null;
}

export interface RadioGroupSnapshot {
  value: string | null;
  focusedValue: string | null;
  disabled: boolean;
}

export type RadioGroupEvent =
  | { type: 'SELECT'; value: string }
  | { type: 'NAVIGATE'; direction: 'next' | 'prev' | 'first' | 'last' }
  | { type: 'SYNC_EXTERNAL'; value: string | null }
  | { type: 'FOCUS'; value: string }
  | { type: 'BLUR' };

export type RadioGroupMachine = Machine<RadioGroupSnapshot, RadioGroupEvent, RadioGroupProps>;

export function createRadioGroupMachine(initialProps: RadioGroupProps): RadioGroupMachine {
  const initialValue =
    initialProps.value ??
    initialProps.defaultValue ??
    (initialProps.autoSelect === false
      ? null
      : initialProps.items.find((i) => !i.disabled)?.value) ??
    null;

  const project = (internal: RadioGroupInternalState, props: RadioGroupProps): RadioGroupSnapshot => ({
    value: props.value !== undefined ? props.value : internal.value,
    focusedValue: internal.focusedValue,
    disabled: Boolean(props.disabled),
  });

  return createStoreMachine<
    RadioGroupInternalState,
    RadioGroupEvent,
    RadioGroupProps,
    RadioGroupSnapshot
  >({
    initialProps,
    initialState: { value: initialValue, focusedValue: null },
    projectSnapshot: project,
    onPropsChange(state, _prev, next) {
      if (next.value === undefined || next.value === state.value) return state;
      return { ...state, value: next.value };
    },
    reduce(state, event, props, effects) {
      const snap = project(state, props);
      const enabled = props.items.filter((i) => !i.disabled && !snap.disabled);
      const loop = props.loop ?? true;

      switch (event.type) {
        case 'SELECT': {
          if (snap.disabled || !enabled.some((i) => i.value === event.value)) return state;
          if (event.value === snap.value) return state;
          effects.defer(() => props.onValueChange?.(event.value));
          return props.value !== undefined
            ? { ...state, focusedValue: event.value }
            : { value: event.value, focusedValue: event.value };
        }
        case 'SYNC_EXTERNAL':
          return event.value === state.value ? state : { ...state, value: event.value };
        case 'FOCUS':
          return { ...state, focusedValue: event.value };
        case 'BLUR':
          return state.focusedValue === null ? state : { ...state, focusedValue: null };
        case 'NAVIGATE': {
          if (enabled.length === 0) return state;
          const anchor = state.focusedValue ?? snap.value;
          const idx = enabled.findIndex((i) => i.value === anchor);
          let nextIdx = 0;
          if (event.direction === 'first') nextIdx = 0;
          else if (event.direction === 'last') nextIdx = enabled.length - 1;
          else if (event.direction === 'next') {
            nextIdx = idx < 0 ? 0 : idx + 1 < enabled.length ? idx + 1 : loop ? 0 : idx;
          } else {
            nextIdx = idx < 0 ? enabled.length - 1 : idx - 1 >= 0 ? idx - 1 : loop ? enabled.length - 1 : idx;
          }
          const target = enabled[nextIdx]!;
          if (target.value !== snap.value) {
            effects.defer(() => props.onValueChange?.(target.value));
          }
          return props.value !== undefined
            ? { ...state, focusedValue: target.value }
            : { value: target.value, focusedValue: target.value };
        }
        default:
          return state;
      }
    },
  });
}
