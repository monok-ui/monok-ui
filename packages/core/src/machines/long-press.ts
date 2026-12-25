import { createStoreMachine, type Machine } from '../kernel.js';

export type LongPressPhase = 'idle' | 'pressing' | 'triggered' | 'cancelled';

export interface LongPressProps {
  /** Hold duration before firing `onLongPress` (default `500` ms). */
  thresholdMs?: number;
  /** Maximum pointer travel before cancelling as scroll/drag (default `10` px). */
  maxMovePx?: number;
  disabled?: boolean;
  onLongPress?: () => void;
  onCancel?: () => void;
}

interface LongPressInternalState {
  phase: LongPressPhase;
  startX: number;
  startY: number;
}

export interface LongPressSnapshot {
  phase: LongPressPhase;
  isPressing: boolean;
  triggered: boolean;
}

export type LongPressEvent =
  | { type: 'START'; x?: number; y?: number }
  | { type: 'MOVE'; x: number; y: number }
  | { type: 'END' }
  | { type: 'CANCEL' }
  | { type: 'TRIGGER' };

export type LongPressMachine = Machine<LongPressSnapshot, LongPressEvent, LongPressProps>;

/**
 * Pure zero-DOM LongPress gesture state machine modeled on React Aria `useLongPress`.
 * Cancels cleanly on pointer drift beyond `maxMovePx` (preventing accidental triggers
 * while scrolling) and clears timers on release or `destroy()`.
 */
export function createLongPressMachine(initialProps: LongPressProps = {}): LongPressMachine {
  const project = (state: LongPressInternalState): LongPressSnapshot => ({
    phase: state.phase,
    isPressing: state.phase === 'pressing',
    triggered: state.phase === 'triggered',
  });

  const machine = createStoreMachine<
    LongPressInternalState,
    LongPressEvent,
    LongPressProps,
    LongPressSnapshot
  >({
    initialProps,
    initialState: { phase: 'idle', startX: 0, startY: 0 },
    projectSnapshot: project,
    reduce(state, event, props, effects) {
      const thresholdMs = props.thresholdMs ?? 500;
      const maxMovePx = props.maxMovePx ?? 10;

      if (event.type === 'START') {
        if (props.disabled) return state;
        effects.cancelTimer('long-press');
        effects.schedule('long-press', () => machine.send({ type: 'TRIGGER' }), thresholdMs);
        return { phase: 'pressing', startX: event.x ?? 0, startY: event.y ?? 0 };
      }

      if (event.type === 'MOVE') {
        if (state.phase !== 'pressing') return state;
        const dx = event.x - state.startX;
        const dy = event.y - state.startY;
        if (dx * dx + dy * dy > maxMovePx * maxMovePx) {
          effects.cancelTimer('long-press');
          effects.defer(() => props.onCancel?.());
          return { ...state, phase: 'cancelled' };
        }
        return state;
      }

      if (event.type === 'TRIGGER') {
        if (state.phase !== 'pressing' || props.disabled) return state;
        effects.defer(() => props.onLongPress?.());
        return { ...state, phase: 'triggered' };
      }

      if (event.type === 'END' || event.type === 'CANCEL') {
        if (state.phase === 'pressing') {
          effects.cancelTimer('long-press');
          effects.defer(() => props.onCancel?.());
          return { ...state, phase: 'cancelled' };
        }
        if (state.phase !== 'idle') {
          return { ...state, phase: 'idle' };
        }
      }

      return state;
    },
  });

  return machine;
}
