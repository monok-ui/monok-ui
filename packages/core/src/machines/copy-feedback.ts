import { createStoreMachine, type Machine } from '../kernel.js';

/**
 * Zero-DOM ES2022 CopyFeedback FSM inspired by `@zag-js/clipboard`.
 * Manages `idle -> copied | error` lifecycle with injectable `now()` timeout auto-reset.
 */

export type CopyFeedbackStatus = 'idle' | 'copied' | 'error';

export interface CopyFeedbackProps {
  value: string;
  timeoutMs?: number;
  now?: () => number;
  onCopy?: (value: string) => void;
  onStatusChange?: (status: CopyFeedbackStatus) => void;
}

export interface CopyFeedbackSnapshot {
  value: string;
  status: CopyFeedbackStatus;
  copied: boolean;
}

export type CopyFeedbackEvent =
  | { type: 'SET_VALUE'; value: string }
  | { type: 'COPY_SUCCESS' }
  | { type: 'COPY_ERROR' }
  | { type: 'TICK' }
  | { type: 'RESET' };

export type CopyFeedbackMachine = Machine<
  CopyFeedbackSnapshot,
  CopyFeedbackEvent,
  CopyFeedbackProps
>;

interface CopyFeedbackInternalState {
  value: string;
  status: CopyFeedbackStatus;
  expiresAtMs: number | null;
}

function safeTimeout(raw: number | undefined): number {
  if (raw === undefined || !Number.isFinite(raw) || raw <= 0) return 3000;
  return Math.min(30_000, Math.floor(raw));
}

export function createCopyFeedbackMachine(
  initialProps: CopyFeedbackProps
): CopyFeedbackMachine {
  return createStoreMachine<
    CopyFeedbackInternalState,
    CopyFeedbackEvent,
    CopyFeedbackProps,
    CopyFeedbackSnapshot
  >({
    initialProps,
    initialState: {
      value: initialProps.value,
      status: 'idle',
      expiresAtMs: null,
    },
    projectSnapshot(state) {
      return {
        value: state.value,
        status: state.status,
        copied: state.status === 'copied',
      };
    },
    reduce(state, event, props, effects) {
      const clock = props.now ?? (() => Date.now());
      const timeoutMs = safeTimeout(props.timeoutMs);

      switch (event.type) {
        case 'SET_VALUE':
          return state.value === event.value ? state : { ...state, value: event.value };
        case 'COPY_SUCCESS':
          effects.defer(() => {
            props.onCopy?.(state.value);
            props.onStatusChange?.('copied');
          });
          return { ...state, status: 'copied', expiresAtMs: clock() + timeoutMs };
        case 'COPY_ERROR':
          effects.defer(() => props.onStatusChange?.('error'));
          return { ...state, status: 'error', expiresAtMs: clock() + timeoutMs };
        case 'TICK':
          if (state.status === 'idle' || state.expiresAtMs === null) return state;
          if (clock() >= state.expiresAtMs) {
            effects.defer(() => props.onStatusChange?.('idle'));
            return { ...state, status: 'idle', expiresAtMs: null };
          }
          return state;
        case 'RESET':
          if (state.status === 'idle') return state;
          effects.defer(() => props.onStatusChange?.('idle'));
          return { ...state, status: 'idle', expiresAtMs: null };
      }
    },
  });
}
