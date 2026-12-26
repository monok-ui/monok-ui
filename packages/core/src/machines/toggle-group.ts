import { createStoreMachine, type Machine } from '../kernel.js';

export interface ToggleGroupProps {
  /** Pressed values. A group with `multiple: false` holds at most one. */
  value?: string[];
  defaultValue?: string[];
  /** Lets several buttons stay pressed. */
  multiple?: boolean;
  /** Keeps at least one button pressed. */
  required?: boolean;
  disabled?: boolean;
  onValueChange?: (value: string[]) => void;
}

export interface ToggleGroupSnapshot {
  value: string[];
  multiple: boolean;
  disabled: boolean;
}

export type ToggleGroupEvent =
  | { type: 'TOGGLE'; value: string }
  | { type: 'SYNC_EXTERNAL'; value: string[] };

export type ToggleGroupMachine = Machine<ToggleGroupSnapshot, ToggleGroupEvent, ToggleGroupProps>;

export function createToggleGroupMachine(initialProps: ToggleGroupProps = {}): ToggleGroupMachine {
  return createStoreMachine<{ value: string[] }, ToggleGroupEvent, ToggleGroupProps, ToggleGroupSnapshot>({
    initialProps,
    initialState: { value: initialProps.value ?? initialProps.defaultValue ?? [] },
    projectSnapshot: (state, props) => ({
      value: props.value ?? state.value,
      multiple: Boolean(props.multiple),
      disabled: Boolean(props.disabled),
    }),
    reduce(state, event, props, effects) {
      if (event.type === 'SYNC_EXTERNAL') return { value: event.value };
      if (props.disabled) return state;
      const current = props.value ?? state.value;
      const pressed = current.includes(event.value);
      if (pressed && props.required && current.length === 1) return state;
      const others = props.multiple ? current.filter((value) => value !== event.value) : [];
      const next = pressed ? others : [...others, event.value];
      effects.defer(() => props.onValueChange?.(next));
      return { value: next };
    },
  });
}
