'use client';

import React, { useId, type ReactNode } from 'react';
import { isImeComposing } from '@monok-ui/dom';
import {
  createHoldToConfirmMachine,
  createNumberInputMachine,
  createSelectMachine,
  type HoldToConfirmProps as CoreHoldProps,
  type NumberInputProps as CoreNumberInputProps,
  type SelectProps as CoreSelectProps,
} from '@monok-ui/core';
import { useMachine } from './use-machine.js';

export interface SelectProps extends CoreSelectProps {
  placeholder?: string;
  className?: string;
}

export function Select({ placeholder = '请选择…', className, ...coreProps }: SelectProps) {
  const listId = useId();
  const [snapshot, send] = useMachine(createSelectMachine, coreProps);

  return (
    <div data-scope="select" data-part="root" className={className}>
      <button
        type="button"
        role="combobox"
        aria-expanded={snapshot.open}
        aria-controls={listId}
        disabled={snapshot.disabled}
        data-scope="select"
        data-part="trigger"
        onClick={() => send({ type: 'TOGGLE' })}
        onKeyDown={(e) => {
          if (isImeComposing(e)) return;
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            if (!snapshot.open) send({ type: 'OPEN' });
            else send({ type: 'NAVIGATE', direction: 'next' });
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            if (!snapshot.open) send({ type: 'OPEN' });
            else send({ type: 'NAVIGATE', direction: 'prev' });
          } else if (e.key === 'Escape' && snapshot.open) {
            e.preventDefault();
            send({ type: 'CLOSE' });
          } else if (e.key === 'Enter' && snapshot.open && snapshot.highlightedValue) {
            e.preventDefault();
            send({ type: 'SELECT', value: snapshot.highlightedValue });
          } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
            send({ type: 'TYPEAHEAD', char: e.key });
          }
        }}
      >
        <span>{snapshot.selectedOption?.label ?? placeholder}</span>
        <span aria-hidden="true">⌄</span>
      </button>
      {snapshot.present ? (
        <div id={listId} role="listbox" data-scope="select" data-part="listbox">
          {coreProps.items.map((item) => {
            const selected = snapshot.value === item.value;
            const highlighted = snapshot.highlightedValue === item.value;
            return (
              <button
                key={item.value}
                type="button"
                role="option"
                aria-selected={selected}
                disabled={item.disabled}
                data-scope="select"
                data-part="option"
                data-highlighted={highlighted ? 'true' : undefined}
                onPointerEnter={() => send({ type: 'HIGHLIGHT', value: item.value })}
                onClick={() => send({ type: 'SELECT', value: item.value })}
              >
                <span>{item.label}</span>
                {selected ? <span aria-hidden="true">✓</span> : null}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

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
