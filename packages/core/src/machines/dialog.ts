import { createStoreMachine, type Machine } from '../kernel.js';
import {
  createInitialPresence,
  reducePresence,
  type PresenceMode,
  type PresencePhase,
  type PresenceState,
} from '../primitives/presence.js';

export type DialogDismissReason =
  | 'escape'
  | 'backdrop'
  | 'gesture'
  | 'back-button'
  | 'close-trigger'
  | 'programmatic';

export type DialogPresentation = 'dialog' | 'sheet';

export interface DialogProps {
  /** Controlled open state. */
  open?: boolean;
  /** Opens it on first render. */
  defaultOpen?: boolean;
  /** Closes on a press outside. When off, a sheet cannot be dragged closed either. On by default. */
  closeOnBackdrop?: boolean;
  /** Closes on Escape, on platforms that listen for it. Has no effect on the Android back button. */
  closeOnEscape?: boolean;
  /** `sheet` attaches the panel to the bottom edge. Components that are always a sheet ignore it. */
  presentation?: DialogPresentation;
  /** `'immediate'` collapses enter/exit synchronously; `'animated'` waits for `ENTER_COMPLETE` / `EXIT_COMPLETE`. */
  presenceMode?: PresenceMode;
  /** Called when it opens or closes, with the reason for closing. */
  onOpenChange?: (open: boolean, reason?: DialogDismissReason) => void;
}

interface DialogInternalState {
  presence: PresenceState;
  presentation: DialogPresentation;
  presentationId: number;
  lastDismissReason?: DialogDismissReason;
}

export interface DialogSnapshot {
  open: boolean;
  present: boolean;
  phase: PresencePhase;
  transitionId: number;
  presentationId: number;
  state: 'open' | 'closed';
  presentation: DialogPresentation;
  lastDismissReason?: DialogDismissReason;
}

export type DialogEvent =
  | { type: 'OPEN' }
  | { type: 'CLOSE'; reason?: DialogDismissReason }
  | { type: 'REQUEST_CLOSE'; reason?: DialogDismissReason }
  | { type: 'TOGGLE' }
  | { type: 'ENTER_COMPLETE'; transitionId?: number }
  | { type: 'EXIT_COMPLETE'; transitionId?: number };

export type DialogMachine = Machine<DialogSnapshot, DialogEvent, DialogProps>;

export function createDialogMachine(initialProps: DialogProps = {}): DialogMachine {
  const initialOpen = initialProps.open ?? initialProps.defaultOpen ?? false;

  const project = (internal: DialogInternalState, props: DialogProps): DialogSnapshot => {
    const mode = props.presenceMode ?? 'immediate';
    let presence = internal.presence;
    if (props.open !== undefined && props.open !== presence.open) {
      presence = reducePresence(
        presence,
        props.open ? { type: 'OPEN', mode } : { type: 'CLOSE', mode },
        mode
      );
    }
    const presentation = props.presentation ?? internal.presentation;
    return {
      open: presence.open,
      present: presence.present,
      phase: presence.phase,
      transitionId: presence.transitionId,
      presentationId: internal.presentationId,
      state: presence.open ? 'open' : 'closed',
      presentation,
      lastDismissReason: internal.lastDismissReason,
    };
  };

  return createStoreMachine<DialogInternalState, DialogEvent, DialogProps, DialogSnapshot>({
    initialProps,
    initialState: {
      presence: createInitialPresence(initialOpen),
      presentation: initialProps.presentation ?? 'dialog',
      presentationId: initialOpen ? 1 : 0,
    },
    projectSnapshot: project,
    onPropsChange(state, _prev, next) {
      const mode = next.presenceMode ?? 'immediate';
      let presence = state.presence;
      let presentationId = state.presentationId;
      if (next.open !== undefined && next.open !== presence.open) {
        presence = reducePresence(
          presence,
          next.open ? { type: 'OPEN', mode } : { type: 'CLOSE', mode },
          mode
        );
        if (next.open) presentationId += 1;
      }
      const presentation = next.presentation ?? state.presentation;
      if (
        presence === state.presence &&
        presentation === state.presentation &&
        presentationId === state.presentationId
      ) {
        return state;
      }
      return { ...state, presence, presentation, presentationId };
    },
    reduce(state, event, props, effects) {
      const closeOnBackdrop = props.closeOnBackdrop ?? true;
      const closeOnEscape = props.closeOnEscape ?? true;
      const mode = props.presenceMode ?? 'immediate';
      const effectiveOpen = props.open !== undefined ? props.open : state.presence.open;

      if (event.type === 'OPEN') {
        if (effectiveOpen) return state;
        effects.defer(() => props.onOpenChange?.(true));
        if (props.open !== undefined) return state;
        return {
          ...state,
          presence: reducePresence(state.presence, { type: 'OPEN', mode }, mode),
          presentationId: state.presentationId + 1,
        };
      }

      if (event.type === 'CLOSE' || event.type === 'REQUEST_CLOSE') {
        if (!effectiveOpen) return state;
        const reason = event.reason ?? 'programmatic';
        if (reason === 'backdrop' && !closeOnBackdrop) return state;
        if (reason === 'escape' && !closeOnEscape) return state;
        effects.defer(() => props.onOpenChange?.(false, reason));
        if (props.open !== undefined) {
          return { ...state, lastDismissReason: reason };
        }
        return {
          ...state,
          presence: reducePresence(state.presence, { type: 'CLOSE', mode }, mode),
          lastDismissReason: reason,
        };
      }

      if (event.type === 'TOGGLE') {
        const nextOpen = !effectiveOpen;
        const reason: DialogDismissReason | undefined = nextOpen ? undefined : 'programmatic';
        effects.defer(() => props.onOpenChange?.(nextOpen, reason));
        if (props.open !== undefined) {
          return reason ? { ...state, lastDismissReason: reason } : state;
        }
        return {
          ...state,
          presence: reducePresence(
            state.presence,
            nextOpen ? { type: 'OPEN', mode } : { type: 'CLOSE', mode },
            mode
          ),
          presentationId: nextOpen ? state.presentationId + 1 : state.presentationId,
          lastDismissReason: reason,
        };
      }

      if (event.type === 'ENTER_COMPLETE' || event.type === 'EXIT_COMPLETE') {
        const nextPresence = reducePresence(state.presence, event, mode);
        if (nextPresence === state.presence) return state;
        return { ...state, presence: nextPresence };
      }

      return state;
    },
  });
}
