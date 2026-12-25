import { createStoreMachine, type Machine } from '../kernel.js';

export type LivePoliteness = 'polite' | 'assertive';

export interface LiveAnnouncerProps {
  maxHistory?: number;
}

export interface LiveAnnouncement {
  id: number;
  message: string;
  politeness: LivePoliteness;
  /** Toggles between false/true on consecutive identical messages so AT re-announces them. */
  toggle: boolean;
}

interface LiveAnnouncerInternalState {
  sequence: number;
  polite: LiveAnnouncement | null;
  assertive: LiveAnnouncement | null;
  history: LiveAnnouncement[];
}

export interface LiveAnnouncerSnapshot {
  sequence: number;
  polite: LiveAnnouncement | null;
  assertive: LiveAnnouncement | null;
  latest: LiveAnnouncement | null;
  history: LiveAnnouncement[];
}

export type LiveAnnouncerEvent =
  | { type: 'ANNOUNCE'; message: string; politeness?: LivePoliteness }
  | { type: 'CLEAR'; politeness?: LivePoliteness };

export type LiveAnnouncerMachine = Machine<
  LiveAnnouncerSnapshot,
  LiveAnnouncerEvent,
  LiveAnnouncerProps
>;

export function createLiveAnnouncerMachine(
  initialProps: LiveAnnouncerProps = {}
): LiveAnnouncerMachine {
  return createStoreMachine<
    LiveAnnouncerInternalState,
    LiveAnnouncerEvent,
    LiveAnnouncerProps,
    LiveAnnouncerSnapshot
  >({
    initialProps,
    initialState: {
      sequence: 0,
      polite: null,
      assertive: null,
      history: [],
    },
    projectSnapshot: (state) => ({
      sequence: state.sequence,
      polite: state.polite,
      assertive: state.assertive,
      latest: state.history.length > 0 ? state.history[state.history.length - 1] ?? null : null,
      history: state.history,
    }),
    reduce(state, event, props) {
      if (event.type === 'CLEAR') {
        if (!event.politeness) {
          if (!state.polite && !state.assertive && state.history.length === 0) return state;
          return { ...state, polite: null, assertive: null, history: [] };
        }
        if (event.politeness === 'polite') {
          return state.polite ? { ...state, polite: null } : state;
        }
        return state.assertive ? { ...state, assertive: null } : state;
      }

      if (event.type === 'ANNOUNCE') {
        const message = event.message.trim();
        if (!message) return state;
        const politeness: LivePoliteness = event.politeness ?? 'polite';
        const prevSlot = politeness === 'assertive' ? state.assertive : state.polite;
        const toggle = prevSlot && prevSlot.message === message ? !prevSlot.toggle : false;
        const entry: LiveAnnouncement = {
          id: state.sequence + 1,
          message,
          politeness,
          toggle,
        };
        const limit = Math.max(1, props.maxHistory ?? 10);
        const nextHistory = [...state.history, entry].slice(-limit);
        return {
          sequence: entry.id,
          polite: politeness === 'polite' ? entry : state.polite,
          assertive: politeness === 'assertive' ? entry : state.assertive,
          history: nextHistory,
        };
      }

      return state;
    },
  });
}
