import { createStoreMachine, type Machine } from '../kernel.js';

/**
 * Zero-DOM ES2022 CountdownButton cooldown FSM for OTP / email verification resend buttons.
 */

export interface CountdownButtonProps {
  cooldownSeconds?: number;
  disabled?: boolean;
  now?: () => number;
  onSend?: () => void;
}

export interface CountdownButtonSnapshot {
  coolingDown: boolean;
  remainingSeconds: number;
  disabled: boolean;
  attempts: number;
}

export type CountdownButtonEvent =
  | { type: 'PRESS' }
  | { type: 'TICK' }
  | { type: 'RESET' };

export type CountdownButtonMachine = Machine<
  CountdownButtonSnapshot,
  CountdownButtonEvent,
  CountdownButtonProps
>;

interface CountdownButtonInternalState {
  readyAtMs: number | null;
  remainingSeconds: number;
  attempts: number;
}

function safeCooldown(raw?: number): number {
  return raw !== undefined && Number.isFinite(raw) && raw > 0 ? Math.floor(raw) : 60;
}

export function createCountdownButtonMachine(
  initialProps: CountdownButtonProps = {}
): CountdownButtonMachine {
  const nowOf = (p: CountdownButtonProps) => (p.now ? p.now() : Date.now());

  return createStoreMachine<
    CountdownButtonInternalState,
    CountdownButtonEvent,
    CountdownButtonProps,
    CountdownButtonSnapshot
  >({
    initialProps,
    initialState: {
      readyAtMs: null,
      remainingSeconds: 0,
      attempts: 0,
    },
    projectSnapshot(state, props) {
      const coolingDown = state.readyAtMs !== null && state.remainingSeconds > 0;
      return {
        coolingDown,
        remainingSeconds: coolingDown ? state.remainingSeconds : 0,
        disabled: Boolean(props.disabled) || coolingDown,
        attempts: state.attempts,
      };
    },
    reduce(state, event, props, effects) {
      const now = nowOf(props);
      const cooldown = safeCooldown(props.cooldownSeconds);

      switch (event.type) {
        case 'PRESS': {
          if (props.disabled) return state;
          if (state.readyAtMs !== null && state.remainingSeconds > 0) return state;
          effects.defer(() => props.onSend?.());
          return {
            readyAtMs: now + cooldown * 1000,
            remainingSeconds: cooldown,
            attempts: state.attempts + 1,
          };
        }
        case 'TICK': {
          if (state.readyAtMs === null) return state;
          const left = Math.ceil((state.readyAtMs - now) / 1000);
          if (left <= 0) {
            return { ...state, readyAtMs: null, remainingSeconds: 0 };
          }
          return left === state.remainingSeconds ? state : { ...state, remainingSeconds: left };
        }
        case 'RESET':
          return { readyAtMs: null, remainingSeconds: 0, attempts: 0 };
      }
    },
  });
}
