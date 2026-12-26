import { createStoreMachine, type Machine } from '../kernel.js';

/**
 * Pure Behavior Contract `@monok/pin-input@1` (OTP / verification codes).
 */
export interface PinInputProps {
  length?: number;
  value?: string;
  defaultValue?: string;
  /** Strips non-digit characters on SET_CHAR and PASTE (recommended for SMS OTP). */
  numericOnly?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  onValueChange?: (value: string) => void;
  onComplete?: (value: string) => void;
}

interface PinInputInternalState {
  value: string;
  activeIndex: number;
  cachedKey: string;
  cachedCells: string[];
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
  | { type: 'PASTE'; text: string; index?: number }
  | { type: 'BACKSPACE'; index: number }
  | { type: 'FOCUS'; index: number }
  | { type: 'CLEAR' }
  | { type: 'SYNC_EXTERNAL'; value: string };

export type PinInputMachine = Machine<PinInputSnapshot, PinInputEvent, PinInputProps>;

function sanitizePinText(raw: string, numericOnly: boolean): string {
  return numericOnly ? raw.replace(/\D+/g, '') : raw.replace(/\s+/g, '');
}

export function createPinInputMachine(initialProps: PinInputProps = {}): PinInputMachine {
  const length = Math.max(1, initialProps.length ?? 6);
  const numericOnly = Boolean(initialProps.numericOnly);
  const initialValue = sanitizePinText(
    initialProps.value ?? initialProps.defaultValue ?? '',
    numericOnly
  ).slice(0, length);

  const project = (internal: PinInputInternalState, props: PinInputProps): PinInputSnapshot => {
    const len = Math.max(1, props.length ?? 6);
    const val = (props.value !== undefined ? props.value : internal.value).slice(0, len);
    const key = `${len}:${val}`;
    if (internal.cachedKey !== key) {
      internal.cachedKey = key;
      internal.cachedCells = Array.from({ length: len }, (_, i) => val[i] ?? '');
    }
    return {
      length: len,
      value: val,
      cells: internal.cachedCells,
      activeIndex: Math.min(len - 1, Math.max(0, internal.activeIndex)),
      complete: val.length === len,
      disabled: Boolean(props.disabled),
      readOnly: Boolean(props.readOnly),
    };
  };

  return createStoreMachine<PinInputInternalState, PinInputEvent, PinInputProps, PinInputSnapshot>({
    initialProps,
    initialState: {
      value: initialValue,
      activeIndex: Math.min(length - 1, initialValue.length),
      cachedKey: '',
      cachedCells: [],
    },
    projectSnapshot: project,
    onPropsChange(state, _prev, next) {
      if (next.value === undefined) return state;
      const len = Math.max(1, next.length ?? 6);
      const val = next.value.slice(0, len);
      return val === state.value ? state : { ...state, value: val, cachedKey: '' };
    },
    reduce(state, event, props, effects) {
      const snap = project(state, props);
      if (
        (event.type === 'SET_CHAR' ||
          event.type === 'PASTE' ||
          event.type === 'BACKSPACE' ||
          event.type === 'CLEAR') &&
        (snap.disabled || snap.readOnly)
      ) {
        return state;
      }

      const isNumeric = Boolean(props.numericOnly);

      switch (event.type) {
        case 'SYNC_EXTERNAL': {
          const value = sanitizePinText(event.value, isNumeric).slice(0, snap.length);
          return { ...state, value, activeIndex: Math.min(snap.length - 1, value.length), cachedKey: '' };
        }
        case 'FOCUS':
          return { ...state, activeIndex: Math.min(snap.length - 1, Math.max(0, event.index)) };
        case 'SET_CHAR': {
          const cleanChar = sanitizePinText(event.char, isNumeric).slice(-1);
          if (!cleanChar) return state;
          const cells = [...snap.cells];
          const idx = Math.min(snap.length - 1, Math.max(0, event.index));
          cells[idx] = cleanChar;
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
            : { ...state, value: nextValue, activeIndex: nextActive, cachedKey: '' };
        }
        case 'PASTE': {
          const clean = sanitizePinText(event.text, isNumeric);
          if (!clean) return state;
          const startIdx =
            event.index !== undefined
              ? Math.min(snap.length - 1, Math.max(0, event.index))
              : 0;
          let nextValue: string;
          if (startIdx === 0) {
            nextValue = clean.slice(0, snap.length);
          } else {
            const cells = [...snap.cells];
            for (let i = 0; i < clean.length && startIdx + i < snap.length; i += 1) {
              cells[startIdx + i] = clean[i]!;
            }
            nextValue = cells.join('').slice(0, snap.length);
          }
          const nextActive = Math.min(
            snap.length - 1,
            startIdx === 0 ? clean.length : startIdx + clean.length
          );
          effects.defer(() => {
            if (nextValue !== snap.value) {
              props.onValueChange?.(nextValue);
            }
            if (nextValue.length === snap.length && nextValue !== snap.value) {
              props.onComplete?.(nextValue);
            }
          });
          return props.value !== undefined
            ? { ...state, activeIndex: nextActive }
            : { ...state, value: nextValue, activeIndex: nextActive, cachedKey: '' };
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
            : { ...state, value: nextValue, activeIndex: nextActive, cachedKey: '' };
        }
        case 'CLEAR': {
          effects.defer(() => props.onValueChange?.(''));
          return props.value !== undefined
            ? { ...state, activeIndex: 0 }
            : { ...state, value: '', activeIndex: 0, cachedKey: '' };
        }
        default:
          return state;
      }
    },
  });
}
