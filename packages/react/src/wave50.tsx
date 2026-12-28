'use client';

import * as React from 'react';
import { createCopyFeedbackMachine, type CopyFeedbackProps } from '@monok-ui/core';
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
