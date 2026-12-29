'use client';

import * as React from 'react';
import { createCountdownButtonMachine, type CountdownButtonProps } from '@monok-ui/core';
import { useMachine } from './use-machine.js';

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
