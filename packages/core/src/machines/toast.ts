import { createStoreMachine, type Machine } from '../kernel.js';

export type ToastTone = 'neutral' | 'info' | 'success' | 'warning' | 'error';

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  tone: ToastTone;
  durationMs: number;
  createdAt: number;
  /** Accumulated repeat count when `dedupe` is enabled on the queue. */
  count: number;
}

export interface ToastEnqueueInput {
  id?: string;
  title: string;
  description?: string;
  tone?: ToastTone;
  durationMs?: number;
}

export interface ToastUpdateInput {
  id: string;
  title?: string;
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
  /** When true, matching `tone + title` entries increment `count` in place instead of stacking duplicates. */
  dedupe?: boolean;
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
  | { type: 'UPDATE'; toast: ToastUpdateInput }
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
          const tone: ToastTone = event.toast.tone ?? 'neutral';
          const durationMs = event.toast.durationMs ?? defaultDuration;
          if (props.dedupe && !event.toast.id) {
            const matchIdx = state.items.findIndex(
              (t) => t.tone === tone && t.title === event.toast.title
            );
            if (matchIdx !== -1) {
              const existing = state.items[matchIdx]!;
              const nextItems = state.items.slice();
              nextItems[matchIdx] = {
                ...existing,
                description: event.toast.description ?? existing.description,
                durationMs,
                count: existing.count + 1,
              };
              effects.cancelTimer(`toast:${existing.id}`);
              if (!wasPaused && durationMs > 0) {
                effects.schedule(
                  `toast:${existing.id}`,
                  () => machine.send({ type: 'DISMISS', id: existing.id }),
                  durationMs
                );
              }
              return { ...state, items: nextItems };
            }
          }

          const nextSeq = state.seq + 1;
          const id = event.toast.id ?? `toast-${nextSeq}`;
          const item: ToastItem = {
            id,
            title: event.toast.title,
            description: event.toast.description,
            tone,
            durationMs,
            createdAt: Date.now(),
            count: 1,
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
        case 'UPDATE': {
          const idx = state.items.findIndex((t) => t.id === event.toast.id);
          if (idx === -1) return state;
          const existing = state.items[idx]!;
          const durationMs = event.toast.durationMs ?? existing.durationMs;
          const updated: ToastItem = {
            ...existing,
            title: event.toast.title ?? existing.title,
            description:
              event.toast.description !== undefined
                ? event.toast.description
                : existing.description,
            tone: event.toast.tone ?? existing.tone,
            durationMs,
          };
          const nextItems = state.items.slice();
          nextItems[idx] = updated;
          effects.cancelTimer(`toast:${updated.id}`);
          if (!wasPaused && durationMs > 0) {
            effects.schedule(
              `toast:${updated.id}`,
              () => machine.send({ type: 'DISMISS', id: updated.id }),
              durationMs
            );
          }
          return { ...state, items: nextItems };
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

export interface PromiseToastMessages<T> {
  id?: string;
  loading: string;
  success: string | ((value: T) => string);
  error: string | ((reason: unknown) => string);
  durationMs?: number;
}

let promiseToastSeq = 0;

/**
 * Sonner-style async toast helper: enqueues a persistent loading toast
 * (`durationMs: 0`) and updates the same toast in place on settle.
 */
export async function enqueuePromiseToast<T>(
  machine: ToastQueueMachine,
  promise: Promise<T>,
  messages: PromiseToastMessages<T>
): Promise<T> {
  promiseToastSeq += 1;
  const id = messages.id ?? `toast-promise-${promiseToastSeq}`;
  const settleDuration = messages.durationMs ?? 3600;

  machine.send({
    type: 'ENQUEUE',
    toast: { id, title: messages.loading, tone: 'info', durationMs: 0 },
  });

  try {
    const result = await promise;
    const title =
      typeof messages.success === 'function' ? messages.success(result) : messages.success;
    machine.send({
      type: 'UPDATE',
      toast: { id, title, tone: 'success', durationMs: settleDuration },
    });
    return result;
  } catch (err) {
    const title = typeof messages.error === 'function' ? messages.error(err) : messages.error;
    machine.send({
      type: 'UPDATE',
      toast: { id, title, tone: 'error', durationMs: settleDuration },
    });
    throw err;
  }
}
