import { createStoreMachine, type Machine } from '../kernel.js';

/**
 * Pure Behavior Contract `@monok/tooltip@1` (delayed open/close via named timers).
 */
export interface TooltipProps {
  open?: boolean;
  defaultOpen?: boolean;
  openDelayMs?: number;
  closeDelayMs?: number;
  disabled?: boolean;
  onOpenChange?: (open: boolean) => void;
}

interface TooltipInternalState {
  open: boolean;
}

export interface TooltipSnapshot {
  open: boolean;
  disabled: boolean;
}

export type TooltipEvent =
  | { type: 'POINTER_ENTER' }
  | { type: 'POINTER_LEAVE' }
  | { type: 'FOCUS' }
  | { type: 'BLUR' }
  | { type: 'ESCAPE' }
  | { type: 'OPEN_NOW' }
  | { type: 'CLOSE_NOW' };

export type TooltipMachine = Machine<TooltipSnapshot, TooltipEvent, TooltipProps>;

const OPEN_TIMER = 'tooltip-open';
const CLOSE_TIMER = 'tooltip-close';

export function createTooltipMachine(initialProps: TooltipProps = {}): TooltipMachine {
  const project = (internal: TooltipInternalState, props: TooltipProps): TooltipSnapshot => ({
    open: props.open !== undefined ? props.open : internal.open,
    disabled: Boolean(props.disabled),
  });

  const machine = createStoreMachine<
    TooltipInternalState,
    TooltipEvent,
    TooltipProps,
    TooltipSnapshot
  >({
    initialProps,
    initialState: { open: initialProps.open ?? initialProps.defaultOpen ?? false },
    projectSnapshot: project,
    onPropsChange(state, _prev, next, effects) {
      if (next.disabled && state.open) {
        effects.cancelTimer(OPEN_TIMER);
        effects.cancelTimer(CLOSE_TIMER);
        return { open: false };
      }
      if (next.open !== undefined && next.open !== state.open) {
        return { open: next.open };
      }
      return state;
    },
    reduce(state, event, props, effects) {
      const snap = project(state, props);
      const openDelay = props.openDelayMs ?? 300;
      const closeDelay = props.closeDelayMs ?? 120;

      switch (event.type) {
        case 'POINTER_ENTER': {
          if (snap.disabled) return state;
          effects.cancelTimer(CLOSE_TIMER);
          if (snap.open) return state;
          if (openDelay <= 0) {
            effects.defer(() => props.onOpenChange?.(true));
            return props.open !== undefined ? state : { open: true };
          }
          effects.schedule(OPEN_TIMER, () => machine.send({ type: 'OPEN_NOW' }), openDelay);
          return state;
        }
        case 'POINTER_LEAVE': {
          effects.cancelTimer(OPEN_TIMER);
          if (!snap.open) return state;
          if (closeDelay <= 0) {
            effects.defer(() => props.onOpenChange?.(false));
            return props.open !== undefined ? state : { open: false };
          }
          effects.schedule(CLOSE_TIMER, () => machine.send({ type: 'CLOSE_NOW' }), closeDelay);
          return state;
        }
        case 'FOCUS': {
          if (snap.disabled || snap.open) return state;
          effects.cancelTimer(CLOSE_TIMER);
          effects.defer(() => props.onOpenChange?.(true));
          return props.open !== undefined ? state : { open: true };
        }
        case 'BLUR':
        case 'ESCAPE': {
          effects.cancelTimer(OPEN_TIMER);
          effects.cancelTimer(CLOSE_TIMER);
          if (!snap.open) return state;
          effects.defer(() => props.onOpenChange?.(false));
          return props.open !== undefined ? state : { open: false };
        }
        case 'OPEN_NOW':
          if (snap.disabled || snap.open) return state;
          effects.defer(() => props.onOpenChange?.(true));
          return props.open !== undefined ? state : { open: true };
        case 'CLOSE_NOW':
          if (!snap.open) return state;
          effects.defer(() => props.onOpenChange?.(false));
          return props.open !== undefined ? state : { open: false };
        default:
          return state;
      }
    },
  });

  return machine;
}
