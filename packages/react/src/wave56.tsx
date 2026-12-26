'use client';

import * as React from 'react';
import { createStepperNavMachine, type StepperNavItem } from '@monok-ui/core';
import { useMachine } from './use-machine.js';

export interface StepperNavBarProps {
  steps: readonly StepperNavItem[];
  initialIndex?: number;
  linear?: boolean;
  onStepChange?: (index: number, id: string) => void;
  className?: string;
}

export function StepperNavBar({
  steps,
  initialIndex = 0,
  linear = false,
  onStepChange,
  className,
}: StepperNavBarProps): React.ReactElement {
  const [snapshot, send] = useMachine(createStepperNavMachine, {
    steps,
    initialIndex,
    linear,
    onStepChange,
  });

  return (
    <nav aria-label="Steps" data-scope="stepper-nav" data-part="root" className={className}>
      {steps.map((step, index) => (
        <button
          key={step.id}
          type="button"
          data-part="step"
          disabled={step.disabled}
          aria-current={snapshot.currentIndex === index ? 'step' : undefined}
          onClick={() => send({ type: 'GO_TO', index })}
        >
          {step.label}
        </button>
      ))}
    </nav>
  );
}
