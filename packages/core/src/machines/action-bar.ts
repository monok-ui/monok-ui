import { createStoreMachine, type Machine } from '../kernel.js';

/**
 * Zero-DOM ES2022 floating multi-selection ActionBar FSM inspired by Linear / Notion bulk toolbars.
 * Auto-closes cleanly when `selectedCount` reaches `0` and locks duplicate actions while busy.
 */

export interface ActionBarProps {
  selectedCount: number;
  onClear?: () => void;
  onAction?: (actionId: string) => void;
}

export interface ActionBarSnapshot {
  selectedCount: number;
  open: boolean;
  busyActionId: string | null;
}

export type ActionBarEvent =
  | { type: 'SET_COUNT'; count: number }
  | { type: 'RUN_ACTION'; actionId: string }
  | { type: 'FINISH_ACTION' }
  | { type: 'CLEAR' };

export type ActionBarMachine = Machine<
  ActionBarSnapshot,
  ActionBarEvent,
  ActionBarProps
>;

interface ActionBarInternalState {
  selectedCount: number;
  busyActionId: string | null;
}

function clampCount(raw: number): number {
  if (!Number.isFinite(raw) || raw <= 0) return 0;
  return Math.floor(raw);
}

export function createActionBarMachine(initialProps: ActionBarProps): ActionBarMachine {
  return createStoreMachine<
    ActionBarInternalState,
    ActionBarEvent,
    ActionBarProps,
    ActionBarSnapshot
  >({
    initialProps,
    initialState: {
      selectedCount: clampCount(initialProps.selectedCount),
      busyActionId: null,
    },
    projectSnapshot(state) {
      return {
        selectedCount: state.selectedCount,
        open: state.selectedCount > 0,
        busyActionId: state.busyActionId,
      };
    },
    reduce(state, event, props, effects) {
      switch (event.type) {
        case 'SET_COUNT': {
          const next = clampCount(event.count);
          if (next === state.selectedCount) return state;
          return {
            selectedCount: next,
            busyActionId: next === 0 ? null : state.busyActionId,
          };
        }
        case 'RUN_ACTION': {
          if (state.selectedCount === 0 || state.busyActionId !== null || !event.actionId.trim()) {
            return state;
          }
          effects.defer(() => props.onAction?.(event.actionId));
          return { ...state, busyActionId: event.actionId };
        }
        case 'FINISH_ACTION':
          return state.busyActionId === null ? state : { ...state, busyActionId: null };
        case 'CLEAR':
          if (state.selectedCount === 0 && state.busyActionId === null) return state;
          effects.defer(() => props.onClear?.());
          return { selectedCount: 0, busyActionId: null };
      }
    },
  });
}
