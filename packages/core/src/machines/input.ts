import { createStoreMachine, type Machine } from '../kernel.js';

/**
 * Pure Behavior Contract `@monok/input@1`.
 */
export interface InputProps {
  value?: string;
  defaultValue?: string;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  invalid?: boolean;
  clearable?: boolean;
  maxLength?: number;
  onValueChange?: (value: string) => void;
  onClear?: () => void;
}

interface InputInternalState {
  value: string;
  focused: boolean;
  dirty: boolean;
}

export interface InputSnapshot {
  value: string;
  focused: boolean;
  dirty: boolean;
  filled: boolean;
  showClear: boolean;
  disabled: boolean;
  readOnly: boolean;
  required: boolean;
  invalid: boolean;
}

export type InputEvent =
  | { type: 'CHANGE'; value: string }
  | { type: 'CLEAR' }
  | { type: 'SYNC_EXTERNAL'; value: string }
  | { type: 'FOCUS' }
  | { type: 'BLUR' };

export type InputMachine = Machine<InputSnapshot, InputEvent, InputProps>;

export function createInputMachine(initialProps: InputProps = {}): InputMachine {
  const initialValue = initialProps.value ?? initialProps.defaultValue ?? '';

  const project = (internal: InputInternalState, props: InputProps): InputSnapshot => {
    const value = props.value !== undefined ? props.value : internal.value;
    const disabled = Boolean(props.disabled);
    const readOnly = Boolean(props.readOnly);
    const filled = value.length > 0;
    return {
      value,
      focused: disabled ? false : internal.focused,
      dirty: internal.dirty,
      filled,
      showClear: Boolean(props.clearable) && filled && !disabled && !readOnly,
      disabled,
      readOnly,
      required: Boolean(props.required),
      invalid: Boolean(props.invalid),
    };
  };

  return createStoreMachine<InputInternalState, InputEvent, InputProps, InputSnapshot>({
    initialProps,
    initialState: {
      value: initialValue,
      focused: false,
      dirty: false,
    },
    projectSnapshot: project,
    onPropsChange(state, _prev, next) {
      const value = next.value !== undefined ? next.value : state.value;
      const focused = next.disabled ? false : state.focused;
      if (value === state.value && focused === state.focused) return state;
      return { ...state, value, focused };
    },
    reduce(state, event, props, effects) {
      const snap = project(state, props);
      switch (event.type) {
        case 'FOCUS':
          if (snap.disabled || state.focused) return state;
          return { ...state, focused: true };
        case 'BLUR':
          return state.focused ? { ...state, focused: false } : state;
        case 'SYNC_EXTERNAL':
          if (event.value === state.value && !state.dirty) return state;
          return { ...state, value: event.value, dirty: false };
        case 'CHANGE': {
          if (snap.disabled || snap.readOnly) return state;
          const nextValue =
            props.maxLength !== undefined && props.maxLength >= 0
              ? event.value.slice(0, props.maxLength)
              : event.value;
          if (nextValue === snap.value) return state;
          effects.defer(() => props.onValueChange?.(nextValue));
          if (props.value !== undefined) {
            return state.dirty ? state : { ...state, dirty: true };
          }
          return { ...state, value: nextValue, dirty: true };
        }
        case 'CLEAR': {
          if (snap.disabled || snap.readOnly || snap.value === '') return state;
          effects.defer(() => {
            props.onValueChange?.('');
            props.onClear?.();
          });
          if (props.value !== undefined) {
            return state.dirty ? state : { ...state, dirty: true };
          }
          return { ...state, value: '', dirty: true };
        }
        default:
          return state;
      }
    },
  });
}
