import { createStoreMachine, type Machine } from '../kernel.js';

export type CheckedState = boolean | 'indeterminate';

/**
 * Pure Behavior Contract `@monok/checkbox@1`.
 */
export interface CheckboxProps {
  /** Controlled state. `indeterminate` shows a dash. */
  checked?: CheckedState;
  /** Initial state when uncontrolled. */
  defaultChecked?: CheckedState;
  /** Blocks the checkbox. */
  disabled?: boolean;
  /** Keeps the state visible but fixed. */
  readOnly?: boolean;
  /** Blocks form submission until checked. Needs `name`, and does nothing where there are no forms. */
  required?: boolean;
  /** Field name for form submission. Not used where there are no forms. */
  name?: string;
  /** Submitted value when checked. Not used where there are no forms. */
  value?: string;
  /** Called with the new state. */
  onCheckedChange?: (checked: CheckedState) => void;
}

interface CheckboxInternalState {
  checked: CheckedState;
  pressed: boolean;
  focused: boolean;
}

export interface CheckboxSnapshot {
  checked: CheckedState;
  indeterminate: boolean;
  pressed: boolean;
  focused: boolean;
  disabled: boolean;
  readOnly: boolean;
  required: boolean;
  state: 'checked' | 'unchecked' | 'indeterminate';
}

export type CheckboxEvent =
  | { type: 'TOGGLE' }
  | { type: 'SET'; value: CheckedState }
  | { type: 'SYNC_EXTERNAL'; value: CheckedState }
  | { type: 'PRESS_START' }
  | { type: 'PRESS_END' }
  | { type: 'FOCUS' }
  | { type: 'BLUR' };

export type CheckboxMachine = Machine<CheckboxSnapshot, CheckboxEvent, CheckboxProps>;

function toStateLabel(checked: CheckedState): 'checked' | 'unchecked' | 'indeterminate' {
  if (checked === 'indeterminate') return 'indeterminate';
  return checked ? 'checked' : 'unchecked';
}

export function createCheckboxMachine(initialProps: CheckboxProps = {}): CheckboxMachine {
  const initialChecked: CheckedState =
    initialProps.checked ?? initialProps.defaultChecked ?? false;

  const project = (internal: CheckboxInternalState, props: CheckboxProps): CheckboxSnapshot => {
    const checked: CheckedState = props.checked !== undefined ? props.checked : internal.checked;
    const disabled = Boolean(props.disabled);
    const readOnly = Boolean(props.readOnly);
    return {
      checked,
      indeterminate: checked === 'indeterminate',
      pressed: disabled || readOnly ? false : internal.pressed,
      focused: disabled ? false : internal.focused,
      disabled,
      readOnly,
      required: Boolean(props.required),
      state: toStateLabel(checked),
    };
  };

  return createStoreMachine<CheckboxInternalState, CheckboxEvent, CheckboxProps, CheckboxSnapshot>({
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
        case 'SYNC_EXTERNAL':
          if (event.value === state.checked) return state;
          return { ...state, checked: event.value, pressed: false };
        case 'TOGGLE':
        case 'SET': {
          if (snap.disabled || snap.readOnly) return state;
          const nextChecked: CheckedState =
            event.type === 'TOGGLE'
              ? snap.checked === 'indeterminate'
                ? true
                : !snap.checked
              : event.value;
          if (nextChecked === snap.checked) return state;
          effects.defer(() => props.onCheckedChange?.(nextChecked));
          if (props.checked !== undefined) {
            return state.pressed ? { ...state, pressed: false } : state;
          }
          return { ...state, checked: nextChecked, pressed: false };
        }
        default:
          return state;
      }
    },
  });
}
