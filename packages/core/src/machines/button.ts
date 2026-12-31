import { createStoreMachine, type Machine } from '../kernel.js';

/**
 * Pure Behavior Contract `@monok/button@1` (zero visual variant/size/duration fields).
 */
export interface ButtonBehaviorProps {
  disabled?: boolean;
  busy?: boolean;
  onPress?: () => void;
}

export interface ButtonBehaviorSnapshot {
  pressed: boolean;
  disabled: boolean;
  busy: boolean;
  interactive: boolean;
}

export type ButtonBehaviorEvent =
  | { type: 'PRESS_START' }
  | { type: 'PRESS_END' }
  | { type: 'PRESS' };

export type ButtonBehaviorMachine = Machine<
  ButtonBehaviorSnapshot,
  ButtonBehaviorEvent,
  ButtonBehaviorProps
>;

export function createButtonBehavior(
  initialProps: ButtonBehaviorProps = {}
): ButtonBehaviorMachine {
  const project = (
    internal: { pressed: boolean },
    props: ButtonBehaviorProps
  ): ButtonBehaviorSnapshot => {
    const disabled = Boolean(props.disabled);
    const busy = Boolean(props.busy);
    const interactive = !disabled && !busy;
    return {
      pressed: interactive ? internal.pressed : false,
      disabled,
      busy,
      interactive,
    };
  };

  return createStoreMachine<
    { pressed: boolean },
    ButtonBehaviorEvent,
    ButtonBehaviorProps,
    ButtonBehaviorSnapshot
  >({
    initialProps,
    initialState: { pressed: false },
    projectSnapshot: project,
    onPropsChange(state, _prev, next) {
      if ((next.disabled || next.busy) && state.pressed) {
        return { pressed: false };
      }
      return state;
    },
    reduce(state, event, props, effects) {
      const interactive = !props.disabled && !props.busy;
      switch (event.type) {
        case 'PRESS_START':
          if (!interactive || state.pressed) return state;
          return { pressed: true };
        case 'PRESS_END':
          return state.pressed ? { pressed: false } : state;
        case 'PRESS':
          if (!interactive) return state;
          effects.defer(() => props.onPress?.());
          return state.pressed ? { pressed: false } : state;
        default:
          return state;
      }
    },
  });
}

/**
 * Pure Async Action Behavior Contract `@monok/async-action@1`.
 * Tracks `idle | pending | completed | error` with monotonic operation sequence IDs
 * and named cancellable reset timers — completely free of visual styling or duration coupling.
 */
export type AsyncActionStatus = 'idle' | 'pending' | 'completed' | 'error';

export interface AsyncActionProps {
  /** Blocks presses. */
  disabled?: boolean;
  /** Marks the action as running and blocks presses. Overrides the state tracked from its promise. */
  pending?: boolean;
  onAction?: () => void | Promise<void>;
  /** Called after the promise of the action resolves, with a number that grows with each run. */
  onComplete?: (opSeq: number) => void;
  /** Called when the action throws or its promise rejects. When left out, components log the error. */
  onError?: (error: unknown, opSeq: number) => void;
}

interface AsyncActionInternalState {
  status: AsyncActionStatus;
  pressed: boolean;
  activeOpSeq: number;
}

export interface AsyncActionSnapshot {
  status: AsyncActionStatus;
  pressed: boolean;
  disabled: boolean;
  pending: boolean;
  interactive: boolean;
  activeOpSeq: number;
}

export type AsyncActionEvent =
  | { type: 'PRESS_START' }
  | { type: 'PRESS_END' }
  | { type: 'TRIGGER' }
  | { type: 'START_PENDING'; opSeq: number }
  | { type: 'COMPLETE'; opSeq?: number }
  | { type: 'FAIL'; opSeq?: number; error?: unknown }
  | { type: 'SCHEDULE_RESET'; afterMs: number; opSeq?: number }
  | { type: 'RESET'; opSeq?: number };

export type AsyncActionMachine = Machine<
  AsyncActionSnapshot,
  AsyncActionEvent,
  AsyncActionProps
>;

const RESET_TIMER_KEY = 'async-action-reset';

