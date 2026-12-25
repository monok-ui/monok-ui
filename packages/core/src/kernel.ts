export type Listener<TSnapshot> = (snapshot: TSnapshot) => void;
export type Unsubscribe = () => void;

export interface Machine<TSnapshot, TEvent, TProps = Record<string, unknown>> {
  getSnapshot(): TSnapshot;
  subscribe(listener: Listener<TSnapshot>): Unsubscribe;
  send(event: TEvent): void;
  syncProps(nextProps: Partial<TProps>): void;
  destroy(): void;
}

export interface StoreConfig<TState, TEvent, TProps> {
  initialState: TState;
  initialProps: TProps;
  reduce: (
    state: TState,
    event: TEvent,
    props: TProps,
    api: { schedule: (fn: () => void, ms: number) => void }
  ) => TState;
  onPropsChange?: (state: TState, prevProps: TProps, nextProps: TProps) => TState;
}

/**
 * Ultra-lightweight, zero-DOM, framework-agnostic state machine kernel.
 * Compatible with React `useSyncExternalStore`, Vue `shallowRef`,
 * Angular Signals, Svelte Runes, Solid Signals, and React Native.
 */
export function createStoreMachine<TState, TEvent, TProps>(
  config: StoreConfig<TState, TEvent, TProps>
): Machine<TState, TEvent, TProps> {
  let state = config.initialState;
  let props = { ...config.initialProps };
  const listeners = new Set<Listener<TState>>();
  const timers = new Set<ReturnType<typeof setTimeout>>();

  const notify = () => {
    for (const listener of listeners) {
      listener(state);
    }
  };

  const api = {
    schedule(fn: () => void, ms: number) {
      const id = setTimeout(() => {
        timers.delete(id);
        fn();
      }, ms);
      timers.add(id);
    },
  };

  return {
    getSnapshot() {
      return state;
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    send(event) {
      const next = config.reduce(state, event, props, api);
      if (!Object.is(next, state)) {
        state = next;
        notify();
      }
    },
    syncProps(partial) {
      const prevProps = props;
      props = { ...props, ...partial };
      if (config.onPropsChange) {
        const next = config.onPropsChange(state, prevProps, props);
        if (!Object.is(next, state)) {
          state = next;
          notify();
        }
      }
    },
    destroy() {
      for (const id of timers) clearTimeout(id);
      timers.clear();
      listeners.clear();
    },
  };
}
