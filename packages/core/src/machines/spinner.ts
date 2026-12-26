import { createStoreMachine, type Machine } from '../kernel.js';

/**
 * Zero-DOM delayed Spinner state machine (`@monok/spinner@1`).
 * Suppresses brief flashes on fast responses via a named cancellable `delayMs` timer
 * and exposes polite status announcement metadata and reduced-motion state.
 */
export type SpinnerPhase = 'idle' | 'waiting' | 'visible';

export interface SpinnerProps {
  loading?: boolean;
  delayMs?: number;
  label?: string;
  reducedMotion?: boolean;
}

export interface SpinnerState {
  phase: SpinnerPhase;
}

export type SpinnerEvent =
  | { type: 'SYNC_LOADING' }
  | { type: 'SHOW_TIMER_FIRED'; opSeq: number }
  | { type: 'RESET' };

export interface SpinnerSnapshot {
  loading: boolean;
  phase: SpinnerPhase;
  visible: boolean;
  label: string;
  reducedMotion: boolean;
  role: 'status' | undefined;
  ariaLive: 'polite' | undefined;
}

export type SpinnerMachine = Machine<SpinnerSnapshot, SpinnerEvent, SpinnerProps>;

function syncSpinnerTimer(
  state: SpinnerState,
  props: SpinnerProps,
  effects: {
    schedule(key: string, fn: () => void, ms: number): void;
    cancelTimer(key: string): void;
    nextOpSeq(): number;
    getOpSeq(): number;
    isDestroyed(): boolean;
  },
  dispatch: (event: SpinnerEvent) => void,
): SpinnerState {
  const isLoading = Boolean(props.loading);
  if (!isLoading) {
    effects.cancelTimer('spinner-delay');
    effects.nextOpSeq();
    return { phase: 'idle' };
  }
  const delay =
    typeof props.delayMs === 'number' && Number.isFinite(props.delayMs) && props.delayMs > 0
      ? Math.floor(props.delayMs)
      : 0;
  if (delay === 0) {
    effects.cancelTimer('spinner-delay');
    return { phase: 'visible' };
  }
  if (state.phase === 'visible' || state.phase === 'waiting') {
    return state;
  }
  const seq = effects.nextOpSeq();
  effects.schedule(
    'spinner-delay',
    () => {
      if (!effects.isDestroyed() && effects.getOpSeq() === seq) {
        dispatch({ type: 'SHOW_TIMER_FIRED', opSeq: seq });
      }
    },
    delay,
  );
  return { phase: 'waiting' };
}

export function createSpinnerMachine(initialProps: SpinnerProps = {}): SpinnerMachine {
  let machineRef: SpinnerMachine | null = null;
  const dispatch = (event: SpinnerEvent) => machineRef?.send(event);

  const machine = createStoreMachine<SpinnerState, SpinnerEvent, SpinnerProps, SpinnerSnapshot>({
    initialState: { phase: 'idle' },
    initialProps,
    reduce(state, event, props, effects) {
      if (event.type === 'SYNC_LOADING') {
        return syncSpinnerTimer(state, props, effects, dispatch);
      }
      if (event.type === 'SHOW_TIMER_FIRED') {
        if (!props.loading || event.opSeq !== effects.getOpSeq()) return state;
        return { phase: 'visible' };
      }
      if (event.type === 'RESET') {
        effects.cancelTimer('spinner-delay');
        effects.nextOpSeq();
        return { phase: 'idle' };
      }
      return state;
    },
    onPropsChange(state, prevProps, nextProps, effects) {
      if (prevProps.loading === nextProps.loading && prevProps.delayMs === nextProps.delayMs) {
        return state;
      }
      return syncSpinnerTimer(state, nextProps, effects, dispatch);
    },
    projectSnapshot(state, props) {
      const loading = Boolean(props.loading);
      const visible = loading && state.phase === 'visible';
      const label =
        typeof props.label === 'string' && props.label.trim().length > 0
          ? props.label.trim()
          : 'Loading';
      return {
        loading,
        phase: loading ? state.phase : 'idle',
        visible,
        label,
        reducedMotion: Boolean(props.reducedMotion),
        role: visible ? 'status' : undefined,
        ariaLive: visible ? 'polite' : undefined,
      };
    },
  });

  machineRef = machine;
  if (initialProps.loading) {
    machine.send({ type: 'SYNC_LOADING' });
  }
  return machine;
}
