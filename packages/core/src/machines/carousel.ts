import { createStoreMachine, type Machine } from '../kernel.js';

export interface CarouselProps {
  count: number;
  index?: number;
  defaultIndex?: number;
  loop?: boolean;
  onIndexChange?: (index: number) => void;
}

interface CarouselInternalState {
  index: number;
}

export interface CarouselSnapshot {
  index: number;
  count: number;
  loop: boolean;
  canPrev: boolean;
  canNext: boolean;
}

export type CarouselEvent =
  | { type: 'NEXT' }
  | { type: 'PREV' }
  | { type: 'GO_TO'; index: number }
  | { type: 'SWIPE_RELEASE'; deltaX: number; thresholdPx?: number };

export type CarouselMachine = Machine<CarouselSnapshot, CarouselEvent, CarouselProps>;

function clampIndex(idx: number, count: number, loop: boolean): number {
  const safeCount = Number.isFinite(count) ? Math.max(0, Math.floor(count)) : 0;
  if (safeCount <= 0) return 0;
  const safeIdx = Number.isFinite(idx) ? Math.floor(idx) : 0;
  if (loop) return ((safeIdx % safeCount) + safeCount) % safeCount;
  return Math.min(safeCount - 1, Math.max(0, safeIdx));
}

/**
 * Pure zero-DOM Behavior Contract `@monok/carousel@1`.
 */
export function createCarouselMachine(initialProps: CarouselProps): CarouselMachine {
  const count = Math.max(0, Math.floor(initialProps.count));
  const loop = initialProps.loop ?? true;

  const project = (internal: CarouselInternalState, props: CarouselProps): CarouselSnapshot => {
    const pCount = Math.max(0, Math.floor(props.count));
    const pLoop = props.loop ?? true;
    const raw = props.index !== undefined ? props.index : internal.index;
    const idx = clampIndex(raw, pCount, pLoop);
    return {
      index: idx,
      count: pCount,
      loop: pLoop,
      canPrev: pCount > 1 && (pLoop || idx > 0),
      canNext: pCount > 1 && (pLoop || idx < pCount - 1),
    };
  };

  return createStoreMachine<CarouselInternalState, CarouselEvent, CarouselProps, CarouselSnapshot>({
    initialProps,
    initialState: {
      index: clampIndex(initialProps.index ?? initialProps.defaultIndex ?? 0, count, loop),
    },
    projectSnapshot: project,
    onPropsChange(state, _prev, next) {
      if (next.index === undefined) return state;
      const idx = clampIndex(next.index, Math.max(0, Math.floor(next.count)), next.loop ?? true);
      return idx === state.index ? state : { index: idx };
    },
    reduce(state, event, props, effects) {
      const snap = project(state, props);
      const commit = (targetRaw: number) => {
        const nextIdx = clampIndex(targetRaw, snap.count, snap.loop);
        if (nextIdx === snap.index) return state;
        effects.defer(() => props.onIndexChange?.(nextIdx));
        return props.index !== undefined ? state : { index: nextIdx };
      };

      switch (event.type) {
        case 'NEXT':
          return commit(snap.index + 1);
        case 'PREV':
          return commit(snap.index - 1);
        case 'GO_TO':
          return commit(event.index);
        case 'SWIPE_RELEASE': {
          const thresh = event.thresholdPx ?? 48;
          if (event.deltaX <= -thresh) return commit(snap.index + 1);
          if (event.deltaX >= thresh) return commit(snap.index - 1);
          return state;
        }
        default:
          return state;
      }
    },
  });
}
