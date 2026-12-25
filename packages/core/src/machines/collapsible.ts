import { createStoreMachine, type Machine } from '../kernel.js';
import {
  createInitialPresence,
  reducePresence,
  type PresenceMode,
  type PresencePhase,
  type PresenceState,
} from '../primitives/presence.js';

/**
 * Pure Behavior Contract `@monok/collapsible@1`.
 */
export interface CollapsibleProps {
  open?: boolean;
  defaultOpen?: boolean;
  disabled?: boolean;
  presenceMode?: PresenceMode;
  onOpenChange?: (open: boolean) => void;
}

export interface CollapsibleSnapshot {
  open: boolean;
  present: boolean;
  phase: PresencePhase;
  disabled: boolean;
}

export type CollapsibleEvent =
  | { type: 'TOGGLE' }
  | { type: 'OPEN' }
  | { type: 'CLOSE' }
  | { type: 'ENTER_COMPLETE'; transitionId?: number }
  | { type: 'EXIT_COMPLETE'; transitionId?: number };

export type CollapsibleMachine = Machine<
  CollapsibleSnapshot,
  CollapsibleEvent,
  CollapsibleProps
>;

export function createCollapsibleMachine(
  initialProps: CollapsibleProps = {}
): CollapsibleMachine {
  const initialOpen = initialProps.open ?? initialProps.defaultOpen ?? false;

  const project = (internal: PresenceState, props: CollapsibleProps): CollapsibleSnapshot => {
    const mode = props.presenceMode ?? 'immediate';
    let p = internal;
    if (props.open !== undefined && props.open !== p.open) {
      p = reducePresence(p, props.open ? { type: 'OPEN', mode } : { type: 'CLOSE', mode }, mode);
    }
    return { open: p.open, present: p.present, phase: p.phase, disabled: Boolean(props.disabled) };
  };

  return createStoreMachine<PresenceState, CollapsibleEvent, CollapsibleProps, CollapsibleSnapshot>({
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
      const snap = project(state, props);
      if (event.type === 'TOGGLE') {
        if (snap.disabled) return state;
        const nextOpen = !snap.open;
        effects.defer(() => props.onOpenChange?.(nextOpen));
        return props.open !== undefined
          ? state
          : reducePresence(state, nextOpen ? { type: 'OPEN', mode } : { type: 'CLOSE', mode }, mode);
      }
      if (event.type === 'OPEN') {
        if (snap.disabled || snap.open) return state;
        effects.defer(() => props.onOpenChange?.(true));
        return props.open !== undefined ? state : reducePresence(state, { type: 'OPEN', mode }, mode);
      }
      if (event.type === 'CLOSE') {
        if (!snap.open) return state;
        effects.defer(() => props.onOpenChange?.(false));
        return props.open !== undefined ? state : reducePresence(state, { type: 'CLOSE', mode }, mode);
      }
      return reducePresence(state, event, mode);
    },
  });
}
