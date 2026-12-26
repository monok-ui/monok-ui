/**
 * Pure zero-DOM ES2022 FIFO workflow step-queue model for uni-app and WeChat
 * Mini-Program runtimes with memoized frozen `items` snapshots.
 */

export type MpStepQueueStatus = 'pending' | 'active' | 'done' | 'skipped' | 'failed';

export interface MpStepQueueItemInput {
  readonly id: string;
  readonly label: string;
}

export interface MpStepQueueItem {
  readonly id: string;
  readonly label: string;
  readonly status: MpStepQueueStatus;
}

export interface MpStepQueueSnapshot {
  readonly items: readonly MpStepQueueItem[];
  readonly activeId: string | null;
  readonly completedCount: number;
  readonly failedCount: number;
  readonly isFinished: boolean;
}

export interface MpStepQueueOptions {
  items: ReadonlyArray<MpStepQueueItemInput>;
  onChange?: (snapshot: MpStepQueueSnapshot) => void;
}

export interface MpStepQueueModel {
  getSnapshot(): MpStepQueueSnapshot;
  completeActive(): boolean;
  skipActive(): boolean;
  failActive(): boolean;
  reset(): void;
  subscribe(listener: (snapshot: MpStepQueueSnapshot) => void): () => void;
}

function initItems(raw: ReadonlyArray<MpStepQueueItemInput>): readonly MpStepQueueItem[] {
  return Object.freeze(
    raw.map((item, idx) =>
      Object.freeze({
        id: item.id,
        label: item.label,
        status: (idx === 0 ? 'active' : 'pending') as MpStepQueueStatus,
      })
    )
  );
}

function buildKey(items: readonly MpStepQueueItem[]): string {
  return items.map((item) => `${item.id}:${item.status}`).join('|');
}

function advanceList(
  items: readonly MpStepQueueItem[],
  outcome: 'done' | 'skipped' | 'failed'
): readonly MpStepQueueItem[] | null {
  const activeIdx = items.findIndex((item) => item.status === 'active');
  if (activeIdx === -1) return null;

  const next = items.map((item, idx) =>
    idx === activeIdx ? { id: item.id, label: item.label, status: outcome } : { ...item }
  );
  const nextPendingIdx = next.findIndex((item) => item.status === 'pending');
  if (nextPendingIdx !== -1) {
    const target = next[nextPendingIdx]!;
    next[nextPendingIdx] = { id: target.id, label: target.label, status: 'active' };
  }
  return Object.freeze(next.map((item) => Object.freeze(item)));
}

export function createMpStepQueueModel(options: MpStepQueueOptions): MpStepQueueModel {
  const sourceItems = options.items.map((item) => ({ id: item.id, label: item.label }));
  let currentItems: readonly MpStepQueueItem[] = initItems(sourceItems);
  let cachedKey = buildKey(currentItems);
  let cachedItems: readonly MpStepQueueItem[] = currentItems;
  const listeners = new Set<(snapshot: MpStepQueueSnapshot) => void>();

  const projectSnapshot = (): MpStepQueueSnapshot => {
    const nextKey = buildKey(currentItems);
    if (nextKey !== cachedKey) {
      cachedKey = nextKey;
      cachedItems = currentItems;
    }
    const active = cachedItems.find((item) => item.status === 'active') ?? null;
    const completedCount = cachedItems.filter(
      (item) => item.status === 'done' || item.status === 'skipped'
    ).length;
    const failedCount = cachedItems.filter((item) => item.status === 'failed').length;
    return {
      items: cachedItems,
      activeId: active?.id ?? null,
      completedCount,
      failedCount,
      isFinished: active === null,
    };
  };

  const notify = () => {
    const snap = projectSnapshot();
    options.onChange?.(snap);
    for (const listener of listeners) {
      listener(snap);
    }
  };

  const advance = (outcome: 'done' | 'skipped' | 'failed'): boolean => {
    const next = advanceList(currentItems, outcome);
    if (!next) return false;
    currentItems = next;
    notify();
    return true;
  };

  return {
    getSnapshot: projectSnapshot,
    completeActive: () => advance('done'),
    skipActive: () => advance('skipped'),
    failActive: () => advance('failed'),
    reset() {
      currentItems = initItems(sourceItems);
      notify();
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}
