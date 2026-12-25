import { createStoreMachine, type Machine } from '../kernel.js';

export type PullRefreshPhase = 'idle' | 'pulling' | 'armed' | 'refreshing' | 'done';

export interface PullRefreshProps {
  /** Damped pull distance required to arm refresh (default `64` px). */
  thresholdPx?: number;
  /** Maximum damped pull distance (default `110` px). */
  maxPullPx?: number;
  /** Rubber-band damping factor in `(0, 1]` (default `0.55`). */
  damping?: number;
  disabled?: boolean;
  onRefresh?: () => void;
}

export interface PullRefreshSnapshot {
  phase: PullRefreshPhase;
  distancePx: number;
  progress: number;
  armed: boolean;
  refreshing: boolean;
}

export type PullRefreshEvent =
  | { type: 'PULL'; rawDistancePx: number }
  | { type: 'RELEASE' }
  | { type: 'RESOLVE' }
  | { type: 'RESET' };

export type PullRefreshMachine = Machine<PullRefreshSnapshot, PullRefreshEvent, PullRefreshProps>;

/**
 * Pure zero-DOM Pull-to-Refresh state machine (Vant 4 / Material 3 pattern).
 * Safe for Web touch, React Native PanResponder/Reanimated, and Mini-Programs.
 */
export function createPullRefreshMachine(
  initialProps: PullRefreshProps = {}
): PullRefreshMachine {
  const safeThreshold = (props: PullRefreshProps) =>
    props.thresholdPx !== undefined && Number.isFinite(props.thresholdPx)
      ? Math.max(16, props.thresholdPx)
      : 64;

  const project = (
    state: { phase: PullRefreshPhase; distancePx: number },
    props: PullRefreshProps
  ): PullRefreshSnapshot => {
    const threshold = safeThreshold(props);
    const progress = Math.min(1, Math.max(0, state.distancePx / threshold));
    return {
      phase: state.phase,
      distancePx: state.distancePx,
      progress: Math.round(progress * 1000) / 1000,
      armed: state.phase === 'armed',
      refreshing: state.phase === 'refreshing',
    };
  };

  return createStoreMachine<
    { phase: PullRefreshPhase; distancePx: number },
    PullRefreshEvent,
    PullRefreshProps,
    PullRefreshSnapshot
  >({
    initialProps,
    initialState: { phase: 'idle', distancePx: 0 },
    projectSnapshot: project,
    reduce(state, event, props, effects) {
      if (props.disabled) {
        return state.phase === 'idle' && state.distancePx === 0
          ? state
          : { phase: 'idle', distancePx: 0 };
      }

      const threshold = safeThreshold(props);
      const maxPull =
        props.maxPullPx !== undefined && Number.isFinite(props.maxPullPx)
          ? Math.max(threshold, props.maxPullPx)
          : Math.max(threshold, 110);
      const damping =
        props.damping !== undefined && Number.isFinite(props.damping)
          ? Math.min(1, Math.max(0.1, props.damping))
          : 0.55;

      if (event.type === 'PULL') {
        if (state.phase === 'refreshing') return state;
        const raw = Number.isFinite(event.rawDistancePx) ? Math.max(0, event.rawDistancePx) : 0;
        const damped = Math.min(maxPull, Math.round(raw * damping * 10) / 10);
        if (damped <= 0) return { phase: 'idle', distancePx: 0 };
        return { phase: damped >= threshold ? 'armed' : 'pulling', distancePx: damped };
      }

      if (event.type === 'RELEASE') {
        if (state.phase === 'armed') {
          effects.defer(() => props.onRefresh?.());
          return { phase: 'refreshing', distancePx: threshold };
        }
        if (state.phase === 'pulling') {
          return { phase: 'idle', distancePx: 0 };
        }
        return state;
      }

      if (event.type === 'RESOLVE') {
        if (state.phase !== 'refreshing') return state;
        return { phase: 'done', distancePx: 0 };
      }

      if (event.type === 'RESET') {
        return { phase: 'idle', distancePx: 0 };
      }

      return state;
    },
  });
}
