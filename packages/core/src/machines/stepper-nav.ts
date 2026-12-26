import { createStoreMachine, type Machine } from '../kernel.js';

/**
 * Zero-DOM ES2022 StepperNav controller tracking discrete navigation steps,
 * visited steps, optional linear locking, and progress percentage.
 */

export interface StepperNavItem {
  readonly id: string;
  readonly label: string;
  readonly disabled?: boolean;
}

export interface StepperNavProps {
  steps: readonly StepperNavItem[];
  initialIndex?: number;
  linear?: boolean;
  onStepChange?: (index: number, id: string) => void;
}

export interface StepperNavSnapshot {
  currentIndex: number;
  currentId: string | null;
  stepCount: number;
  canPrev: boolean;
  canNext: boolean;
  progressPercent: number;
}

export type StepperNavEvent =
  | { type: 'NEXT' }
  | { type: 'PREV' }
  | { type: 'GO_TO'; index: number };

export type StepperNavMachine = Machine<StepperNavSnapshot, StepperNavEvent, StepperNavProps>;

interface StepperNavState {
  steps: readonly StepperNavItem[];
  currentIndex: number;
  maxReachedIndex: number;
}

export function createStepperNavMachine(initialProps: StepperNavProps): StepperNavMachine {
  const clampIdx = (raw: number | undefined, len: number): number => {
    if (len <= 0) return 0;
    if (raw === undefined || !Number.isFinite(raw)) return 0;
    return Math.min(len - 1, Math.max(0, Math.floor(raw)));
  };
  const start = clampIdx(initialProps.initialIndex, initialProps.steps.length);

  return createStoreMachine<
    StepperNavState,
    StepperNavEvent,
    StepperNavProps,
    StepperNavSnapshot
  >({
    initialProps,
    initialState: {
      steps: initialProps.steps,
      currentIndex: start,
      maxReachedIndex: start,
    },
    projectSnapshot(state) {
      const count = state.steps.length;
      const pct = count <= 1 ? (count === 1 ? 100 : 0) : Math.round((state.currentIndex / (count - 1)) * 100);
      return {
        currentIndex: state.currentIndex,
        currentId: state.steps[state.currentIndex]?.id ?? null,
        stepCount: count,
        canPrev: state.currentIndex > 0,
        canNext: state.currentIndex < count - 1,
        progressPercent: pct,
      };
    },
    reduce(state, event, props, effects) {
      const len = state.steps.length;
      if (len === 0) return state;

      const tryMove = (target: number): StepperNavState => {
        const clamped = clampIdx(target, len);
        if (clamped === state.currentIndex) return state;
        const item = state.steps[clamped];
        if (!item || item.disabled) return state;
        if (props.linear && clamped > state.maxReachedIndex + 1) return state;
        effects.defer(() => props.onStepChange?.(clamped, item.id));
        return {
          ...state,
          currentIndex: clamped,
          maxReachedIndex: Math.max(state.maxReachedIndex, clamped),
        };
      };

      switch (event.type) {
        case 'NEXT':
          return tryMove(state.currentIndex + 1);
        case 'PREV':
          return tryMove(state.currentIndex - 1);
        case 'GO_TO':
          return tryMove(event.index);
      }
    },
  });
}
