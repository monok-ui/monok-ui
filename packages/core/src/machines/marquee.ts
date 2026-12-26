import { createStoreMachine, type Machine } from '../kernel.js';

/**
 * Zero-DOM ES2022 continuous Marquee behavior contract inspired by `@zag-js/marquee`.
 * Keeps playback/pause/hover/reduced-motion state strictly decoupled from CSS keyframes.
 */

export type MarqueeDirection = 'start' | 'end';

export interface MarqueeProps {
  defaultPaused?: boolean;
  pauseOnHover?: boolean;
  reverse?: boolean;
  direction?: MarqueeDirection;
  speedPxPerSec?: number;
  repeatCount?: number;
  reducedMotion?: boolean;
  onPauseChange?: (paused: boolean) => void;
}

export interface MarqueeSnapshot {
  isPaused: boolean;
  isHovered: boolean;
  direction: MarqueeDirection;
  reverse: boolean;
  speedPxPerSec: number;
  repeatCount: number;
  reducedMotion: boolean;
  isEffectivelyRunning: boolean;
}

export type MarqueeEvent =
  | { type: 'PLAY' }
  | { type: 'PAUSE' }
  | { type: 'TOGGLE' }
  | { type: 'HOVER_ENTER' }
  | { type: 'HOVER_LEAVE' }
  | { type: 'SET_REDUCED_MOTION'; reducedMotion: boolean };

export type MarqueeMachine = Machine<MarqueeSnapshot, MarqueeEvent, MarqueeProps>;

interface MarqueeInternalState {
  isPaused: boolean;
  isHovered: boolean;
  reducedMotion: boolean;
}

function clampSpeed(raw: number | undefined): number {
  if (raw === undefined || !Number.isFinite(raw)) return 48;
  return Math.min(400, Math.max(8, raw));
}

function clampRepeat(raw: number | undefined): number {
  if (raw === undefined || !Number.isFinite(raw)) return 2;
  return Math.min(8, Math.max(1, Math.floor(raw)));
}

export function createMarqueeMachine(initialProps: MarqueeProps = {}): MarqueeMachine {
  return createStoreMachine<
    MarqueeInternalState,
    MarqueeEvent,
    MarqueeProps,
    MarqueeSnapshot
  >({
    initialProps,
    initialState: {
      isPaused: Boolean(initialProps.defaultPaused),
      isHovered: false,
      reducedMotion: Boolean(initialProps.reducedMotion),
    },
    projectSnapshot(state, props) {
      const pauseOnHover = props.pauseOnHover ?? true;
      const effectivePaused =
        state.isPaused || state.reducedMotion || (pauseOnHover && state.isHovered);
      return {
        isPaused: state.isPaused,
        isHovered: state.isHovered,
        direction: props.direction ?? 'start',
        reverse: Boolean(props.reverse),
        speedPxPerSec: clampSpeed(props.speedPxPerSec),
        repeatCount: clampRepeat(props.repeatCount),
        reducedMotion: state.reducedMotion,
        isEffectivelyRunning: !effectivePaused,
      };
    },
    reduce(state, event, props, effects) {
      switch (event.type) {
        case 'PLAY':
          if (!state.isPaused) return state;
          effects.defer(() => props.onPauseChange?.(false));
          return { ...state, isPaused: false };
        case 'PAUSE':
          if (state.isPaused) return state;
          effects.defer(() => props.onPauseChange?.(true));
          return { ...state, isPaused: true };
        case 'TOGGLE': {
          const next = !state.isPaused;
          effects.defer(() => props.onPauseChange?.(next));
          return { ...state, isPaused: next };
        }
        case 'HOVER_ENTER':
          return state.isHovered ? state : { ...state, isHovered: true };
        case 'HOVER_LEAVE':
          return !state.isHovered ? state : { ...state, isHovered: false };
        case 'SET_REDUCED_MOTION':
          return state.reducedMotion === event.reducedMotion
            ? state
            : { ...state, reducedMotion: event.reducedMotion };
      }
    },
  });
}
