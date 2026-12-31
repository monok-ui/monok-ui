import { createStoreMachine, type Machine } from '../kernel.js';

export interface AccordionItemSpec {
  /** Unique value of the section. */
  value: string;
  /** Shows the section, but it cannot be opened or closed. */
  disabled?: boolean;
}

/**
 * Pure Behavior Contract `@monok/accordion@1`.
 */
export interface AccordionProps {
  value?: string[];
  defaultValue?: string[];
  items?: AccordionItemSpec[];
  multiple?: boolean;
  collapsible?: boolean;
  onValueChange?: (value: string[]) => void;
}

interface AccordionInternalState {
  value: string[];
  focusedValue: string | null;
}

export interface AccordionSnapshot {
  value: string[];
  focusedValue: string | null;
  multiple: boolean;
  collapsible: boolean;
}

export type AccordionEvent =
  | { type: 'TOGGLE'; value: string }
  | { type: 'FOCUS'; value: string }
  | { type: 'BLUR' }
  | { type: 'NAVIGATE'; direction: 'next' | 'prev' | 'first' | 'last' };

export type AccordionMachine = Machine<AccordionSnapshot, AccordionEvent, AccordionProps>;

function isItemDisabled(items: AccordionItemSpec[] | undefined, value: string): boolean {
  if (!items) return false;
  return items.some((item) => item.value === value && item.disabled);
}

export function createAccordionMachine(initialProps: AccordionProps = {}): AccordionMachine {
  const initialValue = initialProps.value ?? initialProps.defaultValue ?? [];

  const project = (internal: AccordionInternalState, props: AccordionProps): AccordionSnapshot => ({
    value: props.value !== undefined ? props.value : internal.value,
    focusedValue: internal.focusedValue,
    multiple: Boolean(props.multiple),
    collapsible: props.collapsible ?? true,
  });

  return createStoreMachine<
    AccordionInternalState,
    AccordionEvent,
    AccordionProps,
    AccordionSnapshot
  >({
    initialProps,
    initialState: {
      value: [...initialValue],
      focusedValue: null,
    },
    projectSnapshot: project,
    onPropsChange(state, _prev, next) {
      if (next.value === undefined) return state;
      if (next.value === state.value) return state;
      return { ...state, value: [...next.value] };
    },
    reduce(state, event, props, effects) {
      const snap = project(state, props);
      const items = props.items ?? [];
      const enabledItems = items.filter((item) => !item.disabled);
      const multiple = Boolean(props.multiple);
      const collapsible = props.collapsible ?? true;

      switch (event.type) {
        case 'TOGGLE': {
          if (isItemDisabled(items, event.value)) return state;
          const isOpen = snap.value.includes(event.value);
          let nextValue: string[];

          if (isOpen) {
            if (!collapsible && !multiple && snap.value.length === 1) {
              return state;
            }
            nextValue = snap.value.filter((v) => v !== event.value);
          } else {
            nextValue = multiple ? [...snap.value, event.value] : [event.value];
          }

          effects.defer(() => props.onValueChange?.(nextValue));
          if (props.value !== undefined) {
            return { ...state, focusedValue: event.value };
          }
          return { value: nextValue, focusedValue: event.value };
        }
        case 'FOCUS':
          if (isItemDisabled(items, event.value)) return state;
          return state.focusedValue === event.value
            ? state
            : { ...state, focusedValue: event.value };
        case 'BLUR':
          return state.focusedValue === null ? state : { ...state, focusedValue: null };
        case 'NAVIGATE': {
          if (enabledItems.length === 0) return state;
          const anchor = state.focusedValue ?? enabledItems[0]!.value;
          const idx = enabledItems.findIndex((item) => item.value === anchor);
          let targetIdx = 0;

          if (event.direction === 'first') targetIdx = 0;
          else if (event.direction === 'last') targetIdx = enabledItems.length - 1;
          else if (event.direction === 'next') targetIdx = idx >= 0 ? (idx + 1) % enabledItems.length : 0;
          else targetIdx = idx >= 0 ? (idx - 1 + enabledItems.length) % enabledItems.length : enabledItems.length - 1;

          const target = enabledItems[targetIdx];
          if (!target) return state;
          return { ...state, focusedValue: target.value };
        }
        default:
          return state;
      }
    },
  });
}
