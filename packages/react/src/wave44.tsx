'use client';

import * as React from 'react';
import {
  createConfirmQueueMachine,
  createStepperFormMachine,
  type ConfirmQueueItem,
  type ConfirmQueueProps,
  type StepperFormProps,
} from '@monok-ui/core';
import { useMachine } from './use-machine.js';

export interface ConfirmQueueHostProps extends ConfirmQueueProps {
  items?: readonly ConfirmQueueItem[];
  className?: string;
}

/**
 * Serialized FIFO `ConfirmQueueHost` rendering at most one blocking confirmation at a time.
 */
export function ConfirmQueueHost({
  items = [],
  className,
  ...machineProps
}: ConfirmQueueHostProps): React.ReactElement | null {
  const [snapshot, send] = useMachine(createConfirmQueueMachine, machineProps);

  React.useEffect(() => {
    for (const item of items) {
      send({ type: 'ENQUEUE', item });
    }
  }, [items, send]);

  if (!snapshot.active) return null;
  const active = snapshot.active;

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-label={active.title}
      data-scope="confirm-queue"
      data-part="root"
      className={className}
    >
      <h3 data-part="title">{active.title}</h3>
      {active.description ? <p data-part="description">{active.description}</p> : null}
      <div data-part="actions">
        <button type="button" data-part="cancel" onClick={() => send({ type: 'CANCEL' })}>
          {active.cancelLabel ?? 'Cancel'}
        </button>
        <button
          type="button"
          data-part="confirm"
          data-destructive={active.destructive ? 'true' : undefined}
          onClick={() => send({ type: 'CONFIRM' })}
        >
          {active.confirmLabel ?? 'Confirm'}
        </button>
      </div>
    </div>
  );
}

export interface StepperFormComponentProps extends StepperFormProps {
  className?: string;
}

/**
 * Stateful multi-step `StepperForm` with linear validation guards and visited progress tracking.
 */
export function StepperForm({
  className,
  ...machineProps
}: StepperFormComponentProps): React.ReactElement {
  const [snapshot, send] = useMachine(createStepperFormMachine, machineProps);

  return (
    <section data-scope="stepper-form" data-part="root" className={className}>
      <ol data-part="steps">
        {snapshot.steps.map((step, idx) => (
          <li
            key={step.id}
            data-part="step"
            data-state={
              idx < snapshot.currentIndex
                ? 'done'
                : idx === snapshot.currentIndex
                  ? 'active'
                  : 'pending'
            }
          >
            <button
              type="button"
              aria-current={idx === snapshot.currentIndex ? 'step' : undefined}
              onClick={() => send({ type: 'GO_TO', index: idx })}
            >
              {step.title}
            </button>
          </li>
        ))}
      </ol>
      <div data-part="footer">
        <button type="button" disabled={!snapshot.canPrev} onClick={() => send({ type: 'PREV' })}>
          Back
        </button>
        {snapshot.currentIndex < snapshot.steps.length - 1 ? (
          <button type="button" disabled={!snapshot.canNext} onClick={() => send({ type: 'NEXT' })}>
            Next
          </button>
        ) : (
          <button type="button" onClick={() => send({ type: 'COMPLETE' })}>
            Complete
          </button>
        )}
      </div>
    </section>
  );
}
