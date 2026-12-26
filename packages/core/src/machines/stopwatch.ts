import { createStoreMachine, type Machine } from '../kernel.js';

export interface StopwatchLap {
  readonly index: number;
  readonly totalMs: number;
  readonly deltaMs: number;
}

export interface StopwatchProps {
  /** Injectable monotonic clock for deterministic testing (default `() => Date.now()`). */
  now?: () => number;
  onLap?: (lap: StopwatchLap) => void;
}

export interface StopwatchSnapshot {
  running: boolean;
  elapsedMs: number;
  laps: readonly StopwatchLap[];
  formatted: string;
}

export type StopwatchEvent =
  | { type: 'START' }
  | { type: 'PAUSE' }
  | { type: 'TOGGLE' }
  | { type: 'TICK' }
  | { type: 'LAP' }
  | { type: 'RESET' };

export type StopwatchMachine = Machine<StopwatchSnapshot, StopwatchEvent, StopwatchProps>;

interface StopwatchInternalState {
  running: boolean;
  startedAt: number | null;
  accumulatedMs: number;
  lastTickMs: number;
  laps: readonly StopwatchLap[];
}

export function formatStopwatchMs(ms: number): string {
  const safe = Number.isFinite(ms) ? Math.max(0, Math.floor(ms)) : 0;
  const minutes = Math.floor(safe / 60000);
  const seconds = Math.floor((safe % 60000) / 1000);
  const centis = Math.floor((safe % 1000) / 10);
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}.${String(centis).padStart(2, '0')}`;
}

export function createStopwatchMachine(initialProps: StopwatchProps = {}): StopwatchMachine {
  const nowOf = (props: StopwatchProps) => (props.now ? props.now() : Date.now());

  return createStoreMachine<
    StopwatchInternalState,
    StopwatchEvent,
    StopwatchProps,
    StopwatchSnapshot
  >({
    initialProps,
    initialState: {
      running: false,
      startedAt: null,
      accumulatedMs: 0,
      lastTickMs: 0,
      laps: [],
    },
    projectSnapshot(state) {
      const elapsedMs = state.running && state.startedAt !== null
        ? Math.max(state.accumulatedMs, state.lastTickMs)
        : state.accumulatedMs;
      return {
        running: state.running,
        elapsedMs,
        laps: state.laps,
        formatted: formatStopwatchMs(elapsedMs),
      };
    },
    reduce(state, event, props, effects) {
      const now = nowOf(props);
      const currentElapsed = () =>
        state.running && state.startedAt !== null
          ? Math.max(state.accumulatedMs, state.accumulatedMs + Math.max(0, now - state.startedAt))
          : state.accumulatedMs;

      switch (event.type) {
        case 'START':
          if (state.running) return state;
          return {
            ...state,
            running: true,
            startedAt: now,
            lastTickMs: state.accumulatedMs,
          };
        case 'PAUSE': {
          if (!state.running) return state;
          const total = currentElapsed();
          return {
            ...state,
            running: false,
            startedAt: null,
            accumulatedMs: total,
            lastTickMs: total,
          };
        }
        case 'TOGGLE': {
          if (!state.running) {
            return { ...state, running: true, startedAt: now, lastTickMs: state.accumulatedMs };
          }
          const total = currentElapsed();
          return { ...state, running: false, startedAt: null, accumulatedMs: total, lastTickMs: total };
        }
        case 'TICK': {
          if (!state.running) return state;
          const total = currentElapsed();
          return total === state.lastTickMs ? state : { ...state, lastTickMs: total };
        }
        case 'LAP': {
          const total = currentElapsed();
          if (total === 0 && !state.running) return state;
          const prevTotal = state.laps[state.laps.length - 1]?.totalMs ?? 0;
          const lap: StopwatchLap = {
            index: state.laps.length + 1,
            totalMs: total,
            deltaMs: Math.max(0, total - prevTotal),
          };
          effects.defer(() => props.onLap?.(lap));
          return {
            ...state,
            lastTickMs: total,
            laps: [...state.laps, lap],
          };
        }
        case 'RESET':
          return {
            running: false,
            startedAt: null,
            accumulatedMs: 0,
            lastTickMs: 0,
            laps: [],
          };
      }
    },
  });
}
