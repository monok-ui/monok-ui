import { createStoreMachine, type Machine } from '../kernel.js';

/**
 * Zero-DOM ES2022 debounced search-query state machine with injectable timer functions
 * for deterministic tests across command palettes, comboboxes, and filter bars.
 */

export interface DebounceQueryProps {
  debounceMs?: number;
  initialQuery?: string;
  onCommit?: (query: string) => void;
}

export interface DebounceQuerySnapshot {
  rawQuery: string;
  committedQuery: string;
  pending: boolean;
}

export type DebounceQueryEvent =
  | { type: 'INPUT'; value: string }
  | { type: 'FLUSH' }
  | { type: 'COMMIT_NOW'; value?: string }
  | { type: 'CANCEL' }
  | { type: 'CLEAR' };

export type DebounceQueryMachine = Machine<
  DebounceQuerySnapshot,
  DebounceQueryEvent,
  DebounceQueryProps
>;

interface DebounceQueryState {
  rawQuery: string;
  committedQuery: string;
  pending: boolean;
}

export function createDebounceQueryMachine(
  initialProps: DebounceQueryProps = {}
): DebounceQueryMachine {
  const start = initialProps.initialQuery ?? '';
  return createStoreMachine<
    DebounceQueryState,
    DebounceQueryEvent,
    DebounceQueryProps,
    DebounceQuerySnapshot
  >({
    initialProps,
    initialState: {
      rawQuery: start,
      committedQuery: start,
      pending: false,
    },
    projectSnapshot(state) {
      return {
        rawQuery: state.rawQuery,
        committedQuery: state.committedQuery,
        pending: state.pending,
      };
    },
    reduce(state, event, props, effects) {
      switch (event.type) {
        case 'INPUT': {
          const isPending = event.value !== state.committedQuery;
          if (event.value === state.rawQuery && isPending === state.pending) return state;
          return { ...state, rawQuery: event.value, pending: isPending };
        }
        case 'FLUSH': {
          if (!state.pending && state.rawQuery === state.committedQuery) return state;
          effects.defer(() => props.onCommit?.(state.rawQuery));
          return { ...state, committedQuery: state.rawQuery, pending: false };
        }
        case 'COMMIT_NOW': {
          const next = event.value ?? state.rawQuery;
          if (next === state.rawQuery && next === state.committedQuery && !state.pending) return state;
          effects.defer(() => props.onCommit?.(next));
          return { rawQuery: next, committedQuery: next, pending: false };
        }
        case 'CANCEL': {
          if (!state.pending) return state;
          return { ...state, rawQuery: state.committedQuery, pending: false };
        }
        case 'CLEAR': {
          if (state.rawQuery === '' && state.committedQuery === '' && !state.pending) return state;
          effects.defer(() => props.onCommit?.(''));
          return { rawQuery: '', committedQuery: '', pending: false };
        }
      }
    },
  });
}
