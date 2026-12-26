import { createStoreMachine, type Machine } from '../kernel.js';

export interface SplitButtonProps {
  disabled?: boolean;
  defaultOpen?: boolean;
  onPrimaryAction?: () => void;
  onOpenChange?: (open: boolean) => void;
}

export interface SplitButtonSnapshot {
  open: boolean;
  disabled: boolean;
}

export type SplitButtonEvent =
  | { type: 'PRIMARY_PRESS' }
  | { type: 'TOGGLE_MENU' }
  | { type: 'OPEN_MENU' }
  | { type: 'CLOSE_MENU' }
  | { type: 'KEY_DOWN'; key: string };

export type SplitButtonMachine = Machine<
  SplitButtonSnapshot,
  SplitButtonEvent,
  SplitButtonProps
>;

interface SplitButtonInternalState {
  open: boolean;
}

export function createSplitButtonMachine(
  initialProps: SplitButtonProps = {}
): SplitButtonMachine {
  return createStoreMachine<
    SplitButtonInternalState,
    SplitButtonEvent,
    SplitButtonProps,
    SplitButtonSnapshot
  >({
    initialProps,
    initialState: { open: Boolean(initialProps.defaultOpen) },
    projectSnapshot(state, props) {
      return {
        open: Boolean(props.disabled) ? false : state.open,
        disabled: Boolean(props.disabled),
      };
    },
    reduce(state, event, props, effects) {
      if (props.disabled) return state;

      switch (event.type) {
        case 'PRIMARY_PRESS':
          effects.defer(() => props.onPrimaryAction?.());
          if (state.open) {
            effects.defer(() => props.onOpenChange?.(false));
            return { open: false };
          }
          return state;
        case 'TOGGLE_MENU': {
          const next = !state.open;
          effects.defer(() => props.onOpenChange?.(next));
          return { open: next };
        }
        case 'OPEN_MENU':
          if (state.open) return state;
          effects.defer(() => props.onOpenChange?.(true));
          return { open: true };
        case 'CLOSE_MENU':
          if (!state.open) return state;
          effects.defer(() => props.onOpenChange?.(false));
          return { open: false };
        case 'KEY_DOWN':
          if (event.key === 'ArrowDown') {
            if (!state.open) {
              effects.defer(() => props.onOpenChange?.(true));
              return { open: true };
            }
          } else if (event.key === 'Escape' && state.open) {
            effects.defer(() => props.onOpenChange?.(false));
            return { open: false };
          }
          return state;
      }
    },
  });
}
