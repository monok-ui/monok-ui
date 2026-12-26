import { createStoreMachine, type Machine } from '../kernel.js';

/**
 * Zero-DOM ES2022 unified Timer FSM inspired by `@zag-js/timer`.
 * Supports both `countdown: true` and count-up stopwatch modes with injectable `now()`,
 * structured `HH:MM:SS` parts, start/pause/resume/reset/restart, and finite clamping.
 */

export interface TimerParts {
  readonly hours: string;
  readonly minutes: string;
  readonly seconds: string;
  readonly formatted: string;
}

export interface UnifiedTimerProps {
  countdown?: boolean;
  startMs?: number;
  targetMs?: number;
  now?: () => number;
  onComplete?: () => void;
}

export type UnifiedTimerStatus = 'idle' | 'running' | 'paused' | 'completed';

export interface UnifiedTimerSnapshot {
  status: UnifiedTimerStatus;
  countdown: boolean;
  currentMs: number;
  parts: TimerParts;
}

export type UnifiedTimerEvent =
  | { type: 'START' }
  | { type: 'PAUSE' }
  | { type: 'RESUME' }
  | { type: 'TICK' }
  | { type: 'RESET' }
  | { type: 'RESTART' };

export type UnifiedTimerMachine = Machine<
  UnifiedTimerSnapshot,
  UnifiedTimerEvent,
  UnifiedTimerProps
>;

interface UnifiedTimerInternalState {
  status: UnifiedTimerStatus;
  elapsedOrCurrentMs: number;
  startedAtMs: number | null;
}

function safeMs(raw: number | undefined, fallback: number): number {
  if (raw === undefined || !Number.isFinite(raw)) return fallback;
  return Math.max(0, Math.floor(raw));
}

function pad2(n: number): string {
  return String(Math.max(0, Math.floor(n))).padStart(2, '0');
}

export function formatUnifiedTimerParts(ms: number): TimerParts {
  const safe = safeMs(ms, 0);
  const totalSec = Math.floor(safe / 1000);
  const hours = Math.floor(totalSec / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  const h = pad2(hours);
  const m = pad2(minutes);
  const s = pad2(seconds);
  return { hours: h, minutes: m, seconds: s, formatted: `${h}:${m}:${s}` };
}

export function createUnifiedTimerMachine(
  initialProps: UnifiedTimerProps = {}
): UnifiedTimerMachine {
  const initialStart = safeMs(initialProps.startMs, 0);

  return createStoreMachine<
    UnifiedTimerInternalState,
    UnifiedTimerEvent,
    UnifiedTimerProps,
    UnifiedTimerSnapshot
  >({
    initialProps,
    initialState: {
      status: 'idle',
      elapsedOrCurrentMs: initialStart,
      startedAtMs: null,
    },
    projectSnapshot(state, props) {
      return {
        status: state.status,
        countdown: Boolean(props.countdown),
        currentMs: state.elapsedOrCurrentMs,
        parts: formatUnifiedTimerParts(state.elapsedOrCurrentMs),
      };
    },
    reduce(state, event, props, effects) {
      const clock = props.now ?? (() => Date.now());
      const isCountdown = Boolean(props.countdown);
      const startMs = safeMs(props.startMs, 0);
      const targetMs = props.targetMs !== undefined ? safeMs(props.targetMs, 0) : null;

      switch (event.type) {
        case 'START':
        case 'RESTART':
          return {
            status: 'running',
            elapsedOrCurrentMs: startMs,
            startedAtMs: clock(),
          };
        case 'PAUSE': {
          if (state.status !== 'running' || state.startedAtMs === null) return state;
          const delta = Math.max(0, clock() - state.startedAtMs);
          const nextMs = isCountdown
            ? Math.max(targetMs ?? 0, state.elapsedOrCurrentMs - delta)
            : state.elapsedOrCurrentMs + delta;
          return { status: 'paused', elapsedOrCurrentMs: nextMs, startedAtMs: null };
        }
        case 'RESUME':
          if (state.status !== 'paused') return state;
          return { ...state, status: 'running', startedAtMs: clock() };
        case 'TICK': {
          if (state.status !== 'running' || state.startedAtMs === null) return state;
          const nowMs = clock();
          const delta = Math.max(0, nowMs - state.startedAtMs);
          if (isCountdown) {
            const floor = targetMs ?? 0;
            const nextMs = Math.max(floor, state.elapsedOrCurrentMs - delta);
            if (nextMs <= floor) {
              effects.defer(() => props.onComplete?.());
              return { status: 'completed', elapsedOrCurrentMs: floor, startedAtMs: null };
            }
            return { ...state, elapsedOrCurrentMs: nextMs, startedAtMs: nowMs };
          }
          const nextMs = state.elapsedOrCurrentMs + delta;
          if (targetMs !== null && targetMs > startMs && nextMs >= targetMs) {
            effects.defer(() => props.onComplete?.());
            return { status: 'completed', elapsedOrCurrentMs: targetMs, startedAtMs: null };
          }
          return { ...state, elapsedOrCurrentMs: nextMs, startedAtMs: nowMs };
        }
        case 'RESET':
          return { status: 'idle', elapsedOrCurrentMs: startMs, startedAtMs: null };
      }
    },
  });
}
