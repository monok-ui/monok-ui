import { createStoreMachine, type Machine } from '../kernel.js';

export interface HistoryProps<T> {
  initialValue: T;
  maxDepth?: number;
  equals?: (a: T, b: T) => boolean;
  onChange?: (value: T, reason: 'push' | 'undo' | 'redo' | 'clear') => void;
}

interface HistoryInternalState<T> {
  past: T[];
  present: T;
  future: T[];
}

export interface HistorySnapshot<T> {
  present: T;
  canUndo: boolean;
  canRedo: boolean;
  pastCount: number;
  futureCount: number;
}

export type HistoryEvent<T> =
  | { type: 'PUSH'; value: T }
  | { type: 'REPLACE_PRESENT'; value: T }
  | { type: 'UNDO' }
  | { type: 'REDO' }
  | { type: 'CLEAR'; value?: T };

export type HistoryMachine<T> = Machine<HistorySnapshot<T>, HistoryEvent<T>, HistoryProps<T>>;

export function createHistoryMachine<T>(initialProps: HistoryProps<T>): HistoryMachine<T> {
  const defaultEq = (a: T, b: T) => Object.is(a, b);

  return createStoreMachine<
    HistoryInternalState<T>,
    HistoryEvent<T>,
    HistoryProps<T>,
    HistorySnapshot<T>
  >({
    initialProps,
    initialState: {
      past: [],
      present: initialProps.initialValue,
      future: [],
    },
    projectSnapshot: (state) => ({
      present: state.present,
      canUndo: state.past.length > 0,
      canRedo: state.future.length > 0,
      pastCount: state.past.length,
      futureCount: state.future.length,
    }),
    reduce(state, event, props, effects) {
      const eq = props.equals ?? defaultEq;
      const limit = Math.max(1, props.maxDepth ?? 50);

      switch (event.type) {
        case 'PUSH': {
          if (eq(state.present, event.value)) return state;
          const nextPast = [...state.past, state.present].slice(-limit);
          effects.defer(() => props.onChange?.(event.value, 'push'));
          return {
            past: nextPast,
            present: event.value,
            future: [],
          };
        }
        case 'REPLACE_PRESENT': {
          if (eq(state.present, event.value)) return state;
          return {
            ...state,
            present: event.value,
          };
        }
        case 'UNDO': {
          if (state.past.length === 0) return state;
          const previous = state.past[state.past.length - 1]!;
          const nextPast = state.past.slice(0, -1);
          const nextFuture = [state.present, ...state.future].slice(0, limit);
          effects.defer(() => props.onChange?.(previous, 'undo'));
          return {
            past: nextPast,
            present: previous,
            future: nextFuture,
          };
        }
        case 'REDO': {
          if (state.future.length === 0) return state;
          const next = state.future[0]!;
          const nextFuture = state.future.slice(1);
          const nextPast = [...state.past, state.present].slice(-limit);
          effects.defer(() => props.onChange?.(next, 'redo'));
          return {
            past: nextPast,
            present: next,
            future: nextFuture,
          };
        }
        case 'CLEAR': {
          const resetVal = event.value !== undefined ? event.value : state.present;
          effects.defer(() => props.onChange?.(resetVal, 'clear'));
          return {
            past: [],
            present: resetVal,
            future: [],
          };
        }
        default:
          return state;
      }
    },
  });
}
