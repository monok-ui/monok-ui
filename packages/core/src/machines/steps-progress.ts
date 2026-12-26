import { createStoreMachine, type Machine } from '../kernel.js';

/**
 * Zero-DOM ES2022 linear/non-linear StepsProgress FSM inspired by `@zag-js/steps`.
 * Tracks step index, completion state, and percentage cleanly without form coupling.
 */

export interface StepsProgressProps {
  count: number;
  defaultStep?: number;
  linear?: boolean;
  onStepChange?: (step: number) => void;
  onComplete?: () => void;
}

export interface StepsProgressSnapshot {
  count: number;
  step: number;
  percent: number;
  hasPrevStep: boolean;
  hasNextStep: boolean;
  isCompleted: boolean;
}

export type StepsProgressEvent =
  | { type: 'NEXT' }
  | { type: 'PREV' }
  | { type: 'GO_TO'; step: number }
  | { type: 'COMPLETE' }
  | { type: 'RESET' };

export type StepsProgressMachine = Machine<
  StepsProgressSnapshot,
  StepsProgressEvent,
  StepsProgressProps
>;

interface StepsProgressInternalState {
  step: number;
  maxReached: number;
  completed: boolean;
}

function safeCount(raw: number): number {
  if (!Number.isFinite(raw) || raw <= 0) return 1;
  return Math.floor(raw);
}

function clampStep(step: number, count: number): number {
  if (!Number.isFinite(step)) return 0;
  return Math.min(Math.max(0, count - 1), Math.max(0, Math.floor(step)));
}

export function createStepsProgressMachine(
  initialProps: StepsProgressProps
): StepsProgressMachine {
  const count = safeCount(initialProps.count);
  const start = clampStep(initialProps.defaultStep ?? 0, count);

  return createStoreMachine<
    StepsProgressInternalState,
    StepsProgressEvent,
    StepsProgressProps,
    StepsProgressSnapshot
  >({
    initialProps,
    initialState: { step: start, maxReached: start, completed: false },
    projectSnapshot(state, props) {
      const total = safeCount(props.count);
      const step = clampStep(state.step, total);
      const percent = state.completed
        ? 100
        : total <= 1
          ? 0
          : Math.round((step / (total - 1)) * 100);
      return {
        count: total,
        step,
        percent,
        hasPrevStep: step > 0,
        hasNextStep: step < total - 1,
        isCompleted: state.completed,
      };
    },
    reduce(state, event, props, effects) {
      const total = safeCount(props.count);
      const linear = props.linear ?? false;

      switch (event.type) {
        case 'NEXT': {
          if (state.step >= total - 1) {
            if (state.completed) return state;
            effects.defer(() => props.onComplete?.());
            return { ...state, completed: true };
          }
          const next = state.step + 1;
          effects.defer(() => props.onStepChange?.(next));
          return {
            step: next,
            maxReached: Math.max(state.maxReached, next),
            completed: false,
          };
        }
        case 'PREV': {
          if (state.step <= 0) return state;
          const prev = state.step - 1;
          effects.defer(() => props.onStepChange?.(prev));
          return { ...state, step: prev, completed: false };
        }
        case 'GO_TO': {
          const target = clampStep(event.step, total);
          if (linear && target > state.maxReached + 1) return state;
          if (target !== state.step) effects.defer(() => props.onStepChange?.(target));
          return {
            step: target,
            maxReached: Math.max(state.maxReached, target),
            completed: false,
          };
        }
        case 'COMPLETE':
          if (state.completed) return state;
          effects.defer(() => props.onComplete?.());
          return { ...state, step: total - 1, maxReached: total - 1, completed: true };
        case 'RESET':
          return { step: 0, maxReached: 0, completed: false };
      }
    },
  });
}
