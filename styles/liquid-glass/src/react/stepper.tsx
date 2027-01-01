'use client';

import * as React from 'react';
import { connectStepper, type StepperOrientation } from '@monok-ui/dom';
import { toPartProps, partClass, useTheme } from './theme.js';
import { CheckIcon } from './icons.js';
import { isShown, mergePartProps } from '@monok-ui/adapters/react';

export type { StepperOrientation };

export interface StepperStep {
  /** Unique identifier for this step. */
  id: string;
  /** Short title shown beside or below the step marker. */
  label: React.ReactNode;
  /** Optional supporting line explaining the step. */
  description?: React.ReactNode;
}

export interface StepperProps extends Omit<React.HTMLAttributes<HTMLOListElement>, 'children'> {
  /** Ordered list of task steps to display. */
  steps: StepperStep[];
  /** Zero-based index of the active step. */
  current: number;
  /** Makes completed steps clickable buttons when provided. */
  onStepClick?: (index: number, step: StepperStep) => void;
  /** Layout direction for the step sequence. */
  orientation?: StepperOrientation;
}

export const Stepper = React.forwardRef<HTMLOListElement, StepperProps>(function Stepper(
  { steps, current, onStepClick, orientation = 'horizontal', 'aria-label': ariaLabel, className, style, ...rest },
  ref
) {
  const __mkTheme = useTheme();
  const { locale, messages } = useTheme();
  const parts = connectStepper({
    steps,
    current,
    orientation,
    label: ariaLabel ?? messages.stepperLabel,
    locale,
    statusLabels: {
      complete: messages.stepComplete,
      current: messages.stepCurrent,
      upcoming: messages.stepUpcoming,
    },
    onStepClick: onStepClick
      ? (index) => {
          const step = steps[index];
          if (step) onStepClick(index, step);
        }
      : undefined,
  });

  return (
    <ol
      {...mergePartProps(toPartProps(parts.root, __mkTheme), { ...rest, className })}
      
      style={style}
      ref={ref}
    >
      {steps.map((step, index) => {
        const sp = parts.getStep(index);
        const body = (
          <>
            <span {...toPartProps(sp.indicator)}>
              {sp.state === 'complete' ? <CheckIcon /> : sp.numberText}
            </span>
            <span {...toPartProps(sp.content)}>
              <span {...toPartProps(sp.label)}>
                {step.label}
                <span {...toPartProps(sp.status)}>{`, ${sp.statusText}`}</span>
              </span>
              {isShown(step.description) ? (
                <span {...toPartProps(sp.description)}>{step.description}</span>
              ) : null}
            </span>
          </>
        );

        return (
          <li key={step.id} {...toPartProps(sp.item)}>
            {sp.interactive ? (
              <button {...toPartProps(sp.step)}>{body}</button>
            ) : (
              <div {...toPartProps(sp.step)}>{body}</div>
            )}
            {sp.showConnector ? <span {...toPartProps(sp.connector)} /> : null}
          </li>
        );
      })}
    </ol>
  );
});
