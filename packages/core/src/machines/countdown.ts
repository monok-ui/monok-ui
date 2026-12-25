import { createStoreMachine, type Machine } from '../kernel.js';

export interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  milliseconds: number;
  formatted: string;
}

export interface CountdownProps {
  /** Total remaining duration in milliseconds. */
  durationMs: number;
  /** Auto-start ticking on mount (default `true`). */
  autoStart?: boolean;
  /** Tick interval in milliseconds (default `1000`; use `50` for sub-second precision). */
  intervalMs?: number;
  /** Include days segment or fold into hours (default `false`). */
  showDays?: boolean;
  /** Include centiseconds suffix `.CC` (default `false`). */
  showMilliseconds?: boolean;
  onFinish?: () => void;
}

interface CountdownInternalState {
  remainingMs: number;
  running: boolean;
  completed: boolean;
  timerId: ReturnType<typeof setInterval> | null;
}

export interface CountdownSnapshot extends CountdownParts {
  remainingMs: number;
  durationMs: number;
  running: boolean;
  completed: boolean;
  progress: number;
}

export type CountdownEvent =
  | { type: 'START' }
  | { type: 'PAUSE' }
  | { type: 'RESET'; durationMs?: number }
  | { type: 'TICK'; elapsedMs: number };

export type CountdownMachine = Machine<CountdownSnapshot, CountdownEvent, CountdownProps>;

function safeNonNegInt(n: number): number {
  return Number.isFinite(n) ? Math.max(0, Math.floor(n)) : 0;
}

function pad2(n: number): string {
  return String(safeNonNegInt(n)).padStart(2, '0');
}

export function formatCountdownMs(
  remainingMs: number,
  options?: { showDays?: boolean; showMilliseconds?: boolean }
): CountdownParts {
  const clamped = safeNonNegInt(remainingMs);
  const days = options?.showDays ? Math.floor(clamped / 86_400_000) : 0;
  const remAfterDays = options?.showDays ? clamped % 86_400_000 : clamped;
  const hours = Math.floor(remAfterDays / 3_600_000);
  const minutes = Math.floor((remAfterDays % 3_600_000) / 60_000);
  const seconds = Math.floor((remAfterDays % 60_000) / 1_000);
  const milliseconds = clamped % 1_000;

  let formatted = `${pad2(hours)}:${pad2(minutes)}:${pad2(seconds)}`;
  if (options?.showDays && days > 0) {
    formatted = `${days}d ${formatted}`;
  }
  if (options?.showMilliseconds) {
    formatted += `.${pad2(Math.floor(milliseconds / 10))}`;
  }

  return { days, hours, minutes, seconds, milliseconds, formatted };
}

/**
 * Pure zero-DOM Behavior Contract `@monok/countdown@1` (Vant 4 / NutUI 4 inspired).
 */
export function createCountdownMachine(initialProps: CountdownProps): CountdownMachine {
  const startDuration = safeNonNegInt(initialProps.durationMs);
  const initialRunning = (initialProps.autoStart ?? true) && startDuration > 0;

  const project = (internal: CountdownInternalState, props: CountdownProps): CountdownSnapshot => {
    const durationMs = safeNonNegInt(props.durationMs);
    const parts = formatCountdownMs(internal.remainingMs, {
      showDays: props.showDays,
      showMilliseconds: props.showMilliseconds,
    });
    const progress =
      durationMs > 0 ? Math.min(1, Math.max(0, 1 - internal.remainingMs / durationMs)) : 1;

    return {
      ...parts,
      remainingMs: internal.remainingMs,
      durationMs,
      running: internal.running,
      completed: internal.completed,
      progress,
    };
  };

  return createStoreMachine<
    CountdownInternalState,
    CountdownEvent,
    CountdownProps,
    CountdownSnapshot
  >({
    initialProps,
    initialState: {
      remainingMs: startDuration,
      running: initialRunning,
      completed: startDuration === 0,
      timerId: null,
    },
    projectSnapshot: project,
    reduce(state, event, props, effects) {
      switch (event.type) {
        case 'START': {
          if (state.running || state.remainingMs <= 0) return state;
          return { ...state, running: true, completed: false };
        }
        case 'PAUSE': {
          if (!state.running) return state;
          return { ...state, running: false };
        }
        case 'RESET': {
          const nextDuration = safeNonNegInt(event.durationMs ?? props.durationMs);
          return {
            remainingMs: nextDuration,
            running: (props.autoStart ?? false) && nextDuration > 0,
            completed: nextDuration === 0,
            timerId: state.timerId,
          };
        }
        case 'TICK': {
          if (!state.running || state.completed) return state;
          const elapsed = safeNonNegInt(event.elapsedMs);
          const nextRemaining = Math.max(0, state.remainingMs - elapsed);
          if (nextRemaining === 0) {
            effects.defer(() => props.onFinish?.());
            return { ...state, remainingMs: 0, running: false, completed: true };
          }
          return { ...state, remainingMs: nextRemaining };
        }
        default:
          return state;
      }
    },
  });
}
