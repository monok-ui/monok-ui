import { createStoreMachine, type Machine } from '../kernel.js';

export type HoldToConfirmStatus = 'idle' | 'holding' | 'confirmed';

/**
 * Distinct Behavior Contract `@monok/hold-to-confirm@1`.
 * Separated from regular `@monok/button` because confirmation semantics differ
 * (requires sustained hold duration or keyboard Space/Enter hold; cancels cleanly on early release).
 */
export interface HoldToConfirmProps {
  holdDurationMs?: number;
  resetAfterMs?: number;
  disabled?: boolean;
  onConfirm?: () => void;
  onCancel?: () => void;
}

interface HoldInternalState {
  status: HoldToConfirmStatus;
  activeOpSeq: number;
}

export interface HoldToConfirmSnapshot {
  status: HoldToConfirmStatus;
  holding: boolean;
  confirmed: boolean;
  disabled: boolean;
  holdDurationMs: number;
}

export type HoldToConfirmEvent =
  | { type: 'HOLD_START' }
  | { type: 'HOLD_END' }
  | { type: 'CONFIRM'; opSeq: number }
  | { type: 'RESET'; opSeq?: number };

export type HoldToConfirmMachine = Machine<
  HoldToConfirmSnapshot,
  HoldToConfirmEvent,
  HoldToConfirmProps
>;

const HOLD_TIMER_KEY = 'hold-confirm';
const RESET_TIMER_KEY = 'hold-reset';

export function createHoldToConfirmMachine(
  initialProps: HoldToConfirmProps = {}
): HoldToConfirmMachine {
  const project = (
    internal: HoldInternalState,
    props: HoldToConfirmProps
  ): HoldToConfirmSnapshot => ({
    status: internal.status,
    holding: internal.status === 'holding',
    confirmed: internal.status === 'confirmed',
    disabled: Boolean(props.disabled),
    holdDurationMs: Math.max(100, props.holdDurationMs ?? 1200),
  });

  const machine = createStoreMachine<
    HoldInternalState,
    HoldToConfirmEvent,
    HoldToConfirmProps,
    HoldToConfirmSnapshot
  >({
    initialProps,
    initialState: { status: 'idle', activeOpSeq: 0 },
    projectSnapshot: project,
    onPropsChange(state, _prev, next, effects) {
      if (next.disabled && state.status === 'holding') {
        effects.cancelTimer(HOLD_TIMER_KEY);
        return { ...state, status: 'idle' };
      }
      return state;
    },
    reduce(state, event, props, effects) {
      const holdDuration = Math.max(100, props.holdDurationMs ?? 1200);
      const resetAfter = props.resetAfterMs ?? 1400;

      switch (event.type) {
        case 'HOLD_START': {
          if (props.disabled || state.status === 'holding' || state.status === 'confirmed') {
            return state;
          }
          effects.cancelTimer(RESET_TIMER_KEY);
          const opSeq = effects.nextOpSeq();
          effects.schedule(
            HOLD_TIMER_KEY,
            () => machine.send({ type: 'CONFIRM', opSeq }),
            holdDuration
          );
          return { status: 'holding', activeOpSeq: opSeq };
        }
        case 'HOLD_END': {
          if (state.status !== 'holding') return state;
          effects.cancelTimer(HOLD_TIMER_KEY);
          effects.nextOpSeq();
          effects.defer(() => props.onCancel?.());
          return { ...state, status: 'idle' };
        }
        case 'CONFIRM': {
          if (state.status !== 'holding' || event.opSeq !== state.activeOpSeq) {
            return state;
          }
          effects.cancelTimer(HOLD_TIMER_KEY);
          effects.defer(() => props.onConfirm?.());
          if (resetAfter > 0) {
            effects.schedule(
              RESET_TIMER_KEY,
              () => machine.send({ type: 'RESET', opSeq: event.opSeq }),
              resetAfter
            );
          }
          return { ...state, status: 'confirmed' };
        }
        case 'RESET': {
          if (event.opSeq !== undefined && event.opSeq !== state.activeOpSeq) {
            return state;
          }
          effects.cancelTimer(HOLD_TIMER_KEY);
          effects.cancelTimer(RESET_TIMER_KEY);
          return { ...state, status: 'idle' };
        }
        default:
          return state;
      }
    },
  });

  return machine;
}
