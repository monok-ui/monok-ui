import { createStoreMachine, type Machine } from '../kernel.js';
import {
  createInitialPresence,
  reducePresence,
  type PresenceMode,
  type PresencePhase,
  type PresenceState,
} from '../primitives/presence.js';
import { findTypeaheadMatch } from '../primitives/typeahead.js';

export interface SelectOptionSpec {
  /** Unique value passed to `onValueChange`. */
  value: string;
  /** Visible text, also used for typing to find an option. */
  label: string;
  /** Skipped by the keyboard and not selectable. */
  disabled?: boolean;
}

/**
 * Pure Behavior Contract `@monok/select@1`.
 */
export interface SelectProps {
  value?: string;
  defaultValue?: string;
  open?: boolean;
  defaultOpen?: boolean;
  items: SelectOptionSpec[];
  disabled?: boolean;
  presenceMode?: PresenceMode;
  onValueChange?: (value: string) => void;
  onOpenChange?: (open: boolean) => void;
}

interface SelectInternalState {
  value: string | null;
  highlightedValue: string | null;
  presence: PresenceState;
}

export interface SelectSnapshot {
  value: string | null;
  selectedOption: SelectOptionSpec | null;
  highlightedValue: string | null;
  open: boolean;
  present: boolean;
  phase: PresencePhase;
  disabled: boolean;
}

export type SelectEvent =
  | { type: 'OPEN' }
  | { type: 'CLOSE' }
  | { type: 'TOGGLE' }
  | { type: 'SELECT'; value: string }
  | { type: 'HIGHLIGHT'; value: string }
  | { type: 'NAVIGATE'; direction: 'next' | 'prev' | 'first' | 'last' }
  /** `char` may hold several buffered characters. */
  | { type: 'TYPEAHEAD'; char: string }
  /** Model-to-view sync (form reset): updates the value without emitting `onValueChange`. */
  | { type: 'SYNC_EXTERNAL'; value: string | null }
  | { type: 'EXIT_COMPLETE'; transitionId?: number };

export type SelectMachine = Machine<SelectSnapshot, SelectEvent, SelectProps>;

export function createSelectMachine(initialProps: SelectProps): SelectMachine {
  const initialOpen = initialProps.open ?? initialProps.defaultOpen ?? false;
  const initialValue = initialProps.value ?? initialProps.defaultValue ?? null;

  const project = (internal: SelectInternalState, props: SelectProps): SelectSnapshot => {
    const mode = props.presenceMode ?? 'immediate';
    const value = props.value !== undefined ? props.value : internal.value;
    let presence = internal.presence;
    if (props.open !== undefined && props.open !== presence.open) {
      presence = reducePresence(
        presence,
        props.open ? { type: 'OPEN', mode } : { type: 'CLOSE', mode },
        mode
      );
    }
    const selectedOption = props.items.find((i) => i.value === value) ?? null;
    return {
      value,
      selectedOption,
      highlightedValue: internal.highlightedValue,
      open: presence.open,
      present: presence.present,
      phase: presence.phase,
      disabled: Boolean(props.disabled),
    };
  };

  return createStoreMachine<SelectInternalState, SelectEvent, SelectProps, SelectSnapshot>({
    initialProps,
    initialState: {
      value: initialValue,
      highlightedValue: initialValue,
      presence: createInitialPresence(initialOpen),
    },
    projectSnapshot: project,
    onPropsChange(state, _prev, next) {
      const mode = next.presenceMode ?? 'immediate';
      let presence = state.presence;
      if (next.open !== undefined && next.open !== presence.open) {
        presence = reducePresence(
          presence,
          next.open ? { type: 'OPEN', mode } : { type: 'CLOSE', mode },
          mode
        );
      }
      const value = next.value !== undefined ? next.value : state.value;
      if (presence === state.presence && value === state.value) return state;
      return { ...state, presence, value };
    },
    reduce(state, event, props, effects) {
      const snap = project(state, props);
      const mode = props.presenceMode ?? 'immediate';
      const enabled = props.items.filter((i) => !i.disabled);

      switch (event.type) {
        case 'OPEN': {
          if (snap.disabled || snap.open) return state;
          effects.defer(() => props.onOpenChange?.(true));
          const highlight = snap.value ?? enabled[0]?.value ?? null;
          if (props.open !== undefined) return { ...state, highlightedValue: highlight };
          return {
            ...state,
            highlightedValue: highlight,
            presence: reducePresence(state.presence, { type: 'OPEN', mode }, mode),
          };
        }
        case 'CLOSE': {
          if (!snap.open) return state;
          effects.defer(() => props.onOpenChange?.(false));
          if (props.open !== undefined) return state;
          return {
            ...state,
            presence: reducePresence(state.presence, { type: 'CLOSE', mode }, mode),
          };
        }
        case 'TOGGLE': {
          if (snap.disabled) return state;
          const nextOpen = !snap.open;
          const highlightedValue = nextOpen
            ? snap.value ?? enabled[0]?.value ?? null
            : state.highlightedValue;
          effects.defer(() => props.onOpenChange?.(nextOpen));
          if (props.open !== undefined) return { ...state, highlightedValue };
          return {
            ...state,
            highlightedValue,
            presence: reducePresence(
              state.presence,
              nextOpen ? { type: 'OPEN', mode } : { type: 'CLOSE', mode },
              mode
            ),
          };
        }
        case 'SELECT': {
          if (snap.disabled) return state;
          const option = enabled.find((i) => i.value === event.value);
          if (!option) return state;
          effects.defer(() => {
            if (option.value !== snap.value) props.onValueChange?.(option.value);
            props.onOpenChange?.(false);
          });
          return {
            value: props.value !== undefined ? state.value : option.value,
            highlightedValue: option.value,
            presence:
              props.open !== undefined
                ? state.presence
                : reducePresence(state.presence, { type: 'CLOSE', mode }, mode),
          };
        }
        case 'HIGHLIGHT':
          return enabled.some((i) => i.value === event.value)
            ? { ...state, highlightedValue: event.value }
            : state;
        case 'NAVIGATE': {
          if (enabled.length === 0) return state;
          const idx = enabled.findIndex((i) => i.value === state.highlightedValue);
          let nextIdx = 0;
          if (event.direction === 'first') nextIdx = 0;
          else if (event.direction === 'last') nextIdx = enabled.length - 1;
          else if (event.direction === 'next') nextIdx = idx >= 0 ? (idx + 1) % enabled.length : 0;
          else nextIdx = idx >= 0 ? (idx - 1 + enabled.length) % enabled.length : enabled.length - 1;
          return { ...state, highlightedValue: enabled[nextIdx]!.value };
        }
        case 'TYPEAHEAD': {
          const current = enabled.findIndex((i) => i.value === state.highlightedValue);
          const match = findTypeaheadMatch(enabled, current, event.char);
          if (!match) return state;
          return { ...state, highlightedValue: match.value };
        }
        case 'SYNC_EXTERNAL':
          return event.value === state.value
            ? state
            : { ...state, value: event.value, highlightedValue: event.value };
        case 'EXIT_COMPLETE': {
          const nextPresence = reducePresence(state.presence, event, mode);
          return nextPresence === state.presence ? state : { ...state, presence: nextPresence };
        }
        default:
          return state;
      }
    },
  });
}
