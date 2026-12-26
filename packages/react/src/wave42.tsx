'use client';

import * as React from 'react';
import {
  createCountdownButtonMachine,
  createUndoToastMachine,
  type CountdownButtonProps,
  type UndoToastProps,
} from '@monok-ui/core';
import { useMachine } from './use-machine.js';

export interface UndoToastComponentProps extends UndoToastProps {
  undoLabel?: string;
  className?: string;
}

/**
 * Gmail / Linear-style undoable action toast backed by `createUndoToastMachine`.
 */
export function UndoToast({
  undoLabel = 'Undo',
  className,
  ...machineProps
}: UndoToastComponentProps): React.ReactElement | null {
  const [snapshot, send] = useMachine(createUndoToastMachine, machineProps);
  if (!snapshot.active) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      data-scope="undo-toast"
      data-part="root"
      className={className}
    >
      <span data-part="label">{snapshot.active.label}</span>
      <button
        type="button"
        data-part="undo"
        onClick={() => send({ type: 'UNDO', id: snapshot.active!.id })}
      >
        {undoLabel}
      </button>
    </div>
  );
}

export interface CountdownButtonComponentProps extends CountdownButtonProps {
  idleLabel?: string;
  className?: string;
}

/**
 * Verification / OTP resend cooldown button backed by `createCountdownButtonMachine`.
 */
export function CountdownButton({
  idleLabel = 'Resend code',
  className,
  ...machineProps
}: CountdownButtonComponentProps): React.ReactElement {
  const [snapshot, send] = useMachine(createCountdownButtonMachine, machineProps);

  return (
    <button
      type="button"
      data-scope="countdown-button"
      data-part="root"
      data-cooling-down={snapshot.coolingDown ? 'true' : undefined}
      disabled={snapshot.disabled}
      onClick={() => send({ type: 'PRESS' })}
      className={className}
    >
      {snapshot.coolingDown ? `Retry in ${snapshot.remainingSeconds}s` : idleLabel}
    </button>
  );
}
