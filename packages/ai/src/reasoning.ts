import { createStoreMachine, type Machine } from '@monok-ui/core/kernel';

export interface ReasoningProps {
  /** The model is thinking right now. */
  streaming?: boolean;
  open?: boolean;
  defaultOpen?: boolean;
  /** Opens while the model thinks and closes afterwards, until the reader opens or closes it. Default true. */
  auto?: boolean;
  /** How long it took, in seconds. Without it the time is measured. */
  duration?: number;
  onOpenChange?: (open: boolean) => void;
}

export interface ReasoningSnapshot {
  open: boolean;
  streaming: boolean;
  /** Whole seconds, at least 1. Null while it is not known. */
  seconds: number | null;
}

export type ReasoningEvent = { type: 'TOGGLE' } | { type: 'AUTO_CLOSE' };
export type ReasoningMachine = Machine<ReasoningSnapshot, ReasoningEvent, ReasoningProps>;

interface State {
  open: boolean;
  touched: boolean;
  startedAt: number | null;
  elapsed: number | null;
}

/** Time to see the last words before they fold away. */
const CLOSE_DELAY = 800;

export function createReasoningMachine(initialProps: ReasoningProps = {}): ReasoningMachine {
  const streaming = Boolean(initialProps.streaming);
  const machine: ReasoningMachine = createStoreMachine<State, ReasoningEvent, ReasoningProps, ReasoningSnapshot>({
    initialProps,
    initialState: {
      open: initialProps.defaultOpen ?? (streaming && initialProps.auto !== false),
      touched: false,
      startedAt: streaming ? Date.now() : null,
      elapsed: null,
    },
    projectSnapshot(state, props) {
      const given = props.duration !== undefined && Number.isFinite(props.duration) ? props.duration : null;
      const seconds = given ?? (state.elapsed === null ? null : state.elapsed / 1000);
      return {
        open: props.open ?? state.open,
        streaming: Boolean(props.streaming),
        seconds: props.streaming || seconds === null ? null : Math.max(1, Math.round(seconds)),
      };
    },
    reduce(state, event, props, effects) {
      const open = props.open ?? state.open;
      if (event.type === 'AUTO_CLOSE' && (!open || state.touched || props.streaming)) return state;
      effects.cancelTimer('close');
      effects.defer(() => props.onOpenChange?.(!open));
      return { ...state, open: !open, touched: state.touched || event.type === 'TOGGLE' };
    },
    onPropsChange(state, before, props, effects) {
      if (Boolean(before.streaming) === Boolean(props.streaming)) return state;
      const auto = props.auto !== false;
      if (props.streaming) {
        effects.cancelTimer('close');
        const open = props.open ?? state.open;
        if (auto && !open) effects.defer(() => props.onOpenChange?.(true));
        return { open: auto || open, touched: false, startedAt: Date.now(), elapsed: null };
      }
      if (auto && !state.touched) effects.schedule('close', () => machine.send({ type: 'AUTO_CLOSE' }), CLOSE_DELAY);
      return { ...state, startedAt: null, elapsed: state.startedAt === null ? null : Date.now() - state.startedAt };
    },
  });
  return machine;
}
