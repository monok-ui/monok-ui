import { createStoreMachine, type Machine } from '../kernel.js';

export type WizardStepStatus = 'pending' | 'active' | 'completed' | 'error' | 'disabled';

export interface WizardStepSpec {
  id: string;
  label: string;
  disabled?: boolean;
  optional?: boolean;
}

export interface WizardProps {
  steps: WizardStepSpec[];
  defaultStepIndex?: number;
  linear?: boolean;
  /** Optional step validator called before advancing from `stepId`; return error message or null. */
  validateStep?: (stepId: string) => string | null;
  onStepChange?: (index: number, stepId: string) => void;
  onComplete?: () => void;
}

interface WizardInternalState {
  currentIndex: number;
  completedIds: string[];
  errors: Record<string, string>;
  completed: boolean;
  cachedKey: string;
  cachedItems: WizardStepView[];
}

export interface WizardStepView {
  id: string;
  label: string;
  index: number;
  optional: boolean;
  status: WizardStepStatus;
  error: string | null;
}

export interface WizardSnapshot {
  currentIndex: number;
  currentStepId: string;
  totalSteps: number;
  progressPercent: number;
  canPrev: boolean;
  canNext: boolean;
  isLastStep: boolean;
  completed: boolean;
  steps: WizardStepView[];
}

export type WizardEvent =
  | { type: 'NEXT' }
  | { type: 'PREV' }
  | { type: 'JUMP'; index: number }
  | { type: 'SET_ERROR'; stepId: string; message: string | null }
  | { type: 'RESET' };

export type WizardMachine = Machine<WizardSnapshot, WizardEvent, WizardProps>;

function computeViews(state: WizardInternalState, props: WizardProps): WizardStepView[] {
  const completedSet = new Set(state.completedIds);
  return props.steps.map((step, index) => {
    let status: WizardStepStatus = 'pending';
    if (step.disabled) status = 'disabled';
    else if (state.errors[step.id]) status = 'error';
    else if (index === state.currentIndex && !state.completed) status = 'active';
    else if (completedSet.has(step.id)) status = 'completed';
    return {
      id: step.id,
      label: step.label,
      index,
      optional: Boolean(step.optional),
      status,
      error: state.errors[step.id] ?? null,
    };
  });
}

export function createWizardMachine(initialProps: WizardProps): WizardMachine {
  const maxIndex = Math.max(0, initialProps.steps.length - 1);
  const startIndex = Math.min(Math.max(0, initialProps.defaultStepIndex ?? 0), maxIndex);

  const project = (state: WizardInternalState, props: WizardProps): WizardSnapshot => {
    const total = props.steps.length;
    const safeIdx = total > 0 ? Math.min(Math.max(0, state.currentIndex), total - 1) : 0;
    const key = JSON.stringify({
      steps: props.steps,
      idx: safeIdx,
      done: state.completedIds,
      err: state.errors,
      fin: state.completed,
    });
    if (state.cachedKey !== key) {
      state.cachedKey = key;
      state.cachedItems = computeViews({ ...state, currentIndex: safeIdx }, props);
    }
    const progressPercent =
      total === 0 ? 0 : state.completed ? 100 : Math.round(((safeIdx + 1) / total) * 100);
    return {
      currentIndex: safeIdx,
      currentStepId: props.steps[safeIdx]?.id ?? '',
      totalSteps: total,
      progressPercent,
      canPrev: safeIdx > 0,
      canNext: total > 0 && !state.completed,
      isLastStep: total > 0 && safeIdx === total - 1,
      completed: state.completed,
      steps: state.cachedItems,
    };
  };

  return createStoreMachine<WizardInternalState, WizardEvent, WizardProps, WizardSnapshot>({
    initialProps,
    initialState: {
      currentIndex: startIndex,
      completedIds: [],
      errors: {},
      completed: false,
      cachedKey: '',
      cachedItems: [],
    },
    projectSnapshot: project,
    reduce(state, event, props, effects) {
      const total = props.steps.length;
      if (total === 0) return state;

      if (event.type === 'RESET') {
        return {
          ...state,
          currentIndex: 0,
          completedIds: [],
          errors: {},
          completed: false,
          cachedKey: '',
        };
      }

      if (event.type === 'SET_ERROR') {
        const nextErrors = { ...state.errors };
        if (event.message) nextErrors[event.stepId] = event.message;
        else delete nextErrors[event.stepId];
        return { ...state, errors: nextErrors, cachedKey: '' };
      }

      if (event.type === 'PREV') {
        if (state.currentIndex <= 0) return state;
        let target = state.currentIndex - 1;
        while (target > 0 && props.steps[target]?.disabled) target -= 1;
        if (props.steps[target]?.disabled) return state;
        const targetId = props.steps[target]?.id ?? '';
        effects.defer(() => props.onStepChange?.(target, targetId));
        return { ...state, currentIndex: target, completed: false, cachedKey: '' };
      }

      if (event.type === 'NEXT') {
        const current = props.steps[state.currentIndex];
        if (!current) return state;
        const errorMsg = props.validateStep ? props.validateStep(current.id) : null;
        if (errorMsg) {
          return {
            ...state,
            errors: { ...state.errors, [current.id]: errorMsg },
            cachedKey: '',
          };
        }

        const nextErrors = { ...state.errors };
        delete nextErrors[current.id];
        const nextCompleted = state.completedIds.includes(current.id)
          ? state.completedIds
          : [...state.completedIds, current.id];

        let target = state.currentIndex + 1;
        while (target < total && props.steps[target]?.disabled) target += 1;

        if (target >= total) {
          effects.defer(() => props.onComplete?.());
          return {
            ...state,
            completedIds: nextCompleted,
            errors: nextErrors,
            completed: true,
            cachedKey: '',
          };
        }

        const targetId = props.steps[target]?.id ?? '';
        effects.defer(() => props.onStepChange?.(target, targetId));
        return {
          ...state,
          currentIndex: target,
          completedIds: nextCompleted,
          errors: nextErrors,
          completed: false,
          cachedKey: '',
        };
      }

      if (event.type === 'JUMP') {
        const target = Math.min(Math.max(0, event.index), total - 1);
        const step = props.steps[target];
        if (!step || step.disabled) return state;
        if (target === state.currentIndex) return state;
        if (props.linear && target > state.currentIndex) {
          const canJump = props.steps
            .slice(0, target)
            .every((s) => s.disabled || s.optional || state.completedIds.includes(s.id));
          if (!canJump) return state;
        }
        effects.defer(() => props.onStepChange?.(target, step.id));
        return { ...state, currentIndex: target, completed: false, cachedKey: '' };
      }

      return state;
    },
  });
}
