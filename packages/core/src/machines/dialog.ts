import { createStoreMachine, type Machine } from '../kernel.js';

export type DialogDismissReason =
  | 'escape'
  | 'backdrop'
  | 'gesture'
  | 'back-button'
  | 'close-trigger'
  | 'programmatic';

export type DialogPresentation = 'dialog' | 'sheet';

export interface DialogProps {
  open?: boolean;
  defaultOpen?: boolean;
  closeOnBackdrop?: boolean;
  closeOnEscape?: boolean;
  presentation?: DialogPresentation;
  onOpenChange?: (open: boolean, reason?: DialogDismissReason) => void;
}

export interface DialogSnapshot {
  open: boolean;
  state: 'open' | 'closed';
  presentation: DialogPresentation;
  lastDismissReason?: DialogDismissReason;
}

export type DialogEvent =
  | { type: 'OPEN' }
  | { type: 'CLOSE'; reason?: DialogDismissReason }
  | { type: 'TOGGLE' };

export type DialogMachine = Machine<DialogSnapshot, DialogEvent, DialogProps>;

export function createDialogMachine(initialProps: DialogProps = {}): DialogMachine {
  const initialOpen = initialProps.open ?? initialProps.defaultOpen ?? false;

  return createStoreMachine<DialogSnapshot, DialogEvent, DialogProps>({
    initialProps,
    initialState: {
      open: initialOpen,
      state: initialOpen ? 'open' : 'closed',
      presentation: initialProps.presentation ?? 'dialog',
    },
    onPropsChange(state, _prev, next) {
      const open = next.open !== undefined ? next.open : state.open;
      const presentation = next.presentation ?? state.presentation;
      if (open === state.open && presentation === state.presentation) return state;
      return {
        ...state,
        open,
        presentation,
        state: open ? 'open' : 'closed',
      };
    },
    reduce(state, event, props) {
      const closeOnBackdrop = props.closeOnBackdrop ?? true;
      const closeOnEscape = props.closeOnEscape ?? true;

      if (event.type === 'OPEN') {
        if (state.open) return state;
        props.onOpenChange?.(true);
        if (props.open !== undefined) return state;
        return { ...state, open: true, state: 'open' };
      }

      if (event.type === 'CLOSE') {
        if (!state.open) return state;
        const reason = event.reason ?? 'programmatic';
        if (reason === 'backdrop' && !closeOnBackdrop) return state;
        if (reason === 'escape' && !closeOnEscape) return state;
        props.onOpenChange?.(false, reason);
        if (props.open !== undefined) return state;
        return { ...state, open: false, state: 'closed', lastDismissReason: reason };
      }

      if (event.type === 'TOGGLE') {
        const nextOpen = !state.open;
        const reason: DialogDismissReason | undefined = nextOpen ? undefined : 'programmatic';
        props.onOpenChange?.(nextOpen, reason);
        if (props.open !== undefined) return state;
        return {
          ...state,
          open: nextOpen,
          state: nextOpen ? 'open' : 'closed',
          lastDismissReason: reason,
        };
      }

      return state;
    },
  });
}
