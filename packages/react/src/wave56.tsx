'use client';

import * as React from 'react';
import { createStepperNavMachine, type StepperNavItem } from '@monok-ui/core';
import { useMachine } from './use-machine.js';

export interface DeepLinkPreviewBadgeProps {
  scheme: string;
  path: string;
  isValid: boolean;
  rejectionReason?: string | null;
  className?: string;
}

export function DeepLinkPreviewBadge({
  scheme,
  path,
  isValid,
  rejectionReason,
  className,
}: DeepLinkPreviewBadgeProps): React.ReactElement {
  return (
    <span
      data-scope="deeplink-badge"
      data-part="root"
      data-valid={isValid ? 'true' : 'false'}
      className={className}
    >
      {isValid ? `${scheme}://${path}` : `Blocked (${rejectionReason ?? 'invalid'})`}
    </span>
  );
}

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
