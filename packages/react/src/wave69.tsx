'use client';

import * as React from 'react';
import { createInputGroupMachine, createSpinnerMachine } from '@monok-ui/core';
import { useMachine } from './use-machine.js';

export interface InputGroupProps {
  value?: string;
  defaultValue?: string;
  placeholder?: string;
  disabled?: boolean;
  readOnly?: boolean;
  invalid?: boolean;
  clearable?: boolean;
  clearLabel?: string;
  prefix?: React.ReactNode;
  suffix?: React.ReactNode;
  onValueChange?: (value: string) => void;
  onClear?: () => void;
  className?: string;
  'aria-label'?: string;
}

export function InputGroup({
  value,
  defaultValue,
  placeholder,
  disabled,
  readOnly,
  invalid,
  clearable = false,
  clearLabel = 'Clear input',
  prefix,
  suffix,
  onValueChange,
  onClear,
  className,
  'aria-label': ariaLabel,
}: InputGroupProps): React.ReactElement {
  const [snapshot, send] = useMachine(
    () =>
      createInputGroupMachine({
        value,
        defaultValue,
        disabled,
        readOnly,
        invalid,
        clearable,
        hasPrefix: Boolean(prefix),
        hasSuffix: Boolean(suffix),
        onValueChange,
        onClear,
      }),
    {
      value,
      defaultValue,
      disabled,
      readOnly,
      invalid,
      clearable,
      hasPrefix: Boolean(prefix),
      hasSuffix: Boolean(suffix),
      onValueChange,
      onClear,
    },
  );

  return (
    <div
      data-scope="input-group"
      data-part="root"
      data-focused={snapshot.focused ? 'true' : 'false'}
      data-disabled={snapshot.disabled ? 'true' : 'false'}
      data-invalid={snapshot.invalid ? 'true' : 'false'}
      className={className}
    >
      {prefix ? (
        <span data-scope="input-group" data-part="prefix">
          {prefix}
        </span>
      ) : null}
      <input
        data-scope="input-group"
        data-part="input"
        type="text"
        value={snapshot.value}
        placeholder={placeholder}
        disabled={snapshot.disabled}
        readOnly={snapshot.readOnly}
        aria-invalid={snapshot.invalid || undefined}
        aria-label={ariaLabel}
        onFocus={() => send({ type: 'FOCUS' })}
        onBlur={() => send({ type: 'BLUR' })}
        onChange={(e) => send({ type: 'SET_VALUE', value: e.currentTarget.value })}
      />
      {snapshot.showClear ? (
        <button
          type="button"
          data-scope="input-group"
          data-part="clear"
          aria-label={clearLabel}
          onClick={() => send({ type: 'CLEAR' })}
        >
          ×
        </button>
      ) : null}
      {suffix ? (
        <span data-scope="input-group" data-part="suffix">
          {suffix}
        </span>
      ) : null}
    </div>
  );
}

export interface SpinnerProps {
  loading?: boolean;
  delayMs?: number;
  label?: string;
  reducedMotion?: boolean;
  className?: string;
}

export function Spinner({
  loading = true,
  delayMs = 0,
  label = 'Loading',
  reducedMotion = false,
  className,
}: SpinnerProps): React.ReactElement | null {
  const [snapshot] = useMachine(
    () => createSpinnerMachine({ loading, delayMs, label, reducedMotion }),
    { loading, delayMs, label, reducedMotion },
  );

  if (!snapshot.visible) return null;

  return (
    <span
      data-scope="spinner"
      data-part="root"
      data-phase={snapshot.phase}
      data-reduced-motion={snapshot.reducedMotion ? 'true' : 'false'}
      role={snapshot.role}
      aria-live={snapshot.ariaLive}
      className={className}
    >
      <span data-scope="spinner" data-part="ring" aria-hidden="true" />
      <span data-scope="spinner" data-part="label">
        {snapshot.label}
      </span>
    </span>
  );
}
