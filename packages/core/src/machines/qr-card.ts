import { createStoreMachine, type Machine } from '../kernel.js';

/**
 * Zero-DOM ES2022 QR verification / pass display lifecycle contract inspired by `@zag-js/qr-code`.
 * Manages payload bounds, expiry/refresh state, and brightness-boost intent without rendering SVG/Canvas.
 */

export type QrCardStatus = 'ready' | 'expired' | 'refreshing' | 'invalid';

export interface QrCardProps {
  value: string;
  maxLength?: number;
  ttlSeconds?: number;
  now?: () => number;
  onRefresh?: () => void;
  onBoostChange?: (boosted: boolean) => void;
}

export interface QrCardSnapshot {
  value: string;
  status: QrCardStatus;
  remainingSeconds: number;
  brightnessBoosted: boolean;
}

export type QrCardEvent =
  | { type: 'SET_VALUE'; value: string }
  | { type: 'TICK' }
  | { type: 'REQUEST_REFRESH' }
  | { type: 'TOGGLE_BOOST' }
  | { type: 'SET_BOOST'; boosted: boolean };

export type QrCardMachine = Machine<QrCardSnapshot, QrCardEvent, QrCardProps>;

interface QrCardInternalState {
  value: string;
  expiresAtMs: number | null;
  refreshing: boolean;
  brightnessBoosted: boolean;
  invalid: boolean;
}

function isPayloadValid(value: string, maxLength: number): boolean {
  const trimmed = value.trim();
  return trimmed.length > 0 && trimmed.length <= maxLength;
}

function computeExpiry(ttlSeconds: number | undefined, nowMs: number): number | null {
  if (ttlSeconds === undefined || !Number.isFinite(ttlSeconds) || ttlSeconds <= 0) {
    return null;
  }
  return nowMs + Math.floor(ttlSeconds) * 1000;
}

export function createQrCardMachine(initialProps: QrCardProps): QrCardMachine {
  const maxLen =
    initialProps.maxLength !== undefined && Number.isFinite(initialProps.maxLength) && initialProps.maxLength > 0
      ? Math.floor(initialProps.maxLength)
      : 1024;
  const clock = initialProps.now ?? (() => Date.now());
  const valid = isPayloadValid(initialProps.value, maxLen);

  return createStoreMachine<QrCardInternalState, QrCardEvent, QrCardProps, QrCardSnapshot>({
    initialProps,
    initialState: {
      value: initialProps.value.trim(),
      expiresAtMs: valid ? computeExpiry(initialProps.ttlSeconds, clock()) : null,
      refreshing: false,
      brightnessBoosted: false,
      invalid: !valid,
    },
    projectSnapshot(state, props) {
      const nowMs = (props.now ?? (() => Date.now()))();
      const remainingSeconds =
        state.expiresAtMs === null ? 0 : Math.max(0, Math.ceil((state.expiresAtMs - nowMs) / 1000));
      let status: QrCardStatus = 'ready';
      if (state.invalid) status = 'invalid';
      else if (state.refreshing) status = 'refreshing';
      else if (state.expiresAtMs !== null && remainingSeconds === 0) status = 'expired';

      return {
        value: state.value,
        status,
        remainingSeconds,
        brightnessBoosted: state.brightnessBoosted,
      };
    },
    reduce(state, event, props, effects) {
      const limit =
        props.maxLength !== undefined && Number.isFinite(props.maxLength) && props.maxLength > 0
          ? Math.floor(props.maxLength)
          : 1024;
      const nowMs = (props.now ?? (() => Date.now()))();

      switch (event.type) {
        case 'SET_VALUE': {
          const ok = isPayloadValid(event.value, limit);
          return {
            ...state,
            value: event.value.trim(),
            invalid: !ok,
            refreshing: false,
            expiresAtMs: ok ? computeExpiry(props.ttlSeconds, nowMs) : null,
          };
        }
        case 'TICK':
          return { ...state };
        case 'REQUEST_REFRESH':
          if (state.refreshing) return state;
          effects.defer(() => props.onRefresh?.());
          return { ...state, refreshing: true };
        case 'TOGGLE_BOOST': {
          const next = !state.brightnessBoosted;
          effects.defer(() => props.onBoostChange?.(next));
          return { ...state, brightnessBoosted: next };
        }
        case 'SET_BOOST':
          if (state.brightnessBoosted === event.boosted) return state;
          effects.defer(() => props.onBoostChange?.(event.boosted));
          return { ...state, brightnessBoosted: event.boosted };
      }
    },
  });
}
