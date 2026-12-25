export type PresencePhase = 'closed' | 'entering' | 'open' | 'exiting';
export type PresenceMode = 'immediate' | 'animated';

export interface PresenceState {
  open: boolean;
  present: boolean;
  phase: PresencePhase;
  transitionId: number;
}

export type PresenceEvent =
  | { type: 'OPEN'; mode?: PresenceMode }
  | { type: 'ENTER_COMPLETE'; transitionId?: number }
  | { type: 'CLOSE'; mode?: PresenceMode }
  | { type: 'EXIT_COMPLETE'; transitionId?: number };

export function createInitialPresence(open: boolean): PresenceState {
  return {
    open,
    present: open,
    phase: open ? 'open' : 'closed',
    transitionId: 0,
  };
}

/**
 * Pure interruptible Presence reducer.
 * - Opening during `exiting` interrupts unmount cleanly and increments `transitionId`.
 * - Stale `EXIT_COMPLETE` / `ENTER_COMPLETE` events carrying an older `transitionId` are ignored.
 * - `mode: 'immediate'` collapses enter/exit synchronously (for reduced-motion or non-animated hosts).
 */
export function reducePresence(
  state: PresenceState,
  event: PresenceEvent,
  defaultMode: PresenceMode = 'immediate'
): PresenceState {
  switch (event.type) {
    case 'OPEN': {
      const mode = event.mode ?? defaultMode;
      if (state.open && (state.phase === 'open' || state.phase === 'entering')) {
        return state;
      }
      const nextTransitionId = state.transitionId + 1;
      return {
        open: true,
        present: true,
        phase: mode === 'animated' ? 'entering' : 'open',
        transitionId: nextTransitionId,
      };
    }
    case 'ENTER_COMPLETE': {
      if (state.phase !== 'entering') return state;
      if (event.transitionId !== undefined && event.transitionId !== state.transitionId) {
        return state;
      }
      return {
        ...state,
        phase: 'open',
      };
    }
    case 'CLOSE': {
      const mode = event.mode ?? defaultMode;
      if (!state.open && (state.phase === 'closed' || state.phase === 'exiting')) {
        return state;
      }
      const nextTransitionId = state.transitionId + 1;
      if (mode === 'animated') {
        return {
          open: false,
          present: true,
          phase: 'exiting',
          transitionId: nextTransitionId,
        };
      }
      return {
        open: false,
        present: false,
        phase: 'closed',
        transitionId: nextTransitionId,
      };
    }
    case 'EXIT_COMPLETE': {
      if (state.phase !== 'exiting') return state;
      if (event.transitionId !== undefined && event.transitionId !== state.transitionId) {
        return state;
      }
      return {
        ...state,
        open: false,
        present: false,
        phase: 'closed',
      };
    }
    default:
      return state;
  }
}
