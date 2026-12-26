'use client';

import * as React from 'react';
import { createButtonGroupMachine, type ButtonGroupOrientation } from '@monok-ui/core';
import { useMachine } from './use-machine.js';

export interface ButtonGroupProps {
  'aria-label': string;
  orientation?: ButtonGroupOrientation;
  attached?: boolean;
  disabled?: boolean;
  itemCount?: number;
  minTargetPx?: number;
  className?: string;
  children?: React.ReactNode;
}

export function ButtonGroup({
  'aria-label': ariaLabel,
  orientation = 'horizontal',
  attached = true,
  disabled = false,
  itemCount = 0,
  minTargetPx = 32,
  className,
  children,
}: ButtonGroupProps): React.ReactElement {
  const [snapshot] = useMachine(
    () => createButtonGroupMachine({ orientation, attached, disabled, itemCount, minTargetPx }),
    { orientation, attached, disabled, itemCount, minTargetPx },
  );

  return (
    <div
      data-scope="button-group"
      data-part="root"
      data-orientation={snapshot.orientation}
      data-attached={snapshot.attached ? 'true' : 'false'}
      data-disabled={snapshot.disabled ? 'true' : 'false'}
      role={snapshot.role}
      aria-label={ariaLabel}
      aria-disabled={snapshot.disabled || undefined}
      className={className}
    >
      {children}
    </div>
  );
}
