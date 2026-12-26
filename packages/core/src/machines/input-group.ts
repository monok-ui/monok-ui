import { createStoreMachine, type Machine } from '../kernel.js';

/**
 * Zero-DOM InputGroup state machine (`@monok/input-group@1`).
 * Tracks focus-within, controlled/uncontrolled value, disabled/readOnly/invalid propagation,
 * and clear-action eligibility for prefix/suffix/addon inputs (inspired by shadcn/ui Base UI & HeroUI v3).
 */
export interface InputGroupProps {
  value?: string;
  defaultValue?: string;
  disabled?: boolean;
  readOnly?: boolean;
  invalid?: boolean;
  clearable?: boolean;
  hasPrefix?: boolean;
  hasSuffix?: boolean;
  onValueChange?: (value: string) => void;
  onClear?: () => void;
}

export interface InputGroupState {
  value: string;
  focused: boolean;
}

export type InputGroupEvent =
  | { type: 'FOCUS' }
  | { type: 'BLUR' }
  | { type: 'SET_VALUE'; value: string }
  | { type: 'CLEAR' };

export interface InputGroupSnapshot {
  value: string;
  focused: boolean;
  disabled: boolean;
  readOnly: boolean;
  invalid: boolean;
  filled: boolean;
  showClear: boolean;
  hasPrefix: boolean;
  hasSuffix: boolean;
}

export type InputGroupMachine = Machine<InputGroupSnapshot, InputGroupEvent, InputGroupProps>;

export function createInputGroupMachine(initialProps: InputGroupProps = {}): InputGroupMachine {
  return createStoreMachine<InputGroupState, InputGroupEvent, InputGroupProps, InputGroupSnapshot>({
    initialState: {
      value: initialProps.value ?? initialProps.defaultValue ?? '',
      focused: false,
    },
    initialProps,
    reduce(state, event, props, effects) {
      if (event.type === 'FOCUS') {
        if (props.disabled) return state;
        return { ...state, focused: true };
      }
      if (event.type === 'BLUR') {
        return { ...state, focused: false };
      }
      if (event.type === 'SET_VALUE') {
        if (props.disabled || props.readOnly) return state;
        const nextValue = event.value;
        effects.defer(() => props.onValueChange?.(nextValue));
        return props.value !== undefined ? state : { ...state, value: nextValue };
      }
      if (event.type === 'CLEAR') {
        if (props.disabled || props.readOnly) return state;
        effects.defer(() => {
          props.onClear?.();
          props.onValueChange?.('');
        });
        return props.value !== undefined ? state : { ...state, value: '' };
      }
      return state;
    },
    projectSnapshot(state, props) {
      const value = props.value ?? state.value;
      const disabled = Boolean(props.disabled);
      const readOnly = Boolean(props.readOnly);
      const invalid = Boolean(props.invalid);
      const filled = value.length > 0;
      const showClear = Boolean(props.clearable) && filled && !disabled && !readOnly;
      return {
        value,
        focused: !disabled && state.focused,
        disabled,
        readOnly,
        invalid,
        filled,
        showClear,
        hasPrefix: Boolean(props.hasPrefix),
        hasSuffix: Boolean(props.hasSuffix),
      };
    },
  });
}
