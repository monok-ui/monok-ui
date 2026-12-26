import { createStoreMachine, type Machine } from '../kernel.js';

/**
 * Zero-DOM ES2022 FIFO workflow step-queue controller (`pending` / `active` / `done` /
 * `skipped` / `failed`) with memoized snapshot items for React 19 `useSyncExternalStore`.
 */

export type StepQueueStatus = 'pending' | 'active' | 'done' | 'skipped' | 'failed';

export interface StepQueueItem {
  readonly id: string;
  readonly label: string;
  readonly status: StepQueueStatus;
}

export interface StepQueueProps {
  items: ReadonlyArray<{ readonly id: string; readonly label: string }>;
}

export interface StepQueueSnapshot {
  items: readonly StepQueueItem[];
  activeId: string | null;
  completedCount: number;
  failedCount: number;
  isFinished: boolean;
}

export type StepQueueEvent =
  | { type: 'COMPLETE_ACTIVE' }
  | { type: 'SKIP_ACTIVE' }
  | { type: 'FAIL_ACTIVE' }
  | { type: 'RESET' };

export type StepQueueMachine = Machine<StepQueueSnapshot, StepQueueEvent, StepQueueProps>;

function initItems(
  raw: ReadonlyArray<{ readonly id: string; readonly label: string }>
): StepQueueItem[] {
  return raw.map((item, idx) => ({
    id: item.id,
    label: item.label,
    status: idx === 0 ? 'active' : 'pending',
  }));
}

function advanceList(items: readonly StepQueueItem[], outcome: 'done' | 'skipped' | 'failed'): StepQueueItem[] {
  const activeIdx = items.findIndex((item) => item.status === 'active');
  if (activeIdx === -1) return items.slice();
  const next = items.map((item, idx) => (idx === activeIdx ? { ...item, status: outcome } : item));
  const nextPending = next.findIndex((item) => item.status === 'pending');
  if (nextPending !== -1) {
    next[nextPending] = { ...next[nextPending]!, status: 'active' };
  }
  return next;
}

export function createStepQueueMachine(initialProps: StepQueueProps): StepQueueMachine {
  const startItems = initItems(initialProps.items);
  let cachedItems: readonly StepQueueItem[] = startItems;
  let cachedKey = startItems.map((i) => `${i.id}:${i.status}`).join('|');

  return createStoreMachine<
    { items: readonly StepQueueItem[] },
    StepQueueEvent,
    StepQueueProps,
    StepQueueSnapshot
  >({
    initialProps,
    initialState: { items: startItems },
    projectSnapshot(state) {
      const key = state.items.map((i) => `${i.id}:${i.status}`).join('|');
      if (key !== cachedKey) {
        cachedKey = key;
        cachedItems = state.items;
      }
      const active = cachedItems.find((i) => i.status === 'active') ?? null;
      const completedCount = cachedItems.filter((i) => i.status === 'done' || i.status === 'skipped').length;
      const failedCount = cachedItems.filter((i) => i.status === 'failed').length;
      return {
        items: cachedItems,
        activeId: active?.id ?? null,
        completedCount,
        failedCount,
        isFinished: active === null,
      };
    },
    reduce(state, event, props) {
      switch (event.type) {
        case 'COMPLETE_ACTIVE':
          return { items: advanceList(state.items, 'done') };
        case 'SKIP_ACTIVE':
          return { items: advanceList(state.items, 'skipped') };
        case 'FAIL_ACTIVE':
          return { items: advanceList(state.items, 'failed') };
        case 'RESET':
          return { items: initItems(props.items) };
      }
    },
  });
}
