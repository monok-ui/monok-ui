import { createStoreMachine, type Machine } from '../kernel.js';

/**
 * Zero-DOM ES2022 StickyHeader elevation solver with asymmetric scroll hysteresis
 * (`enterPx > exitPx`) so hairline borders and shadows never flicker around a threshold.
 */

export interface StickyHeaderProps {
  enterPx?: number;
  exitPx?: number;
  initialScrollTop?: number;
  onElevatedChange?: (elevated: boolean) => void;
}

export interface StickyHeaderSnapshot {
  scrollTop: number;
  elevated: boolean;
  enterPx: number;
  exitPx: number;
}

export type StickyHeaderEvent =
  | { type: 'SCROLL'; scrollTop: number }
  | { type: 'SET_THRESHOLDS'; enterPx: number; exitPx: number }
  | { type: 'RESET' };

export type StickyHeaderMachine = Machine<
  StickyHeaderSnapshot,
  StickyHeaderEvent,
  StickyHeaderProps
>;

function clampNonNeg(raw: number | undefined, fallback: number): number {
  if (raw === undefined || !Number.isFinite(raw) || raw < 0) return fallback;
  return raw;
}

function normalizeThresholds(enterRaw?: number, exitRaw?: number): { enterPx: number; exitPx: number } {
  const enterPx = clampNonNeg(enterRaw, 16);
  const rawExit = clampNonNeg(exitRaw, Math.max(0, enterPx - 8));
  const exitPx = Math.min(rawExit, enterPx);
  return { enterPx, exitPx };
}

export function resolveStickyElevation(
  currentElevated: boolean,
  scrollTop: number,
  enterPx: number,
  exitPx: number
): boolean {
  const safeTop = clampNonNeg(scrollTop, 0);
  if (!currentElevated && safeTop >= enterPx) return true;
  if (currentElevated && safeTop <= exitPx) return false;
  return currentElevated;
}

interface StickyHeaderState {
  scrollTop: number;
  elevated: boolean;
  enterPx: number;
  exitPx: number;
}

export function createStickyHeaderMachine(initialProps: StickyHeaderProps = {}): StickyHeaderMachine {
  const { enterPx, exitPx } = normalizeThresholds(initialProps.enterPx, initialProps.exitPx);
  const startTop = clampNonNeg(initialProps.initialScrollTop, 0);

  return createStoreMachine<
    StickyHeaderState,
    StickyHeaderEvent,
    StickyHeaderProps,
    StickyHeaderSnapshot
  >({
    initialProps,
    initialState: {
      scrollTop: startTop,
      elevated: startTop >= enterPx,
      enterPx,
      exitPx,
    },
    projectSnapshot(state) {
      return {
        scrollTop: state.scrollTop,
        elevated: state.elevated,
        enterPx: state.enterPx,
        exitPx: state.exitPx,
      };
    },
    reduce(state, event, props, effects) {
      switch (event.type) {
        case 'SCROLL': {
          const nextTop = clampNonNeg(event.scrollTop, 0);
          const nextElevated = resolveStickyElevation(state.elevated, nextTop, state.enterPx, state.exitPx);
          if (nextTop === state.scrollTop && nextElevated === state.elevated) return state;
          if (nextElevated !== state.elevated) {
            effects.defer(() => props.onElevatedChange?.(nextElevated));
          }
          return { ...state, scrollTop: nextTop, elevated: nextElevated };
        }
        case 'SET_THRESHOLDS': {
          const next = normalizeThresholds(event.enterPx, event.exitPx);
          const nextElevated = resolveStickyElevation(state.elevated, state.scrollTop, next.enterPx, next.exitPx);
          if (nextElevated !== state.elevated) {
            effects.defer(() => props.onElevatedChange?.(nextElevated));
          }
          return { ...state, ...next, elevated: nextElevated };
        }
        case 'RESET': {
          if (state.scrollTop === 0 && !state.elevated) return state;
          if (state.elevated) {
            effects.defer(() => props.onElevatedChange?.(false));
          }
          return { ...state, scrollTop: 0, elevated: false };
        }
      }
    },
  });
}
