import { createStoreMachine, type Machine } from '../kernel.js';

export type ToastTone = 'neutral' | 'info' | 'success' | 'warning' | 'error';

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  tone: ToastTone;
  durationMs: number;
  createdAt: number;
}

export interface ToastEnqueueInput {
  id?: string;
  title: string;
  description?: string;
  tone?: ToastTone;
  durationMs?: number;
}

/**
 * Pure Behavior Contract `@monok/toast-queue@1`.
 * Manages a bounded, pausable notification stack with named auto-dismiss timers.
 */
export interface ToastQueueProps {
  maxVisible?: number;
  defaultDurationMs?: number;
  onDismiss?: (id: string) => void;
}

interface ToastQueueInternalState {
  items: ToastItem[];
  paused: boolean;
  seq: number;
}

export interface ToastQueueSnapshot {
  items: ToastItem[];
  paused: boolean;
  count: number;
}

export type ToastQueueEvent =
  | { type: 'ENQUEUE'; toast: ToastEnqueueInput }
  | { type: 'DISMISS'; id: string }
  | { type: 'DISMISS_ALL' }
  | { type: 'PAUSE' }
  | { type: 'RESUME' };

export type ToastQueueMachine = Machine<ToastQueueSnapshot, ToastQueueEvent, ToastQueueProps>;

export function createToastQueueMachine(
  initialProps: ToastQueueProps = {}
): ToastQueueMachine {
  const project = (internal: ToastQueueInternalState): ToastQueueSnapshot => ({
    items: internal.items,
    paused: internal.paused,
    count: internal.items.length,
  });

  const machine = createStoreMachine<
    ToastQueueInternalState,
    ToastQueueEvent,
    ToastQueueProps,
    ToastQueueSnapshot
  >({
    initialProps,
    initialState: {
      items: [],
      paused: false,
      seq: 0,
    },
    projectSnapshot: project,
    reduce(state, event, props, effects) {
      const maxVisible = props.maxVisible ?? 3;
      const defaultDuration = props.defaultDurationMs ?? 3600;

      switch (event.type) {
        case 'ENQUEUE': {
          const nextSeq = state.seq + 1;
          const id = event.toast.id ?? `toast-${nextSeq}`;
          const durationMs = event.toast.durationMs ?? defaultDuration;
          const item: ToastItem = {
            id,
            title: event.toast.title,
            description: event.toast.description,
            tone: event.toast.tone ?? 'neutral',
            durationMs,
            createdAt: Date.now(),
          };

          const filtered = state.items.filter((t) => t.id !== id);
          const nextItems = [item, ...filtered];
          const evicted = nextItems.slice(maxVisible);
          const kept = nextItems.slice(0, maxVisible);

          for (const drop of evicted) {
            effects.cancelTimer(`toast:${drop.id}`);
          }
          if (!state.paused && durationMs > 0) {
            effects.schedule(
              `toast:${id}`,
              () => machine.send({ type: 'DISMISS', id }),
              durationMs
            );
          }

          return { ...state, items: kept, seq: nextSeq };
        }
        case 'DISMISS': {
          if (!state.items.some((t) => t.id === event.id)) return state;
          effects.cancelTimer(`toast:${event.id}`);
          effects.defer(() => props.onDismiss?.(event.id));
          return { ...state, items: state.items.filter((t) => t.id !== event.id) };
        }
        case 'DISMISS_ALL': {
          if (state.items.length === 0) return state;
          for (const item of state.items) {
            effects.cancelTimer(`toast:${item.id}`);
          }
          return { ...state, items: [] };
        }
        case 'PAUSE': {
          if (state.paused) return state;
          for (const item of state.items) {
            effects.cancelTimer(`toast:${item.id}`);
          }
          return { ...state, paused: true };
        }
        case 'RESUME': {
          if (!state.paused) return state;
          for (const item of state.items) {
            if (item.durationMs > 0) {
              effects.schedule(
                `toast:${item.id}`,
                () => machine.send({ type: 'DISMISS', id: item.id }),
                item.durationMs
              );
            }
          }
          return { ...state, paused: false };
        }
        default:
          return state;
      }
    },
  });

  return machine;
}
