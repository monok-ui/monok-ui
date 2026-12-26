import { createStoreMachine, type Machine } from '../kernel.js';

/**
 * Zero-DOM ES2022 serialized ConfirmQueue preventing stacked overlapping confirmation modals.
 */

export interface ConfirmQueueItem {
  readonly id: string;
  readonly title: string;
  readonly description?: string;
  readonly confirmLabel?: string;
  readonly cancelLabel?: string;
  readonly destructive?: boolean;
}

export interface ConfirmQueueProps {
  onResolve?: (id: string, confirmed: boolean) => void;
}

export interface ConfirmQueueSnapshot {
  queue: readonly ConfirmQueueItem[];
  active: ConfirmQueueItem | null;
  pendingCount: number;
}

export type ConfirmQueueEvent =
  | { type: 'ENQUEUE'; item: ConfirmQueueItem }
  | { type: 'CONFIRM' }
  | { type: 'CANCEL' }
  | { type: 'CLEAR' };

export type ConfirmQueueMachine = Machine<
  ConfirmQueueSnapshot,
  ConfirmQueueEvent,
  ConfirmQueueProps
>;

interface ConfirmQueueInternalState {
  queue: readonly ConfirmQueueItem[];
}

export function createConfirmQueueMachine(
  initialProps: ConfirmQueueProps = {}
): ConfirmQueueMachine {
  return createStoreMachine<
    ConfirmQueueInternalState,
    ConfirmQueueEvent,
    ConfirmQueueProps,
    ConfirmQueueSnapshot
  >({
    initialProps,
    initialState: { queue: [] },
    projectSnapshot(state) {
      return {
        queue: state.queue,
        active: state.queue[0] ?? null,
        pendingCount: state.queue.length,
      };
    },
    reduce(state, event, props, effects) {
      switch (event.type) {
        case 'ENQUEUE': {
          if (!event.item.id.trim()) return state;
          if (state.queue.some((entry) => entry.id === event.item.id)) return state;
          return { queue: [...state.queue, event.item] };
        }
        case 'CONFIRM':
        case 'CANCEL': {
          const head = state.queue[0];
          if (!head) return state;
          const confirmed = event.type === 'CONFIRM';
          effects.defer(() => props.onResolve?.(head.id, confirmed));
          return { queue: state.queue.slice(1) };
        }
        case 'CLEAR':
          return state.queue.length === 0 ? state : { queue: [] };
      }
    },
  });
}
