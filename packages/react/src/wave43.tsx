'use client';

import * as React from 'react';
import { createInlineConfirmMachine, type InlineConfirmProps } from '@monok-ui/core';
import { useMachine } from './use-machine.js';

export interface InlineConfirmComponentProps extends InlineConfirmProps {
  idleLabel?: string;
  armedLabel?: string;
  confirmedLabel?: string;
  className?: string;
}

/**
 * Two-step inline confirmation button avoiding modal fatigue while guarding accidental double-clicks.
 */
export function InlineConfirm({
  idleLabel = 'Delete',
  armedLabel = 'Click again to confirm',
  confirmedLabel = 'Deleted',
  className,
  ...machineProps
}: InlineConfirmComponentProps): React.ReactElement {
  const [snapshot, send] = useMachine(createInlineConfirmMachine, machineProps);
  const label =
    snapshot.phase === 'armed'
      ? armedLabel
      : snapshot.phase === 'confirmed'
        ? confirmedLabel
        : idleLabel;

  return (
    <button
      type="button"
      data-scope="inline-confirm"
      data-part="root"
      data-phase={snapshot.phase}
      aria-live="polite"
      disabled={snapshot.disabled || snapshot.phase === 'confirmed'}
      onClick={() => send({ type: 'PRESS' })}
      className={className}
    >
      {label}
    </button>
  );
}
