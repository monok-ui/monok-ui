import { createStoreMachine, type Machine } from '../kernel.js';

export type SwipeRowState = 'closed' | 'revealed-left' | 'revealed-right';

/**
 * Pure Behavior Contract `@monok/swipe-row@1` (Consumer Mobile).
 * Continuous drag stays on UI thread (Reanimated / Animated); Core stores only discrete revealed states.
 */
export interface SwipeRowProps {
  revealState?: SwipeRowState;
  defaultRevealState?: SwipeRowState;
  leftThresholdPx?: number;
  rightThresholdPx?: number;
  allowLeft?: boolean;
  allowRight?: boolean;
  onRevealChange?: (state: SwipeRowState) => void;
}

export interface SwipeRowSnapshot {
  revealState: SwipeRowState;
  isOpen: boolean;
}

export type SwipeRowEvent =
  | { type: 'SETTLE_DRAG'; deltaX: number }
  | { type: 'REVEAL'; side: 'left' | 'right' }
  | { type: 'CLOSE' };

export type SwipeRowMachine = Machine<SwipeRowSnapshot, SwipeRowEvent, SwipeRowProps>;

export function createSwipeRowMachine(initialProps: SwipeRowProps = {}): SwipeRowMachine {
  const initialState = initialProps.revealState ?? initialProps.defaultRevealState ?? 'closed';

  const project = (internal: { revealState: SwipeRowState }, props: SwipeRowProps): SwipeRowSnapshot => {
    const revealState = props.revealState ?? internal.revealState;
    return { revealState, isOpen: revealState !== 'closed' };
  };

  return createStoreMachine<
    { revealState: SwipeRowState },
    SwipeRowEvent,
    SwipeRowProps,
    SwipeRowSnapshot
  >({
    initialProps,
    initialState: { revealState: initialState },
    projectSnapshot: project,
    onPropsChange(state, _prev, next) {
      if (next.revealState === undefined || next.revealState === state.revealState) return state;
      return { revealState: next.revealState };
    },
    reduce(state, event, props, effects) {
      const snap = project(state, props);
      const leftThresh = props.leftThresholdPx ?? 48;
      const rightThresh = props.rightThresholdPx ?? 48;
      const allowLeft = props.allowLeft ?? true;
      const allowRight = props.allowRight ?? true;

      let nextState: SwipeRowState = snap.revealState;
      if (event.type === 'CLOSE') {
        nextState = 'closed';
      } else if (event.type === 'REVEAL') {
        if (event.side === 'left' && allowLeft) nextState = 'revealed-left';
        else if (event.side === 'right' && allowRight) nextState = 'revealed-right';
      } else if (event.type === 'SETTLE_DRAG') {
        if (event.deltaX >= leftThresh && allowLeft) nextState = 'revealed-left';
        else if (event.deltaX <= -rightThresh && allowRight) nextState = 'revealed-right';
        else nextState = 'closed';
      }

      if (nextState === snap.revealState) return state;
      effects.defer(() => props.onRevealChange?.(nextState));
      return props.revealState !== undefined ? state : { revealState: nextState };
    },
  });
}
