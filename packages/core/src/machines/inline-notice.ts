import { createStoreMachine, type Machine } from '../kernel.js';

/**
 * Zero-DOM ES2022 contextual InlineNotice controller supporting dismiss, explicit acknowledge,
 * and hover-paused auto-dismiss timeouts distinct from global Toast queues.
 */

export type InlineNoticeTone = 'info' | 'success' | 'warning' | 'danger';

export interface InlineNoticeProps {
  tone?: InlineNoticeTone;
  dismissible?: boolean;
  defaultOpen?: boolean;
  autoDismissMs?: number;
  now?: () => number;
  onDismiss?: () => void;
  onAcknowledge?: () => void;
}

export interface InlineNoticeSnapshot {
  open: boolean;
  acknowledged: boolean;
  hovered: boolean;
  tone: InlineNoticeTone;
  dismissible: boolean;
  remainingMs: number | null;
}

export type InlineNoticeEvent =
  | { type: 'DISMISS' }
  | { type: 'ACKNOWLEDGE' }
  | { type: 'REOPEN' }
  | { type: 'HOVER_ENTER' }
  | { type: 'HOVER_LEAVE' }
  | { type: 'TICK' };

export type InlineNoticeMachine = Machine<
  InlineNoticeSnapshot,
  InlineNoticeEvent,
  InlineNoticeProps
>;

interface InlineNoticeInternalState {
  open: boolean;
  acknowledged: boolean;
  hovered: boolean;
  remainingMs: number | null;
  lastTickMs: number | null;
}

function safeDuration(raw: number | undefined): number | null {
  if (raw === undefined || !Number.isFinite(raw) || raw <= 0) return null;
  return Math.floor(raw);
}

export function createInlineNoticeMachine(
  initialProps: InlineNoticeProps = {}
): InlineNoticeMachine {
  const clock = initialProps.now ?? (() => Date.now());
  const dur = safeDuration(initialProps.autoDismissMs);

  return createStoreMachine<
    InlineNoticeInternalState,
    InlineNoticeEvent,
    InlineNoticeProps,
    InlineNoticeSnapshot
  >({
    initialProps,
    initialState: {
      open: initialProps.defaultOpen ?? true,
      acknowledged: false,
      hovered: false,
      remainingMs: dur,
      lastTickMs: dur !== null ? clock() : null,
    },
    projectSnapshot(state, props) {
      return {
        open: state.open,
        acknowledged: state.acknowledged,
        hovered: state.hovered,
        tone: props.tone ?? 'info',
        dismissible: props.dismissible ?? true,
        remainingMs: state.remainingMs,
      };
    },
    reduce(state, event, props, effects) {
      const nowMs = (props.now ?? (() => Date.now()))();
      const dismissible = props.dismissible ?? true;

      switch (event.type) {
        case 'DISMISS':
          if (!state.open || !dismissible) return state;
          effects.defer(() => props.onDismiss?.());
          return { ...state, open: false, lastTickMs: null };
        case 'ACKNOWLEDGE':
          if (!state.open) return state;
          effects.defer(() => props.onAcknowledge?.());
          return { ...state, open: false, acknowledged: true, lastTickMs: null };
        case 'REOPEN': {
          const resetDur = safeDuration(props.autoDismissMs);
          return {
            open: true,
            acknowledged: false,
            hovered: false,
            remainingMs: resetDur,
            lastTickMs: resetDur !== null ? nowMs : null,
          };
        }
        case 'HOVER_ENTER':
          if (!state.open || state.hovered) return state;
          return { ...state, hovered: true, lastTickMs: null };
        case 'HOVER_LEAVE':
          if (!state.open || !state.hovered) return state;
          return {
            ...state,
            hovered: false,
            lastTickMs: state.remainingMs !== null ? nowMs : null,
          };
        case 'TICK': {
          if (!state.open || state.hovered || state.remainingMs === null || state.lastTickMs === null) {
            return state;
          }
          const delta = Math.max(0, nowMs - state.lastTickMs);
          const nextRemaining = Math.max(0, state.remainingMs - delta);
          if (nextRemaining === 0) {
            effects.defer(() => props.onDismiss?.());
            return { ...state, open: false, remainingMs: 0, lastTickMs: null };
          }
          return { ...state, remainingMs: nextRemaining, lastTickMs: nowMs };
        }
      }
    },
  });
}
