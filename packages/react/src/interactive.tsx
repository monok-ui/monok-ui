'use client';

import React, { type ReactNode } from 'react';
import { isImeComposing } from '@monok-ui/dom';
import {
  createHoldToConfirmMachine,
  createNumberInputMachine,
  type HoldToConfirmProps as CoreHoldProps,
  type NumberInputProps as CoreNumberInputProps,
} from '@monok-ui/core';
import { useMachine } from './use-machine.js';

export * from './select.js';

export interface NumberInputProps extends CoreNumberInputProps {
  ariaLabel?: string;
  className?: string;
}

export function NumberInput({ ariaLabel = 'Number stepper', className, ...coreProps }: NumberInputProps) {
  const [snapshot, send] = useMachine(createNumberInputMachine, coreProps);

  return (
    <div
      role="group"
      aria-label={ariaLabel}
      data-scope="stepper"
      data-part="root"
      className={className}
    >
      <button
        type="button"
        aria-label="Decrease"
        disabled={!snapshot.canDecrement}
        data-scope="stepper"
        data-part="btn"
        onClick={() => send({ type: 'DECREMENT' })}
      >
        −
      </button>
      <span
        role="spinbutton"
        aria-valuenow={snapshot.value}
        aria-valuemin={coreProps.min}
        aria-valuemax={coreProps.max}
        tabIndex={snapshot.disabled ? -1 : 0}
        data-scope="stepper"
        data-part="value"
        onKeyDown={(e) => {
          if (e.key === 'ArrowUp') {
            e.preventDefault();
            send({ type: 'INCREMENT', large: e.shiftKey });
          } else if (e.key === 'ArrowDown') {
            e.preventDefault();
            send({ type: 'DECREMENT', large: e.shiftKey });
          } else if (e.key === 'Home') {
            e.preventDefault();
            send({ type: 'SET_BOUND', bound: 'min' });
          } else if (e.key === 'End') {
            e.preventDefault();
            send({ type: 'SET_BOUND', bound: 'max' });
          }
        }}
      >
        {snapshot.formattedValue}
      </span>
      <button
        type="button"
        aria-label="Increase"
        disabled={!snapshot.canIncrement}
        data-scope="stepper"
        data-part="btn"
        onClick={() => send({ type: 'INCREMENT' })}
      >
        +
      </button>
    </div>
  );
}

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
