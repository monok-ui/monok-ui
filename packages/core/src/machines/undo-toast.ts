import { createStoreMachine, type Machine } from '../kernel.js';

/**
 * Zero-DOM ES2022 UndoToast state machine (Gmail / Linear undoable destructive action pattern).
 * Defers irreversible commits until `gracePeriodMs` elapses, letting users cancel via `UNDO`.
 */

export interface PendingUndoAction {
  readonly id: string;
  readonly label: string;
  readonly expiresAtMs: number;
}

export interface UndoToastProps {
  gracePeriodMs?: number;
  now?: () => number;
  onCommit?: (actionId: string) => void;
  onUndo?: (actionId: string) => void;
}

export interface UndoToastSnapshot {
  pending: readonly PendingUndoAction[];
  active: PendingUndoAction | null;
}

export type UndoToastEvent =
  | { type: 'ENQUEUE'; id: string; label: string; gracePeriodMs?: number }
  | { type: 'UNDO'; id: string }
  | { type: 'COMMIT_NOW'; id: string }
  | { type: 'TICK' };

export type UndoToastMachine = Machine<UndoToastSnapshot, UndoToastEvent, UndoToastProps>;

interface UndoToastInternalState {
  pending: readonly PendingUndoAction[];
}

export function createUndoToastMachine(initialProps: UndoToastProps = {}): UndoToastMachine {
  const nowOf = (p: UndoToastProps) => (p.now ? p.now() : Date.now());

  return createStoreMachine<
    UndoToastInternalState,
    UndoToastEvent,
    UndoToastProps,
    UndoToastSnapshot
  >({
    initialProps,
    initialState: { pending: [] },
    projectSnapshot(state) {
      return {
        pending: state.pending,
        active: state.pending[state.pending.length - 1] ?? null,
      };
    },
    reduce(state, event, props, effects) {
      const now = nowOf(props);
      const defaultGrace =
        props.gracePeriodMs !== undefined && Number.isFinite(props.gracePeriodMs) && props.gracePeriodMs >= 0
          ? props.gracePeriodMs
          : 5000;

      switch (event.type) {
        case 'ENQUEUE': {
          if (!event.id.trim()) return state;
          const grace =
            event.gracePeriodMs !== undefined && Number.isFinite(event.gracePeriodMs) && event.gracePeriodMs >= 0
              ? event.gracePeriodMs
              : defaultGrace;
          const filtered = state.pending.filter((entry) => entry.id !== event.id);
          const nextItem: PendingUndoAction = {
            id: event.id,
            label: event.label,
            expiresAtMs: now + grace,
          };
          return { pending: [...filtered, nextItem] };
        }
        case 'UNDO': {
          const exists = state.pending.some((entry) => entry.id === event.id);
          if (!exists) return state;
          effects.defer(() => props.onUndo?.(event.id));
          return { pending: state.pending.filter((entry) => entry.id !== event.id) };
        }
        case 'COMMIT_NOW': {
          const exists = state.pending.some((entry) => entry.id === event.id);
          if (!exists) return state;
          effects.defer(() => props.onCommit?.(event.id));
          return { pending: state.pending.filter((entry) => entry.id !== event.id) };
        }
        case 'TICK': {
          const expired = state.pending.filter((entry) => now >= entry.expiresAtMs);
          if (expired.length === 0) return state;
          for (const item of expired) {
            effects.defer(() => props.onCommit?.(item.id));
          }
          return { pending: state.pending.filter((entry) => now < entry.expiresAtMs) };
        }
      }
    },
  });
}
