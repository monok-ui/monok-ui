export type MpWizardStepStatus = 'pending' | 'active' | 'completed' | 'error' | 'disabled';

export interface MpWizardStep {
  id: string;
  label: string;
  description?: string;
  disabled?: boolean;
  optional?: boolean;
}

export interface MpWizardStepView {
  id: string;
  label: string;
  index: number;
  optional: boolean;
  status: MpWizardStepStatus;
  error: string | null;
}

export interface MpWizardSnapshot {
  currentIndex: number;
  currentStepId: string;
  totalSteps: number;
  progressPercent: number;
  canPrev: boolean;
  canNext: boolean;
  isLastStep: boolean;
  completed: boolean;
  steps: MpWizardStepView[];
}

export interface MpWizardOptions {
  steps: readonly MpWizardStep[];
  defaultStepIndex?: number;
  /** When true, `goTo()` blocks jumping ahead past incomplete required steps. */
  linear?: boolean;
  /** Optional step validator run on `next()`; return error string to block, or null/undefined to allow. */
  validateStep?: (stepId: string, index: number) => string | null | undefined;
  onStepChange?: (index: number, stepId: string, previousIndex: number) => void;
  onError?: (stepId: string, message: string) => void;
  onComplete?: () => void;
}

export interface MpWizardModel {
  getSnapshot(): MpWizardSnapshot;
  subscribe(listener: (snapshot: MpWizardSnapshot) => void): () => void;
  next(): boolean;
  prev(): boolean;
  goTo(targetIndex: number): boolean;
  setError(stepId: string, message: string | null): void;
  clearError(stepId: string): void;
  reset(): void;
}

function findInitialEnabledIndex(steps: readonly MpWizardStep[], preferred: number): number {
  if (steps.length === 0) return 0;
  const clamped = Number.isFinite(preferred)
    ? Math.max(0, Math.min(steps.length - 1, Math.trunc(preferred)))
    : 0;
  if (!steps[clamped]?.disabled) return clamped;

  for (let i = clamped + 1; i < steps.length; i += 1) {
    if (!steps[i]?.disabled) return i;
  }
  for (let i = clamped - 1; i >= 0; i -= 1) {
    if (!steps[i]?.disabled) return i;
  }
  return clamped;
}

function findAdjacentEnabledIndex(
  steps: readonly MpWizardStep[],
  fromIndex: number,
  direction: -1 | 1
): number | null {
  let idx = fromIndex + direction;
  while (idx >= 0 && idx < steps.length) {
    if (!steps[idx]?.disabled) return idx;
    idx += direction;
  }
  return null;
}

/**
 * Pure zero-DOM ES2022 multi-step wizard model for uni-app & Mini-Programs.
 * Supports step validation gating, disabled step skipping, linear jump guarding,
 * `progressPercent`, subscriptions, and `reset()`.
 */
export function createMpWizardModel(options: MpWizardOptions): MpWizardModel {
  const steps: MpWizardStep[] = options.steps.map((step) => ({ ...step }));
  const linear = Boolean(options.linear);
  const listeners = new Set<(snapshot: MpWizardSnapshot) => void>();

  let currentIndex = findInitialEnabledIndex(steps, options.defaultStepIndex ?? 0);
  let completedIds: string[] = [];
  let errors: Record<string, string> = {};
  let completed = false;

  const buildSnapshot = (): MpWizardSnapshot => {
    const totalSteps = steps.length;
    const completedSet = new Set(completedIds);
    const stepViews: MpWizardStepView[] = steps.map((step, index) => {
      let status: MpWizardStepStatus = 'pending';
      if (step.disabled) status = 'disabled';
      else if (errors[step.id]) status = 'error';
      else if (index === currentIndex && !completed) status = 'active';
      else if (completedSet.has(step.id)) status = 'completed';

      return {
        id: step.id,
        label: step.label,
        index,
        optional: Boolean(step.optional),
        status,
        error: errors[step.id] ?? null,
      };
    });

    const progressPercent =
      totalSteps === 0 ? 0 : completed ? 100 : Math.round(((currentIndex + 1) / totalSteps) * 100);
    const canPrev = totalSteps > 0 && findAdjacentEnabledIndex(steps, currentIndex, -1) !== null;
    const canNext = totalSteps > 0 && !completed && !steps[currentIndex]?.disabled;
    const isLastStep = totalSteps > 0 && findAdjacentEnabledIndex(steps, currentIndex, 1) === null;

    return {
      currentIndex,
      currentStepId: steps[currentIndex]?.id ?? '',
      totalSteps,
      progressPercent,
      canPrev,
      canNext,
      isLastStep,
      completed,
      steps: stepViews,
    };
  };

  const notify = (): void => {
    const snapshot = buildSnapshot();
    for (const listener of Array.from(listeners)) {
      listener(snapshot);
    }
  };

  return {
    getSnapshot: buildSnapshot,

    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },

    next() {
      if (steps.length === 0 || completed) return false;
      const current = steps[currentIndex];
      if (!current || current.disabled) return false;

      const validationError = options.validateStep?.(current.id, currentIndex) ?? null;
      if (validationError) {
        errors = { ...errors, [current.id]: validationError };
        notify();
        options.onError?.(current.id, validationError);
        return false;
      }

      if (errors[current.id]) {
        const nextErrors = { ...errors };
        delete nextErrors[current.id];
        errors = nextErrors;
      }

      if (!completedIds.includes(current.id)) {
        completedIds = [...completedIds, current.id];
      }

      const target = findAdjacentEnabledIndex(steps, currentIndex, 1);
      if (target === null) {
        completed = true;
        notify();
        options.onComplete?.();
        return true;
      }

      const previousIndex = currentIndex;
      currentIndex = target;
      completed = false;
      notify();
      options.onStepChange?.(currentIndex, steps[currentIndex]!.id, previousIndex);
      return true;
    },

    prev() {
      if (steps.length === 0) return false;
      const target = findAdjacentEnabledIndex(steps, currentIndex, -1);
      if (target === null) return false;

      const previousIndex = currentIndex;
      currentIndex = target;
      completed = false;
      notify();
      options.onStepChange?.(currentIndex, steps[currentIndex]!.id, previousIndex);
      return true;
    },

    goTo(targetIndex) {
      if (steps.length === 0 || !Number.isFinite(targetIndex)) return false;
      const target = Math.trunc(targetIndex);
      if (target < 0 || target >= steps.length) return false;

      const targetStep = steps[target];
      if (!targetStep || targetStep.disabled || target === currentIndex) return false;

      if (linear && target > currentIndex) {
        const completedSet = new Set(completedIds);
        const canJump = steps
          .slice(0, target)
          .every((step) => step.disabled || step.optional || completedSet.has(step.id));
        if (!canJump) return false;
      }

      const previousIndex = currentIndex;
      currentIndex = target;
      completed = false;
      notify();
      options.onStepChange?.(currentIndex, targetStep.id, previousIndex);
      return true;
    },

    setError(stepId, message) {
      if (message) {
        if (errors[stepId] === message) return;
        errors = { ...errors, [stepId]: message };
      } else {
        if (!(stepId in errors)) return;
        const nextErrors = { ...errors };
        delete nextErrors[stepId];
        errors = nextErrors;
      }
      notify();
    },

    clearError(stepId) {
      if (!(stepId in errors)) return;
      const nextErrors = { ...errors };
      delete nextErrors[stepId];
      errors = nextErrors;
      notify();
    },

    reset() {
      currentIndex = findInitialEnabledIndex(steps, 0);
      completedIds = [];
      errors = {};
      completed = false;
      notify();
    },
  };
}
