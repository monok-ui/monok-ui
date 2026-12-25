import { createStoreMachine, type Machine } from '../kernel.js';

export type ButtonVariant = 'primary' | 'ink' | 'surface' | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg';
export type ButtonStatus = 'idle' | 'loading' | 'done';

export interface ButtonProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  loading?: boolean;
  doneDurationMs?: number;
  onPress?: () => void | Promise<void>;
}

export interface ButtonSnapshot {
  status: ButtonStatus;
  pressed: boolean;
  disabled: boolean;
  variant: ButtonVariant;
  size: ButtonSize;
  interactive: boolean;
}

export type ButtonEvent =
  | { type: 'PRESS_START' }
  | { type: 'PRESS_END' }
  | { type: 'PRESS' }
  | { type: 'SET_LOADING'; value: boolean }
  | { type: 'MARK_DONE' }
  | { type: 'RESET' };

export type ButtonMachine = Machine<ButtonSnapshot, ButtonEvent, ButtonProps>;

export function createButtonMachine(initialProps: ButtonProps = {}): ButtonMachine {
  const resolveInteractive = (status: ButtonStatus, disabled: boolean) => !disabled && status !== 'loading';

  const initialStatus: ButtonStatus = initialProps.loading ? 'loading' : 'idle';
  const initialDisabled = Boolean(initialProps.disabled);

  const machine = createStoreMachine<ButtonSnapshot, ButtonEvent, ButtonProps>({
    initialProps,
    initialState: {
      status: initialStatus,
      pressed: false,
      disabled: initialDisabled,
      variant: initialProps.variant ?? 'primary',
      size: initialProps.size ?? 'md',
      interactive: resolveInteractive(initialStatus, initialDisabled),
    },
    onPropsChange(state, _prev, next) {
      const disabled = Boolean(next.disabled);
      const variant = next.variant ?? 'primary';
      const size = next.size ?? 'md';
      let status = state.status;
      if (next.loading === true) status = 'loading';
      else if (next.loading === false && state.status === 'loading') status = 'idle';

      const interactive = resolveInteractive(status, disabled);
      if (
        disabled === state.disabled &&
        variant === state.variant &&
        size === state.size &&
        status === state.status &&
        interactive === state.interactive
      ) {
        return state;
      }
      return { ...state, disabled, variant, size, status, interactive };
    },
    reduce(state, event, props, api) {
      switch (event.type) {
        case 'PRESS_START':
          if (!state.interactive) return state;
          return state.pressed ? state : { ...state, pressed: true };
        case 'PRESS_END':
          return state.pressed ? { ...state, pressed: false } : state;
        case 'PRESS': {
          if (!state.interactive) return state;
          const result = props.onPress?.();
          if (result && typeof (result as Promise<void>).then === 'function') {
            (result as Promise<void>).then(
              () => machine.send({ type: 'MARK_DONE' }),
              () => machine.send({ type: 'RESET' })
            );
            return { ...state, pressed: false, status: 'loading', interactive: false };
          }
          return state.pressed ? { ...state, pressed: false } : state;
        }
        case 'SET_LOADING': {
          const status: ButtonStatus = event.value ? 'loading' : 'idle';
          return { ...state, status, interactive: resolveInteractive(status, state.disabled) };
        }
        case 'MARK_DONE': {
          const duration = props.doneDurationMs ?? 1400;
          if (duration > 0) {
            api.schedule(() => machine.send({ type: 'RESET' }), duration);
          }
          return { ...state, status: 'done', pressed: false, interactive: resolveInteractive('done', state.disabled) };
        }
        case 'RESET':
          return { ...state, status: 'idle', pressed: false, interactive: resolveInteractive('idle', state.disabled) };
        default:
          return state;
      }
    },
  });

  return machine;
}
