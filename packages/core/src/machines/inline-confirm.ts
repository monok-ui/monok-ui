import { createStoreMachine, type Machine } from '../kernel.js';

/**
 * Zero-DOM ES2022 two-step InlineConfirm button FSM avoiding modal fatigue while
 * preventing accidental double-click confirmations via `armingGuardMs`.
 */

export type InlineConfirmPhase = 'idle' | 'armed' | 'confirmed';

export interface InlineConfirmProps {
  armingGuardMs?: number;
  autoResetMs?: number;
  disabled?: boolean;
  now?: () => number;
  onConfirm?: () => void;
}

export interface InlineConfirmSnapshot {
  phase: InlineConfirmPhase;
  armedAtMs: number | null;
  disabled: boolean;
}

export type InlineConfirmEvent =
  | { type: 'PRESS' }
  | { type: 'CANCEL' }
  | { type: 'TICK' }
  | { type: 'RESET' };

export type InlineConfirmMachine = Machine<
  InlineConfirmSnapshot,
  InlineConfirmEvent,
  InlineConfirmProps
>;

interface InlineConfirmInternalState {
  phase: InlineConfirmPhase;
  armedAtMs: number | null;
}

export function createInlineConfirmMachine(
  initialProps: InlineConfirmProps = {}
): InlineConfirmMachine {
  const nowOf = (p: InlineConfirmProps) => (p.now ? p.now() : Date.now());

  return createStoreMachine<
    InlineConfirmInternalState,
    InlineConfirmEvent,
    InlineConfirmProps,
    InlineConfirmSnapshot
  >({
    initialProps,
    initialState: { phase: 'idle', armedAtMs: null },
    projectSnapshot(state, props) {
      return {
        phase: state.phase,
        armedAtMs: state.armedAtMs,
        disabled: Boolean(props.disabled),
      };
    },
    reduce(state, event, props, effects) {
      if (props.disabled) return state;
      const now = nowOf(props);
      const guardMs =
        props.armingGuardMs !== undefined && Number.isFinite(props.armingGuardMs) && props.armingGuardMs >= 0
          ? props.armingGuardMs
          : 250;
      const resetMs =
        props.autoResetMs !== undefined && Number.isFinite(props.autoResetMs) && props.autoResetMs > 0
          ? props.autoResetMs
          : 4000;

      switch (event.type) {
        case 'PRESS': {
          if (state.phase === 'idle') {
            return { phase: 'armed', armedAtMs: now };
          }
          if (state.phase === 'armed') {
            if (state.armedAtMs !== null && now - state.armedAtMs < guardMs) {
              // Ignore accidental rapid double-click.
              return state;
            }
            effects.defer(() => props.onConfirm?.());
            return { phase: 'confirmed', armedAtMs: null };
          }
          return state;
        }
        case 'CANCEL':
        case 'RESET':
          return { phase: 'idle', armedAtMs: null };
        case 'TICK': {
          if (state.phase === 'armed' && state.armedAtMs !== null && now - state.armedAtMs >= resetMs) {
            return { phase: 'idle', armedAtMs: null };
          }
          return state;
        }
      }
    },
  });
}
