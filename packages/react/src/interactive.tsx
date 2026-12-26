'use client';

import React, { type ReactNode } from 'react';
import {
  createHoldToConfirmMachine,
  type HoldToConfirmProps as CoreHoldProps,
} from '@monok-ui/core';
import { isImeComposing } from '@monok-ui/dom';
import { useMachine } from './use-machine.js';

export * from './select.js';
export * from './number-input.js';

export interface HoldToConfirmProps extends CoreHoldProps {
  children?: ReactNode;
  holdingLabel?: ReactNode;
  confirmedLabel?: ReactNode;
  className?: string;
}

export function HoldToConfirm({
  children = '按住确认',
  holdingLabel = '继续按住…',
  confirmedLabel = '已确认 ✓',
  className,
  ...coreProps
}: HoldToConfirmProps) {
  const [snapshot, send] = useMachine(createHoldToConfirmMachine, coreProps);
  const label =
    snapshot.status === 'confirmed'
      ? confirmedLabel
      : snapshot.status === 'holding'
        ? holdingLabel
        : children;

  return (
    <button
      type="button"
      disabled={snapshot.disabled}
      aria-pressed={snapshot.holding}
      data-scope="hold-confirm"
      data-part="root"
      data-state={snapshot.status}
      className={className}
      onPointerDown={() => send({ type: 'HOLD_START' })}
      onPointerUp={() => send({ type: 'HOLD_END' })}
      onPointerLeave={() => send({ type: 'HOLD_END' })}
      onKeyDown={(e) => {
        if (isImeComposing(e)) return;
        if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
          e.preventDefault();
          send({ type: 'HOLD_START' });
        }
      }}
      onKeyUp={(e) => {
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          send({ type: 'HOLD_END' });
        }
      }}
    >
      {label}
    </button>
  );
}
