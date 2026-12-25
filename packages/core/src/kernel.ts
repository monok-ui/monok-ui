export type Listener<TSnapshot> = (snapshot: TSnapshot) => void;
export type Unsubscribe = () => void;

export interface MachineEffectApi {
  /** Queue a callback or side effect to run AFTER state commit & subscriber notification. */
  defer(fn: () => void): void;
  /** Schedule a named timer; automatically replaces any prior timer with the same key. */
  schedule(key: string, fn: () => void, ms: number): void;
  /** Cancel a named timer if active. */
  cancelTimer(key: string): void;
  /** Increment and return the monotonic async operation sequence ID. */
  nextOpSeq(): number;
  /** Read the current operation sequence ID. */
  getOpSeq(): number;
  /** Check whether the machine has been destroyed. */
  isDestroyed(): boolean;
}

export interface Machine<TSnapshot, TEvent, TProps = Record<string, unknown>> {
  getSnapshot(): TSnapshot;
  /**
   * Pure render-time projection overlaying live controlled props onto committed state.
   * Never mutates internal store state (React 18/19 StrictMode & Concurrent Rendering safe).
   */
  deriveSnapshot(liveProps?: TProps): TSnapshot;
  subscribe(listener: Listener<TSnapshot>): Unsubscribe;
  send(event: TEvent): void;
  /** Replace the full props object so omitted/removed props clear cleanly. */
  replaceProps(nextProps: TProps): void;
  /** Merge a partial update into existing props. */
  patchProps(partial: Partial<TProps>): void;
  /** Destroy timers, invalidate in-flight async ops via opSeq bump, and clear listeners. */
  destroy(): void;
  /** Reactivate a destroyed machine (e.g. React StrictMode remount) while keeping prior opSeq invalid. */
  revive(nextProps?: TProps): void;
  isDestroyed(): boolean;
}

export interface StoreConfig<TState, TEvent, TProps, TSnapshot = TState> {
  initialState: TState;
  initialProps: TProps;
  reduce: (
    state: TState,
    event: TEvent,
    props: TProps,
    effects: MachineEffectApi
  ) => TState;
  onPropsChange?: (
    state: TState,
    prevProps: TProps,
    nextProps: TProps,
    effects: MachineEffectApi
  ) => TState;
  projectSnapshot?: (state: TState, props: TProps) => TSnapshot;
}

/**
 * Ultra-lightweight, zero-DOM, framework-agnostic state machine kernel.
 * Guarantees:
 * - Pure reducer commit ordering (compute -> commit -> notify -> run deferred effects)
 * - FIFO re-entrancy queue for nested synchronous sends
 * - Explicit `replaceProps` vs `patchProps`
 * - Named cancellable timers & monotonic opSeq for async race/unmount safety
 * - Pure render-time `deriveSnapshot` for zero-lag controlled rendering
 */
function shallowValueEqual(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i += 1) {
      if (!Object.is(a[i], b[i])) return false;
    }
    return true;
  }
  return false;
}

function shallowEqual(a: unknown, b: unknown): boolean {
  if (shallowValueEqual(a, b)) return true;
  if (typeof a !== 'object' || a === null || typeof b !== 'object' || b === null) {
    return false;
  }
  const keysA = Object.keys(a);
  const keysB = Object.keys(b);
  if (keysA.length !== keysB.length) return false;
  for (const key of keysA) {
    if (
      !Object.prototype.hasOwnProperty.call(b, key) ||
      !shallowValueEqual((a as Record<string, unknown>)[key], (b as Record<string, unknown>)[key])
    ) {
      return false;
    }
  }
  return true;
}

export function createStoreMachine<TState, TEvent, TProps, TSnapshot = TState>(
  config: StoreConfig<TState, TEvent, TProps, TSnapshot>
): Machine<TSnapshot, TEvent, TProps> {
  let state = config.initialState;
  let props: TProps = { ...config.initialProps };
  let destroyed = false;
  let opSeq = 0;
  let processing = false;

  const listeners = new Set<Listener<TSnapshot>>();
  const timers = new Map<string, ReturnType<typeof setTimeout>>();
  const eventQueue: TEvent[] = [];

  const project = (s: TState, p: TProps): TSnapshot =>
    config.projectSnapshot ? config.projectSnapshot(s, p) : (s as unknown as TSnapshot);

  let cachedSnapshot: TSnapshot = project(state, props);

  const notify = () => {
    for (const listener of Array.from(listeners)) {
      if (destroyed) break;
      listener(cachedSnapshot);
    }
  };

  const cancelTimer = (key: string) => {
    const existing = timers.get(key);
    if (existing !== undefined) {
      clearTimeout(existing);
      timers.delete(key);
    }
  };

  const makeEffects = (deferred: Array<() => void>): MachineEffectApi => ({
    defer(fn) {
      deferred.push(fn);
    },
    schedule(key, fn, ms) {
      cancelTimer(key);
      if (destroyed) return;
      const id = setTimeout(() => {
        timers.delete(key);
        if (!destroyed) fn();
      }, ms);
      timers.set(key, id);
    },
    cancelTimer,
    nextOpSeq() {
      opSeq += 1;
      return opSeq;
    },
    getOpSeq() {
      return opSeq;
    },
    isDestroyed() {
      return destroyed;
    },
  });

  const commitState = (nextState: TState, deferred: Array<() => void>) => {
    const prevSnapshot = cachedSnapshot;
    state = nextState;
    const nextSnapshot = project(state, props);
    const snapshotChanged = !shallowEqual(nextSnapshot, prevSnapshot);
    if (snapshotChanged) {
      cachedSnapshot = nextSnapshot;
      notify();
    }

    for (const fn of deferred) {
      if (destroyed) break;
      fn();
    }
  };

  const drainQueue = () => {
    if (processing) return;
    processing = true;
    try {
      while (eventQueue.length > 0 && !destroyed) {
        const ev = eventQueue.shift()!;
        const deferred: Array<() => void> = [];
        const effects = makeEffects(deferred);
        const next = config.reduce(state, ev, props, effects);
        commitState(next, deferred);
      }
    } finally {
      processing = false;
    }
  };

  const applyProps = (nextProps: TProps) => {
    if (destroyed) return;
    const prevProps = props;
    props = { ...nextProps };
    const deferred: Array<() => void> = [];
    const effects = makeEffects(deferred);
    const nextState = config.onPropsChange
      ? config.onPropsChange(state, prevProps, props, effects)
      : state;
    commitState(nextState, deferred);
  };

  const machine: Machine<TSnapshot, TEvent, TProps> = {
    getSnapshot() {
      return cachedSnapshot;
    },
    deriveSnapshot(liveProps) {
      if (liveProps === undefined) return cachedSnapshot;
      return project(state, liveProps);
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    send(event) {
      if (destroyed) return;
      eventQueue.push(event);
      drainQueue();
    },
    replaceProps(nextProps) {
      applyProps(nextProps);
    },
    patchProps(partial) {
      applyProps({ ...props, ...partial });
    },
    destroy() {
      destroyed = true;
      opSeq += 1;
      eventQueue.length = 0;
      for (const id of timers.values()) {
        clearTimeout(id);
      }
      timers.clear();
      listeners.clear();
    },
    revive(nextProps) {
      if (!destroyed) return;
      destroyed = false;
      if (nextProps !== undefined) {
        applyProps(nextProps);
      }
    },
    isDestroyed() {
      return destroyed;
    },
  };

  return machine;
}
