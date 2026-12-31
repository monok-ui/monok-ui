import { createStoreMachine, type Machine } from '../kernel.js';

export interface SwitchProps {
  /** Controlled state. */
  checked?: boolean;
  /** Initial state when uncontrolled. */
  defaultChecked?: boolean;
  /** Blocks the switch. */
  disabled?: boolean;
  /** Keeps the state visible but fixed. */
  readOnly?: boolean;
  /** Field name for form submission. Not used where there are no forms. */
  name?: string;
  /** Submitted value when on. Not used where there are no forms. */
  value?: string;
  /** Called with the new state. */
  onCheckedChange?: (checked: boolean) => void;
}

interface SwitchInternalState {
  checked: boolean;
  pressed: boolean;
  focused: boolean;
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
  /** Model-to-view synchronization (e.g. Angular CVA writeValue): updates internal state without emitting `onCheckedChange` and ignores `disabled`. */
  | { type: 'SYNC_EXTERNAL'; value: boolean }
  | { type: 'PRESS_START' }
  | { type: 'PRESS_END' }
  | { type: 'FOCUS' }
  | { type: 'BLUR' };

export type SwitchMachine = Machine<SwitchSnapshot, SwitchEvent, SwitchProps>;

export function createSwitchMachine(initialProps: SwitchProps = {}): SwitchMachine {
  const initialChecked = initialProps.checked ?? initialProps.defaultChecked ?? false;

  const project = (internal: SwitchInternalState, props: SwitchProps): SwitchSnapshot => {
    const checked = props.checked !== undefined ? props.checked : internal.checked;
    const disabled = Boolean(props.disabled);
    const readOnly = Boolean(props.readOnly);
    return {
      checked,
      pressed: disabled || readOnly ? false : internal.pressed,
      focused: disabled ? false : internal.focused,
      disabled,
      readOnly,
      state: checked ? 'checked' : 'unchecked',
    };
  };

  return createStoreMachine<SwitchInternalState, SwitchEvent, SwitchProps, SwitchSnapshot>({
    initialProps,
    initialState: {
      checked: initialChecked,
      pressed: false,
      focused: false,
    },
    projectSnapshot: project,
    onPropsChange(state, _prev, next) {
      const checked = next.checked !== undefined ? next.checked : state.checked;
      const pressed = next.disabled || next.readOnly ? false : state.pressed;
      const focused = next.disabled ? false : state.focused;
      if (checked === state.checked && pressed === state.pressed && focused === state.focused) {
        return state;
      }
      return { checked, pressed, focused };
    },
    reduce(state, event, props, effects) {
      const snap = project(state, props);
      switch (event.type) {
        case 'PRESS_START':
          if (snap.disabled || snap.readOnly || state.pressed) return state;
          return { ...state, pressed: true };
        case 'PRESS_END':
          return state.pressed ? { ...state, pressed: false } : state;
        case 'FOCUS':
          if (snap.disabled || state.focused) return state;
          return { ...state, focused: true };
        case 'BLUR':
          return state.focused ? { ...state, focused: false } : state;
        case 'SYNC_EXTERNAL': {
          if (event.value === state.checked) return state;
          return { ...state, checked: event.value, pressed: false };
        }
        case 'TOGGLE':
        case 'SET': {
          if (snap.disabled || snap.readOnly) return state;
          const nextChecked = event.type === 'TOGGLE' ? !snap.checked : event.value;
          if (nextChecked === snap.checked) return state;
          effects.defer(() => props.onCheckedChange?.(nextChecked));
          if (props.checked !== undefined) {
            return state.pressed ? { ...state, pressed: false } : state;
          }
          return {
            ...state,
            checked: nextChecked,
            pressed: false,
          };
        }
        default:
          return state;
      }
    },
  });
}
