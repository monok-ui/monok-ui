import { createStoreMachine, type Machine } from '../kernel.js';

/**
 * Pure zero-DOM Behavior Contract `@monok/hover-card@1`
 * (React Aria PreviewTrigger / Radix HoverCard pattern with open/close delays).
 */
export interface HoverCardProps {
  open?: boolean;
  defaultOpen?: boolean;
  openDelayMs?: number;
  closeDelayMs?: number;
  disabled?: boolean;
  onOpenChange?: (open: boolean) => void;
}

interface HoverCardInternalState {
  open: boolean;
  pending: 'opening' | 'closing' | null;
  opSeq: number;
}

export interface HoverCardSnapshot {
  open: boolean;
  pending: 'opening' | 'closing' | null;
  disabled: boolean;
}

export type HoverCardEvent =
  | { type: 'POINTER_ENTER' }
  | { type: 'POINTER_LEAVE' }
  | { type: 'FOCUS' }
  | { type: 'BLUR' }
  | { type: 'ESCAPE' }
  | { type: 'COMMIT_OPEN'; opSeq: number }
  | { type: 'COMMIT_CLOSE'; opSeq: number };

export type HoverCardMachine = Machine<HoverCardSnapshot, HoverCardEvent, HoverCardProps>;

export function createHoverCardMachine(initialProps: HoverCardProps = {}): HoverCardMachine {
  let machineRef: HoverCardMachine | null = null;

  const project = (internal: HoverCardInternalState, props: HoverCardProps): HoverCardSnapshot => ({
    open: props.open !== undefined ? props.open : internal.open,
    pending: internal.pending,
    disabled: Boolean(props.disabled),
  });

  machineRef = createStoreMachine<
    HoverCardInternalState,
    HoverCardEvent,
    HoverCardProps,
    HoverCardSnapshot
  >({
    initialProps,
    initialState: {
      open: initialProps.open ?? initialProps.defaultOpen ?? false,
      pending: null,
      opSeq: 0,
    },
    projectSnapshot: project,
    onPropsChange(state, _prev, next) {
      if (next.open === undefined || next.open === state.open) return state;
      return { ...state, open: next.open, pending: null };
    },
    reduce(state, event, props, effects) {
      const snap = project(state, props);
      if (snap.disabled && event.type !== 'ESCAPE' && event.type !== 'COMMIT_CLOSE') {
        return state;
      }

      switch (event.type) {
        case 'POINTER_ENTER':
        case 'FOCUS': {
          const nextSeq = state.opSeq + 1;
          effects.cancelTimer('hover-card-delay');
          if (snap.open) return { ...state, pending: null, opSeq: nextSeq };
          const delay =
            props.openDelayMs !== undefined && Number.isFinite(props.openDelayMs)
              ? Math.max(0, props.openDelayMs)
              : 300;
          if (delay === 0) {
            effects.defer(() => props.onOpenChange?.(true));
            return {
              open: props.open !== undefined ? state.open : true,
              pending: null,
              opSeq: nextSeq,
            };
          }
          effects.schedule(
            'hover-card-delay',
            () => machineRef?.send({ type: 'COMMIT_OPEN', opSeq: nextSeq }),
            delay
          );
          return { ...state, pending: 'opening', opSeq: nextSeq };
        }
        case 'POINTER_LEAVE':
        case 'BLUR': {
          const nextSeq = state.opSeq + 1;
          effects.cancelTimer('hover-card-delay');
          if (!snap.open) {
            return { ...state, pending: null, opSeq: nextSeq };
          }
          const delay =
            props.closeDelayMs !== undefined && Number.isFinite(props.closeDelayMs)
              ? Math.max(0, props.closeDelayMs)
              : 150;
          if (delay === 0) {
            effects.defer(() => props.onOpenChange?.(false));
            return {
              open: props.open !== undefined ? state.open : false,
              pending: null,
              opSeq: nextSeq,
            };
          }
          effects.schedule(
            'hover-card-delay',
            () => machineRef?.send({ type: 'COMMIT_CLOSE', opSeq: nextSeq }),
            delay
          );
          return { ...state, pending: 'closing', opSeq: nextSeq };
        }
        case 'ESCAPE': {
          effects.cancelTimer('hover-card-delay');
          if (!snap.open) return { ...state, pending: null, opSeq: state.opSeq + 1 };
          effects.defer(() => props.onOpenChange?.(false));
          return {
            open: props.open !== undefined ? state.open : false,
            pending: null,
            opSeq: state.opSeq + 1,
          };
        }
        case 'COMMIT_OPEN': {
          if (event.opSeq !== state.opSeq) return state;
          if (!snap.open) effects.defer(() => props.onOpenChange?.(true));
          return {
            open: props.open !== undefined ? state.open : true,
            pending: null,
            opSeq: state.opSeq,
          };
        }
        case 'COMMIT_CLOSE': {
          if (event.opSeq !== state.opSeq) return state;
          if (snap.open) effects.defer(() => props.onOpenChange?.(false));
          return {
            open: props.open !== undefined ? state.open : false,
            pending: null,
            opSeq: state.opSeq,
          };
        }
        default:
          return state;
      }
    },
  });

  return machineRef;
}
