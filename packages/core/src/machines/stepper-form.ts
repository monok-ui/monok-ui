import { createStoreMachine, type Machine } from '../kernel.js';

/**
 * Zero-DOM ES2022 multi-step StepperForm controller tracking step validity,
 * dirty steps, and furthest visited index without coupling to any form library.
 */

export interface StepperFormStep {
  readonly id: string;
  readonly title: string;
  readonly valid?: boolean;
  readonly optional?: boolean;
}

export interface StepperFormProps {
  steps: readonly StepperFormStep[];
  defaultIndex?: number;
  linear?: boolean;
  onStepChange?: (index: number, stepId: string) => void;
  onComplete?: () => void;
}

export interface StepperFormSnapshot {
  steps: readonly StepperFormStep[];
  currentIndex: number;
  currentStep: StepperFormStep | null;
  furthestVisitedIndex: number;
  dirtyStepIds: readonly string[];
  canPrev: boolean;
  canNext: boolean;
  isComplete: boolean;
}

export type StepperFormEvent =
  | { type: 'NEXT' }
  | { type: 'PREV' }
  | { type: 'GO_TO'; index: number }
  | { type: 'MARK_DIRTY'; stepId: string }
  | { type: 'SET_VALID'; stepId: string; valid: boolean }
  | { type: 'COMPLETE' }
  | { type: 'RESET' };

export type StepperFormMachine = Machine<
  StepperFormSnapshot,
  StepperFormEvent,
  StepperFormProps
>;

interface StepperFormInternalState {
  steps: readonly StepperFormStep[];
  currentIndex: number;
  furthestVisitedIndex: number;
  dirtyStepIds: readonly string[];
  isComplete: boolean;
}

export function createStepperFormMachine(
  initialProps: StepperFormProps
): StepperFormMachine {
  const maxIdx = Math.max(0, initialProps.steps.length - 1);
  const rawStart = initialProps.defaultIndex ?? 0;
  const startIdx = Number.isFinite(rawStart)
    ? Math.min(maxIdx, Math.max(0, Math.floor(rawStart)))
    : 0;

  return createStoreMachine<
    StepperFormInternalState,
    StepperFormEvent,
    StepperFormProps,
    StepperFormSnapshot
  >({
    initialProps,
    initialState: {
      steps: initialProps.steps,
      currentIndex: startIdx,
      furthestVisitedIndex: startIdx,
      dirtyStepIds: [],
      isComplete: false,
    },
    projectSnapshot(state, props) {
      const current = state.steps[state.currentIndex] ?? null;
      const stepValid = current ? (current.valid ?? true) || Boolean(current.optional) : false;
      const linear = props.linear ?? true;
      return {
        steps: state.steps,
        currentIndex: state.currentIndex,
        currentStep: current,
        furthestVisitedIndex: state.furthestVisitedIndex,
        dirtyStepIds: state.dirtyStepIds,
        canPrev: state.currentIndex > 0,
        canNext: state.currentIndex < state.steps.length - 1 && (!linear || stepValid),
        isComplete: state.isComplete,
      };
    },
    reduce(state, event, props, effects) {
      const linear = props.linear ?? true;
      const lastIdx = Math.max(0, state.steps.length - 1);
      const current = state.steps[state.currentIndex];
      const currentOk = current ? (current.valid ?? true) || Boolean(current.optional) : false;

      switch (event.type) {
        case 'NEXT': {
          if (state.currentIndex >= lastIdx) return state;
          if (linear && !currentOk) return state;
          const nextIdx = state.currentIndex + 1;
          const nextStep = state.steps[nextIdx];
          if (nextStep) effects.defer(() => props.onStepChange?.(nextIdx, nextStep.id));
          return {
            ...state,
            currentIndex: nextIdx,
            furthestVisitedIndex: Math.max(state.furthestVisitedIndex, nextIdx),
          };
        }
        case 'PREV': {
          if (state.currentIndex <= 0) return state;
          const prevIdx = state.currentIndex - 1;
          const prevStep = state.steps[prevIdx];
          if (prevStep) effects.defer(() => props.onStepChange?.(prevIdx, prevStep.id));
          return { ...state, currentIndex: prevIdx, isComplete: false };
        }
        case 'GO_TO': {
          if (!Number.isFinite(event.index)) return state;
          const target = Math.min(lastIdx, Math.max(0, Math.floor(event.index)));
          if (linear && target > state.furthestVisitedIndex + 1) return state;
          if (linear && target > state.currentIndex && !currentOk) return state;
          const step = state.steps[target];
          if (step && target !== state.currentIndex) {
            effects.defer(() => props.onStepChange?.(target, step.id));
          }
          return {
            ...state,
            currentIndex: target,
            furthestVisitedIndex: Math.max(state.furthestVisitedIndex, target),
          };
        }
        case 'MARK_DIRTY': {
          if (state.dirtyStepIds.includes(event.stepId)) return state;
          return { ...state, dirtyStepIds: [...state.dirtyStepIds, event.stepId] };
        }
        case 'SET_VALID': {
          const steps = state.steps.map((step) =>
            step.id === event.stepId ? { ...step, valid: event.valid } : step
          );
          return { ...state, steps };
        }
        case 'COMPLETE': {
          const allOk = state.steps.every((s) => (s.valid ?? true) || Boolean(s.optional));
          if (linear && !allOk) return state;
          effects.defer(() => props.onComplete?.());
          return { ...state, isComplete: true };
        }
        case 'RESET':
          return {
            steps: props.steps,
            currentIndex: 0,
            furthestVisitedIndex: 0,
            dirtyStepIds: [],
            isComplete: false,
          };
      }
    },
  });
}