export function createAsyncActionMachine(
  initialProps: AsyncActionProps = {}
): AsyncActionMachine {
  const project = (
    internal: AsyncActionInternalState,
    props: AsyncActionProps
  ): AsyncActionSnapshot => {
    const disabled = Boolean(props.disabled);
    const controlledPending = props.pending;
    let status: AsyncActionStatus = internal.status;
    if (controlledPending === true) status = 'pending';
    else if (controlledPending === false && status === 'pending') status = 'idle';

    const pending = status === 'pending';
    const interactive = !disabled && !pending;
    return {
      status,
      pressed: interactive ? internal.pressed : false,
      disabled,
      pending,
      interactive,
      activeOpSeq: internal.activeOpSeq,
    };
  };

  const machine = createStoreMachine<
    AsyncActionInternalState,
    AsyncActionEvent,
    AsyncActionProps,
    AsyncActionSnapshot
  >({
    initialProps,
    initialState: {
      status: initialProps.pending ? 'pending' : 'idle',
      pressed: false,
      activeOpSeq: 0,
    },
    projectSnapshot: project,
    onPropsChange(state, _prev, next, effects) {
      let status = state.status;
      if (next.pending === true) {
        effects.cancelTimer(RESET_TIMER_KEY);
        status = 'pending';
      } else if (next.pending === false && state.status === 'pending') {
        status = 'idle';
      }
      const pressed = next.disabled || status === 'pending' ? false : state.pressed;
      if (status === state.status && pressed === state.pressed) return state;
      return { ...state, status, pressed };
    },
    reduce(state, event, props, effects) {
      const snap = project(state, props);
      switch (event.type) {
        case 'PRESS_START':
          if (!snap.interactive || state.pressed) return state;
          return { ...state, pressed: true };
        case 'PRESS_END':
          return state.pressed ? { ...state, pressed: false } : state;
        case 'TRIGGER': {
          if (!snap.interactive) return state;
          effects.cancelTimer(RESET_TIMER_KEY);
          const opSeq = effects.nextOpSeq();
          const nextState: AsyncActionInternalState = {
            status: state.status === 'completed' || state.status === 'error' ? 'idle' : state.status,
            pressed: false,
            activeOpSeq: opSeq,
          };
          effects.defer(() => {
            if (effects.isDestroyed()) return;
            try {
              const result = props.onAction?.();
              if (result && typeof (result as Promise<void>).then === 'function') {
                machine.send({ type: 'START_PENDING', opSeq });
                (result as Promise<void>).then(
                  () => {
                    if (!effects.isDestroyed()) {
                      machine.send({ type: 'COMPLETE', opSeq });
                    }
                  },
                  (error) => {
                    if (!effects.isDestroyed()) {
                      machine.send({ type: 'FAIL', opSeq, error });
                    }
                  }
                );
              }
            } catch (error) {
              if (!effects.isDestroyed()) {
                machine.send({ type: 'FAIL', opSeq, error });
              }
            }
          });
          return nextState;
        }
        case 'START_PENDING': {
          if (event.opSeq !== state.activeOpSeq) return state;
          effects.cancelTimer(RESET_TIMER_KEY);
          return { ...state, status: 'pending', pressed: false };
        }
        case 'COMPLETE': {
          if (event.opSeq !== undefined && event.opSeq !== state.activeOpSeq) {
            return state;
          }
          const completedOp = event.opSeq ?? state.activeOpSeq;
          effects.defer(() => props.onComplete?.(completedOp));
          return { ...state, status: 'completed', pressed: false };
        }
        case 'FAIL': {
          if (event.opSeq !== undefined && event.opSeq !== state.activeOpSeq) {
            return state;
          }
          const failedOp = event.opSeq ?? state.activeOpSeq;
          effects.defer(() => props.onError?.(event.error, failedOp));
          return { ...state, status: 'error', pressed: false };
        }
        case 'SCHEDULE_RESET': {
          const targetOp = event.opSeq ?? state.activeOpSeq;
          if (targetOp !== state.activeOpSeq) return state;
          if (event.afterMs <= 0) {
            effects.cancelTimer(RESET_TIMER_KEY);
            return { ...state, status: 'idle', pressed: false };
          }
          effects.schedule(
            RESET_TIMER_KEY,
            () => machine.send({ type: 'RESET', opSeq: targetOp }),
            event.afterMs
          );
          return state;
        }
        case 'RESET': {
          if (event.opSeq !== undefined && event.opSeq !== state.activeOpSeq) {
            return state;
          }
          effects.cancelTimer(RESET_TIMER_KEY);
          if (state.status === 'idle' && !state.pressed) return state;
          return { ...state, status: 'idle', pressed: false };
        }
        default:
          return state;
      }
    },
  });

  return machine;
}
