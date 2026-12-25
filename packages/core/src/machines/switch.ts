import { createStoreMachine, type Machine } from '../kernel.js';

export interface SwitchProps {
  checked?: boolean;
  defaultChecked?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  name?: string;
  value?: string;
  onCheckedChange?: (checked: boolean) => void;
}

export interface SwitchSnapshot {
  checked: boolean;
  pressed: boolean;
  focused: boolean;
  disabled: boolean;
  readOnly: boolean;
  state: 'checked' | 'unchecked';
}

export type SwitchEvent =
  | { type: 'TOGGLE' }
  | { type: 'SET'; value: boolean }
  | { type: 'PRESS_START' }
  | { type: 'PRESS_END' }
  | { type: 'FOCUS' }
  | { type: 'BLUR' };

export type SwitchMachine = Machine<SwitchSnapshot, SwitchEvent, SwitchProps>;

export function createSwitchMachine(initialProps: SwitchProps = {}): SwitchMachine {
  const initialChecked = initialProps.checked ?? initialProps.defaultChecked ?? false;

  return createStoreMachine<SwitchSnapshot, SwitchEvent, SwitchProps>({
    initialProps,
    initialState: {
      checked: initialChecked,
      pressed: false,
      focused: false,
      disabled: Boolean(initialProps.disabled),
      readOnly: Boolean(initialProps.readOnly),
      state: initialChecked ? 'checked' : 'unchecked',
    },
    onPropsChange(state, _prev, next) {
      const checked = next.checked !== undefined ? next.checked : state.checked;
      const disabled = Boolean(next.disabled);
      const readOnly = Boolean(next.readOnly);
      if (checked === state.checked && disabled === state.disabled && readOnly === state.readOnly) {
        return state;
      }
      return {
        ...state,
        checked,
        disabled,
        readOnly,
        state: checked ? 'checked' : 'unchecked',
      };
    },
    reduce(state, event, props) {
      switch (event.type) {
        case 'PRESS_START':
          if (state.disabled || state.readOnly) return state;
          return state.pressed ? state : { ...state, pressed: true };
        case 'PRESS_END':
          return state.pressed ? { ...state, pressed: false } : state;
        case 'FOCUS':
          return state.focused ? state : { ...state, focused: true };
        case 'BLUR':
          return state.focused ? { ...state, focused: false } : state;
        case 'TOGGLE':
        case 'SET': {
          if (state.disabled || state.readOnly) return state;
          const nextChecked = event.type === 'TOGGLE' ? !state.checked : event.value;
          if (nextChecked === state.checked) return state;
          props.onCheckedChange?.(nextChecked);
          if (props.checked !== undefined) {
            // Controlled mode: keep internal checked synced via syncProps
            return state.pressed ? { ...state, pressed: false } : state;
          }
          return {
            ...state,
            checked: nextChecked,
            pressed: false,
            state: nextChecked ? 'checked' : 'unchecked',
          };
        }
        default:
          return state;
      }
    },
  });
}
