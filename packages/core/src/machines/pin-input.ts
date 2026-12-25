import { createStoreMachine, type Machine } from '../kernel.js';

/**
 * Pure Behavior Contract `@monok/pin-input@1` (OTP / verification codes).
 */
export interface PinInputProps {
  length?: number;
  value?: string;
  defaultValue?: string;
  disabled?: boolean;
  readOnly?: boolean;
  onValueChange?: (value: string) => void;
  onComplete?: (value: string) => void;
}

interface PinInputInternalState {
  value: string;
  activeIndex: number;
}

export interface PinInputSnapshot {
  length: number;
  value: string;
  cells: string[];
  activeIndex: number;
  complete: boolean;
  disabled: boolean;
  readOnly: boolean;
}

export type PinInputEvent =
  | { type: 'SET_CHAR'; index: number; char: string }
  | { type: 'PASTE'; text: string }
  | { type: 'BACKSPACE'; index: number }
  | { type: 'FOCUS'; index: number }
  | { type: 'CLEAR' };

export type PinInputMachine = Machine<PinInputSnapshot, PinInputEvent, PinInputProps>;

export function createPinInputMachine(initialProps: PinInputProps = {}): PinInputMachine {
  const length = Math.max(1, initialProps.length ?? 6);
  const initialValue = (initialProps.value ?? initialProps.defaultValue ?? '').slice(0, length);

  const project = (internal: PinInputInternalState, props: PinInputProps): PinInputSnapshot => {
    const len = Math.max(1, props.length ?? 6);
    const val = (props.value !== undefined ? props.value : internal.value).slice(0, len);
    const cells = Array.from({ length: len }, (_, i) => val[i] ?? '');
    return {
      length: len,
      value: val,
      cells,
      activeIndex: Math.min(len - 1, Math.max(0, internal.activeIndex)),
      complete: val.length === len,
      disabled: Boolean(props.disabled),
      readOnly: Boolean(props.readOnly),
    };
  };

  return createStoreMachine<PinInputInternalState, PinInputEvent, PinInputProps, PinInputSnapshot>({
    initialProps,
    initialState: { value: initialValue, activeIndex: Math.min(length - 1, initialValue.length) },
    projectSnapshot: project,
    onPropsChange(state, _prev, next) {
      if (next.value === undefined) return state;
      const len = Math.max(1, next.length ?? 6);
      const val = next.value.slice(0, len);
      return val === state.value ? state : { ...state, value: val };
    },
    reduce(state, event, props, effects) {
      const snap = project(state, props);
      if ((event.type === 'SET_CHAR' || event.type === 'PASTE' || event.type === 'BACKSPACE' || event.type === 'CLEAR') && (snap.disabled || snap.readOnly)) {
        return state;
      }

      switch (event.type) {
        case 'FOCUS':
          return { ...state, activeIndex: Math.min(snap.length - 1, Math.max(0, event.index)) };
        case 'SET_CHAR': {
          const ch = event.char.slice(-1);
          if (!ch) return state;
          const cells = [...snap.cells];
          const idx = Math.min(snap.length - 1, Math.max(0, event.index));
          cells[idx] = ch;
          const nextValue = cells.join('').slice(0, snap.length);
          const nextActive = Math.min(snap.length - 1, idx + 1);
          effects.defer(() => {
            props.onValueChange?.(nextValue);
            if (nextValue.length === snap.length && nextValue !== snap.value) {
              props.onComplete?.(nextValue);
            }
          });
          return props.value !== undefined
            ? { ...state, activeIndex: nextActive }
            : { value: nextValue, activeIndex: nextActive };
        }
        case 'PASTE': {
          const clean = event.text.replace(/\s+/g, '').slice(0, snap.length);
          const nextActive = Math.min(snap.length - 1, clean.length);
          effects.defer(() => {
            props.onValueChange?.(clean);
            if (clean.length === snap.length) props.onComplete?.(clean);
          });
          return props.value !== undefined
            ? { ...state, activeIndex: nextActive }
            : { value: clean, activeIndex: nextActive };
        }
        case 'BACKSPACE': {
          const idx = Math.min(snap.length - 1, Math.max(0, event.index));
          const cells = [...snap.cells];
          let nextActive = idx;
          if (cells[idx]) {
            cells[idx] = '';
          } else if (idx > 0) {
            nextActive = idx - 1;
            cells[nextActive] = '';
          }
          const nextValue = cells.join('');
          effects.defer(() => props.onValueChange?.(nextValue));
          return props.value !== undefined
            ? { ...state, activeIndex: nextActive }
            : { value: nextValue, activeIndex: nextActive };
        }
        case 'CLEAR': {
          effects.defer(() => props.onValueChange?.(''));
          return props.value !== undefined ? { ...state, activeIndex: 0 } : { value: '', activeIndex: 0 };
        }
        default:
          return state;
      }
    },
  });
}
