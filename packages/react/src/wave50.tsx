'use client';

import * as React from 'react';
import {
  createCopyFeedbackMachine,
  createStepsProgressMachine,
  type CopyFeedbackProps,
  type StepsProgressProps,
} from '@monok-ui/core';
import { useMachine } from './use-machine.js';

export interface CopyFeedbackComponentProps extends CopyFeedbackProps {
  idleLabel?: string;
  copiedLabel?: string;
  className?: string;
}

/**
 * Stateful copy-feedback trigger (`idle -> copied | error`) backed by `@monok-ui/core`.
 */
export function CopyFeedback({
  idleLabel = 'Copy',
  copiedLabel = 'Copied',
  className,
  ...machineProps
}: CopyFeedbackComponentProps): React.ReactElement {
  const [snapshot, send] = useMachine(createCopyFeedbackMachine, machineProps);

  const handleCopy = async () => {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(snapshot.value);
      }
      send({ type: 'COPY_SUCCESS' });
    } catch {
      send({ type: 'COPY_ERROR' });
    }
  };

  return (
    <button
      type="button"
      data-scope="copy-feedback"
      data-part="root"
      data-status={snapshot.status}
      aria-live="polite"
      className={className}
      onClick={() => void handleCopy()}
    >
      {snapshot.copied ? copiedLabel : snapshot.status === 'error' ? 'Retry' : idleLabel}
    </button>
  );
}

export interface StepsProgressComponentProps extends StepsProgressProps {
  labels?: readonly string[];
  className?: string;
}

/**
 * Linear/non-linear `StepsProgress` indicator showing active index and percentage.
 */
export function StepsProgress({
  labels,
  className,
  ...machineProps
}: StepsProgressComponentProps): React.ReactElement {
  const [snapshot, send] = useMachine(createStepsProgressMachine, machineProps);

  return (
    <section
      data-scope="steps-progress"
      data-part="root"
      data-completed={snapshot.isCompleted ? 'true' : undefined}
      className={className}
    >
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={snapshot.percent}
        data-part="bar"
      >
        <span data-part="fill" style={{ inlineSize: `${snapshot.percent}%` }} />
      </div>
      <ol data-part="list">
        {Array.from({ length: snapshot.count }, (_, idx) => (
          <li key={idx} data-part="item" data-state={idx < snapshot.step ? 'done' : idx === snapshot.step ? 'current' : 'upcoming'}>
            <button type="button" onClick={() => send({ type: 'GO_TO', step: idx })}>
              {labels?.[idx] ?? `Step ${idx + 1}`}
            </button>
          </li>
        ))}
      </ol>
    </section>
  );
}
