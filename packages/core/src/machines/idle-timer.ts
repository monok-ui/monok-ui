import { createStoreMachine, type Machine } from '../kernel.js';

export type IdlePhase = 'active' | 'warning' | 'idle';

export interface IdleTimerProps {
  timeoutMs?: number;
  warningBeforeMs?: number;
  now?: () => number;
  onWarning?: () => void;
  onIdle?: () => void;
  onActive?: () => void;
}

export interface IdleTimerSnapshot {
  phase: IdlePhase;
  paused: boolean;
  remainingMs: number;
  lastActivityAt: number;
}

export type IdleTimerEvent =
  | { type: 'ACTIVITY' }
  | { type: 'TICK' }
  | { type: 'PAUSE' }
  | { type: 'RESUME' }
  | { type: 'RESET' };

export type IdleTimerMachine = Machine<IdleTimerSnapshot, IdleTimerEvent, IdleTimerProps>;

interface IdleTimerInternalState {
  phase: IdlePhase;
  paused: boolean;
  lastActivityAt: number;
  elapsedBeforePauseMs: number;
}

function safeDuration(raw: number | undefined, fallback: number): number {
  return raw !== undefined && Number.isFinite(raw) && raw >= 0 ? raw : fallback;
}

export function createIdleTimerMachine(initialProps: IdleTimerProps = {}): IdleTimerMachine {
  const nowOf = (p: IdleTimerProps) => (p.now ? p.now() : Date.now());
  const startNow = nowOf(initialProps);

  return createStoreMachine<
    IdleTimerInternalState,
    IdleTimerEvent,
    IdleTimerProps,
    IdleTimerSnapshot
  >({
    initialProps,
    initialState: {
      phase: 'active',
      paused: false,
      lastActivityAt: startNow,
      elapsedBeforePauseMs: 0,
    },
    projectSnapshot(state, props) {
      const timeout = safeDuration(props.timeoutMs, 300_000);
      const elapsed = state.paused
        ? state.elapsedBeforePauseMs
        : Math.max(state.elapsedBeforePauseMs, nowOf(props) - state.lastActivityAt);
      return {
        phase: state.phase,
        paused: state.paused,
        remainingMs: Math.max(0, timeout - elapsed),
        lastActivityAt: state.lastActivityAt,
      };
    },
    reduce(state, event, props, effects) {
      const now = nowOf(props);
      const timeout = safeDuration(props.timeoutMs, 300_000);
      const warnBefore = Math.min(timeout, safeDuration(props.warningBeforeMs, 30_000));

      switch (event.type) {
        case 'ACTIVITY':
        case 'RESET': {
          if (state.phase !== 'active') {
            effects.defer(() => props.onActive?.());
          }
          return {
            phase: 'active',
            paused: false,
            lastActivityAt: now,
            elapsedBeforePauseMs: 0,
          };
        }
        case 'PAUSE': {
          if (state.paused) return state;
          const elapsed = Math.max(state.elapsedBeforePauseMs, now - state.lastActivityAt);
          return { ...state, paused: true, elapsedBeforePauseMs: elapsed };
        }
        case 'RESUME': {
          if (!state.paused) return state;
          return { ...state, paused: false, lastActivityAt: now };
        }
        case 'TICK': {
          if (state.paused) return state;
          const elapsed = Math.max(state.elapsedBeforePauseMs, now - state.lastActivityAt);
          const nextPhase: IdlePhase =
            elapsed >= timeout
              ? 'idle'
              : warnBefore > 0 && elapsed >= timeout - warnBefore
                ? 'warning'
                : 'active';
          if (nextPhase !== state.phase) {
            if (nextPhase === 'warning') effects.defer(() => props.onWarning?.());
            if (nextPhase === 'idle') effects.defer(() => props.onIdle?.());
            if (nextPhase === 'active') effects.defer(() => props.onActive?.());
          }
          return { ...state, phase: nextPhase };
        }
      }
    },
  });
}
