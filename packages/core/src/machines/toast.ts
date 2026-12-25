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
 * Pure Sonner-grade velocity-aware swipe dismiss evaluator.
 * Allows either long drag OR a short brisk flick (`velocityPxPerMs > 0.11`).
 */
export function shouldDismissSwipe(
  distancePx: number,
  velocityPxPerMs = 0,
  thresholdPx = 48,
  velocityThresholdPxPerMs = 0.11
): boolean {
  return Math.abs(distancePx) >= thresholdPx || Math.abs(velocityPxPerMs) > velocityThresholdPxPerMs;
}

/**
 * Pure Behavior Contract `@monok/toast-queue@1` (Sonner-grade stack).
 * Tracks hover/focus pause separately from document-visibility pause so resuming
 * one never prematurely unpauses the other.
 */
export interface ToastQueueProps {
  maxVisible?: number;
  defaultDurationMs?: number;
  onDismiss?: (id: string) => void;
}

interface ToastQueueInternalState {
  items: ToastItem[];
  pausedByUser: boolean;
  pausedByVisibility: boolean;
  expanded: boolean;
  seq: number;
}

export interface ToastQueueSnapshot {
  items: ToastItem[];
  paused: boolean;
  expanded: boolean;
  count: number;
}

export type ToastQueueEvent =
  | { type: 'ENQUEUE'; toast: ToastEnqueueInput }
  | { type: 'DISMISS'; id: string }
  | { type: 'DISMISS_ALL' }
  | { type: 'PAUSE' }
  | { type: 'RESUME' }
  | { type: 'SET_VISIBILITY_PAUSED'; value: boolean }
  | { type: 'SET_EXPANDED'; value: boolean };

export type ToastQueueMachine = Machine<ToastQueueSnapshot, ToastQueueEvent, ToastQueueProps>;

export function createToastQueueMachine(
  initialProps: ToastQueueProps = {}
): ToastQueueMachine {
  const project = (internal: ToastQueueInternalState): ToastQueueSnapshot => ({
    items: internal.items,
    paused: internal.pausedByUser || internal.pausedByVisibility,
    expanded: internal.expanded,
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
      pausedByUser: false,
      pausedByVisibility: false,
      expanded: false,
      seq: 0,
    },
    projectSnapshot: project,
    reduce(state, event, props, effects) {
      const maxVisible = props.maxVisible ?? 3;
      const defaultDuration = props.defaultDurationMs ?? 3600;
      const wasPaused = state.pausedByUser || state.pausedByVisibility;

      const cancelAllTimers = (items: ToastItem[]) => {
        for (const item of items) effects.cancelTimer(`toast:${item.id}`);
      };
      const scheduleAllTimers = (items: ToastItem[]) => {
        for (const item of items) {
          if (item.durationMs > 0) {
            effects.schedule(
              `toast:${item.id}`,
              () => machine.send({ type: 'DISMISS', id: item.id }),
              item.durationMs
            );
          }
        }
      };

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

          for (const drop of evicted) effects.cancelTimer(`toast:${drop.id}`);
          if (!wasPaused && durationMs > 0) {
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
          cancelAllTimers(state.items);
          return { ...state, items: [], expanded: false };
        }
        case 'PAUSE': {
          if (state.pausedByUser) return state;
          cancelAllTimers(state.items);
          return { ...state, pausedByUser: true, expanded: true };
        }
        case 'RESUME': {
          if (!state.pausedByUser) return state;
          const nextState = { ...state, pausedByUser: false, expanded: false };
          if (!nextState.pausedByVisibility) scheduleAllTimers(state.items);
          return nextState;
        }
        case 'SET_VISIBILITY_PAUSED': {
          if (state.pausedByVisibility === event.value) return state;
          const nextState = { ...state, pausedByVisibility: event.value };
          const isNowPaused = nextState.pausedByUser || nextState.pausedByVisibility;
          if (isNowPaused && !wasPaused) cancelAllTimers(state.items);
          else if (!isNowPaused && wasPaused) scheduleAllTimers(state.items);
          return nextState;
        }
        case 'SET_EXPANDED':
          return state.expanded === event.value ? state : { ...state, expanded: event.value };
        default:
          return state;
      }
    },
  });

  return machine;
}
