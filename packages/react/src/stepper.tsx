'use client';

import * as React from 'react';
import { connectStepper, toReactProps, type StepperOrientation } from '@monok-ui/dom';
import { useMonokI18n } from './i18n.js';
import { CheckIcon } from './internal/icons.js';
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
  const { locale, messages } = useMonokI18n();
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
      {...mergePartProps(toReactProps(parts.root), rest)}
      className={className}
      style={style}
      ref={ref}
    >
      {steps.map((step, index) => {
        const sp = parts.getStep(index);
        const body = (
          <>
            <span {...toReactProps(sp.indicator)}>
              {sp.state === 'complete' ? <CheckIcon /> : sp.numberText}
            </span>
            <span {...toReactProps(sp.content)}>
              <span {...toReactProps(sp.label)}>
                {step.label}
                <span {...toReactProps(sp.status)}>{`, ${sp.statusText}`}</span>
              </span>
              {isShown(step.description) ? (
                <span {...toReactProps(sp.description)}>{step.description}</span>
              ) : null}
            </span>
          </>
        );

        return (
          <li key={step.id} {...toReactProps(sp.item)}>
            {sp.interactive ? (
              <button {...toReactProps(sp.step)}>{body}</button>
            ) : (
              <div {...toReactProps(sp.step)}>{body}</div>
            )}
            {sp.showConnector ? <span {...toReactProps(sp.connector)} /> : null}
          </li>
        );
      })}
    </ol>
  );
});
