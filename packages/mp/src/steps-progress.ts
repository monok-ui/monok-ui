export type MpStepsProgressItemState = 'done' | 'current' | 'upcoming';

export interface MpStepsProgressOptions {
  count: number;
  defaultStep?: number;
  linear?: boolean;
  onStepChange?: (step: number) => void;
  onComplete?: () => void;
}

export interface MpStepsProgressSnapshot {
  count: number;
  step: number;
  maxReached: number;
  percent: number;
  hasPrevStep: boolean;
  hasNextStep: boolean;
  isCompleted: boolean;
  linear: boolean;
  states: readonly MpStepsProgressItemState[];
}

export interface MpStepsProgressModel {
  getSnapshot(): MpStepsProgressSnapshot;
  subscribe(listener: (snapshot: MpStepsProgressSnapshot) => void): () => void;
  next(): boolean;
  prev(): boolean;
  goTo(step: number): boolean;
  complete(): boolean;
  reset(): boolean;
  setCount(nextCount: number): boolean;
  setLinear(nextLinear: boolean): boolean;
}

function safeCount(raw: number): number {
  if (!Number.isFinite(raw) || raw <= 0) return 1;
  return Math.floor(raw);
}

function clampStep(step: number, count: number): number {
  if (!Number.isFinite(step)) return 0;
  return Math.min(Math.max(0, count - 1), Math.max(0, Math.floor(step)));
}

function computeStates(
  count: number,
  step: number,
  completed: boolean
): readonly MpStepsProgressItemState[] {
  const states: MpStepsProgressItemState[] = [];
  for (let idx = 0; idx < count; idx += 1) {
    if (completed || idx < step) {
      states.push('done');
    } else if (idx === step) {
      states.push('current');
    } else {
      states.push('upcoming');
    }
  }
  return states;
}

/**
 * Pure zero-DOM ES2022 linear/non-linear StepsProgress controller safe for
 * uni-app and WeChat Mini-Program runtimes.
 */
export function createMpStepsProgressModel(
  options: MpStepsProgressOptions
): MpStepsProgressModel {
  let count = safeCount(options.count);
  let step = clampStep(options.defaultStep ?? 0, count);
  let maxReached = step;
  let completed = false;
  let linear = Boolean(options.linear);
  const listeners = new Set<(snapshot: MpStepsProgressSnapshot) => void>();

  const getSnapshot = (): MpStepsProgressSnapshot => {
    const percent = completed
      ? 100
      : count <= 1
        ? 0
        : Math.round((step / (count - 1)) * 100);
    return {
      count,
      step,
      maxReached,
      percent,
      hasPrevStep: step > 0,
      hasNextStep: step < count - 1,
      isCompleted: completed,
      linear,
      states: computeStates(count, step, completed),
    };
  };

  const emit = (): void => {
    const snap = getSnapshot();
    for (const listener of Array.from(listeners)) {
      listener(snap);
    }
  };

  return {
    getSnapshot,
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    next() {
      if (step >= count - 1) {
        if (completed) return false;
        completed = true;
        options.onComplete?.();
        emit();
        return true;
      }
      step += 1;
      maxReached = Math.max(maxReached, step);
      completed = false;
      options.onStepChange?.(step);
      emit();
      return true;
    },
    prev() {
      if (step <= 0) return false;
      step -= 1;
      completed = false;
      options.onStepChange?.(step);
      emit();
      return true;
    },
    goTo(targetRaw) {
      if (!Number.isFinite(targetRaw)) return false;
      const target = clampStep(targetRaw, count);
      if (linear && target > maxReached + 1) return false;
      if (target === step && !completed) return false;
      const changed = target !== step;
      step = target;
      maxReached = Math.max(maxReached, target);
      completed = false;
      if (changed) {
        options.onStepChange?.(target);
      }
      emit();
      return true;
    },
    complete() {
      if (completed) return false;
      step = count - 1;
      maxReached = count - 1;
      completed = true;
      options.onComplete?.();
      emit();
      return true;
    },
    reset() {
      if (step === 0 && maxReached === 0 && !completed) return false;
      step = 0;
      maxReached = 0;
      completed = false;
      emit();
      return true;
    },
    setCount(nextRaw) {
      const normalized = safeCount(nextRaw);
      if (normalized === count) return false;
      count = normalized;
      step = clampStep(step, count);
      maxReached = clampStep(maxReached, count);
      emit();
      return true;
    },
    setLinear(nextLinear) {
      const normalized = Boolean(nextLinear);
      if (normalized === linear) return false;
      linear = normalized;
      emit();
      return true;
    },
  };
}
