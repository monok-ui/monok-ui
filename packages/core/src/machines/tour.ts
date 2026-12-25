import { createStoreMachine, type Machine } from '../kernel.js';

export interface TourStepSpec {
  id: string;
  title: string;
  description: string;
  targetSelector?: string;
}

export interface TourProps {
  steps: TourStepSpec[];
  open?: boolean;
  defaultOpen?: boolean;
  defaultStep?: number;
  onFinish?: () => void;
  onSkip?: () => void;
  onStepChange?: (stepIndex: number, step: TourStepSpec | null) => void;
}

interface TourInternalState {
  open: boolean;
  stepIndex: number;
}

export interface TourSnapshot {
  open: boolean;
  stepIndex: number;
  totalSteps: number;
  currentStep: TourStepSpec | null;
  isFirst: boolean;
  isLast: boolean;
}

export type TourEvent =
  | { type: 'START' }
  | { type: 'NEXT' }
  | { type: 'PREV' }
  | { type: 'GO_TO'; index: number }
  | { type: 'SKIP' }
  | { type: 'CLOSE' };

export type TourMachine = Machine<TourSnapshot, TourEvent, TourProps>;

/**
 * Pure zero-DOM Behavior Contract `@monok/tour@1` (AntD / SaaS onboarding walkthrough).
 */
export function createTourMachine(initialProps: TourProps): TourMachine {
  const project = (internal: TourInternalState, props: TourProps): TourSnapshot => {
    const total = props.steps.length;
    const clamped = total > 0 ? Math.min(total - 1, Math.max(0, internal.stepIndex)) : 0;
    const open = props.open !== undefined ? props.open : internal.open;
    return {
      open: open && total > 0,
      stepIndex: clamped,
      totalSteps: total,
      currentStep: total > 0 ? props.steps[clamped] ?? null : null,
      isFirst: clamped === 0,
      isLast: total > 0 && clamped === total - 1,
    };
  };

  return createStoreMachine<TourInternalState, TourEvent, TourProps, TourSnapshot>({
    initialProps,
    initialState: {
      open: initialProps.open ?? initialProps.defaultOpen ?? false,
      stepIndex: initialProps.defaultStep ?? 0,
    },
    projectSnapshot: project,
    reduce(state, event, props, effects) {
      const snap = project(state, props);
      const total = props.steps.length;
      if (total === 0) return state;

      switch (event.type) {
        case 'START':
          effects.defer(() => props.onStepChange?.(0, props.steps[0] ?? null));
          return { open: true, stepIndex: 0 };
        case 'NEXT': {
          if (snap.isLast) {
            effects.defer(() => props.onFinish?.());
            return { ...state, open: false };
          }
          const nextIdx = snap.stepIndex + 1;
          effects.defer(() => props.onStepChange?.(nextIdx, props.steps[nextIdx] ?? null));
          return { ...state, stepIndex: nextIdx };
        }
        case 'PREV': {
          if (snap.isFirst) return state;
          const prevIdx = snap.stepIndex - 1;
          effects.defer(() => props.onStepChange?.(prevIdx, props.steps[prevIdx] ?? null));
          return { ...state, stepIndex: prevIdx };
        }
        case 'GO_TO': {
          const idx = Math.min(total - 1, Math.max(0, event.index));
          effects.defer(() => props.onStepChange?.(idx, props.steps[idx] ?? null));
          return { ...state, stepIndex: idx };
        }
        case 'SKIP':
          effects.defer(() => props.onSkip?.());
          return { ...state, open: false };
        case 'CLOSE':
          return { ...state, open: false };
        default:
          return state;
      }
    },
  });
}
