import { createStoreMachine, type Machine } from '../kernel.js';
import {
  createInitialPresence,
  reducePresence,
  type PresenceMode,
  type PresencePhase,
  type PresenceState,
} from '../primitives/presence.js';

/**
 * Pure Behavior Contract `@monok/popover@1`.
 */
export interface PopoverProps {
  open?: boolean;
  defaultOpen?: boolean;
  presenceMode?: PresenceMode;
  onOpenChange?: (open: boolean) => void;
}

export interface PopoverSnapshot {
  open: boolean;
  present: boolean;
  phase: PresencePhase;
  transitionId: number;
}

export type PopoverEvent =
  | { type: 'OPEN' }
  | { type: 'CLOSE' }
  | { type: 'TOGGLE' }
  | { type: 'ENTER_COMPLETE'; transitionId?: number }
  | { type: 'EXIT_COMPLETE'; transitionId?: number };

export type PopoverMachine = Machine<PopoverSnapshot, PopoverEvent, PopoverProps>;

export function createPopoverMachine(initialProps: PopoverProps = {}): PopoverMachine {
  const initialOpen = initialProps.open ?? initialProps.defaultOpen ?? false;

  const project = (internal: PresenceState, props: PopoverProps): PopoverSnapshot => {
    const mode = props.presenceMode ?? 'immediate';
    let p = internal;
    if (props.open !== undefined && props.open !== p.open) {
      p = reducePresence(p, props.open ? { type: 'OPEN', mode } : { type: 'CLOSE', mode }, mode);
    }
    return { open: p.open, present: p.present, phase: p.phase, transitionId: p.transitionId };
  };

  return createStoreMachine<PresenceState, PopoverEvent, PopoverProps, PopoverSnapshot>({
    initialProps,
    initialState: createInitialPresence(initialOpen),
    projectSnapshot: project,
    onPropsChange(state, _prev, next) {
      if (next.open === undefined || next.open === state.open) return state;
      const mode = next.presenceMode ?? 'immediate';
      return reducePresence(
        state,
        next.open ? { type: 'OPEN', mode } : { type: 'CLOSE', mode },
        mode
      );
    },
    reduce(state, event, props, effects) {
      const mode = props.presenceMode ?? 'immediate';
      const effectiveOpen = props.open !== undefined ? props.open : state.open;

      if (event.type === 'OPEN') {
        if (effectiveOpen) return state;
        effects.defer(() => props.onOpenChange?.(true));
        return props.open !== undefined ? state : reducePresence(state, { type: 'OPEN', mode }, mode);
      }
      if (event.type === 'CLOSE') {
        if (!effectiveOpen) return state;
        effects.defer(() => props.onOpenChange?.(false));
        return props.open !== undefined ? state : reducePresence(state, { type: 'CLOSE', mode }, mode);
      }
      if (event.type === 'TOGGLE') {
        const nextOpen = !effectiveOpen;
        effects.defer(() => props.onOpenChange?.(nextOpen));
        return props.open !== undefined
          ? state
          : reducePresence(state, nextOpen ? { type: 'OPEN', mode } : { type: 'CLOSE', mode }, mode);
      }
      return reducePresence(state, event, mode);
    },
  });
}
