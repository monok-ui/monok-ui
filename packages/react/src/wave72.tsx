'use client';

import * as React from 'react';
import {
  createNumberFieldMachine,
  negotiateLanguage,
} from '@monok-ui/core';
import { isImeComposing } from '@monok-ui/dom';
import { useMachine } from './use-machine.js';

export interface NumberFieldProps {
  value?: number | null;
  defaultValue?: number | null;
  min?: number;
  max?: number;
  step?: number;
  decimalSeparator?: string;
  groupSeparator?: string;
  label: string;
  decrementLabel?: string;
  incrementLabel?: string;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  invalid?: boolean;
  className?: string;
  onValueChange?: (value: number | null) => void;
}

export function NumberField({
  value,
  defaultValue,
  min,
  max,
  step = 1,
  decimalSeparator,
  groupSeparator,
  label,
  decrementLabel = 'Decrease',
  incrementLabel = 'Increase',
  disabled = false,
  readOnly = false,
  required = false,
  invalid = false,
  className,
  onValueChange,
}: NumberFieldProps): React.ReactElement {
  const inputId = React.useId();
  const [snapshot, send] = useMachine(
    () =>
      createNumberFieldMachine({
        value,
        defaultValue,
        min,
        max,
        step,
        decimalSeparator,
        groupSeparator,
        disabled,
        readOnly,
        required,
        invalid,
        onValueChange,
      }),
    {
      value,
      defaultValue,
      min,
      max,
      step,
      decimalSeparator,
      groupSeparator,
      disabled,
      readOnly,
      required,
      invalid,
      onValueChange,
    },
  );

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>): void => {
    if (isImeComposing(event)) return;
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      send({ type: 'INCREMENT' });
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      send({ type: 'DECREMENT' });
    } else if (event.key === 'Home' && snapshot.min !== undefined) {
      event.preventDefault();
      send({ type: 'SET_MIN' });
    } else if (event.key === 'End' && snapshot.max !== undefined) {
      event.preventDefault();
      send({ type: 'SET_MAX' });
    } else if (event.key === 'Enter') {
      send({ type: 'COMMIT' });
    }
  };

  return (
    <div
      data-scope="number-field"
      data-part="root"
      data-disabled={snapshot.disabled ? 'true' : undefined}
      data-invalid={snapshot.invalid ? 'true' : undefined}
      className={className}
    >
      <label htmlFor={inputId} data-scope="number-field" data-part="label">
        {label}
      </label>
      <div data-scope="number-field" data-part="group">
        <button
          type="button"
          data-scope="number-field"
          data-part="decrement"
          aria-label={decrementLabel}
          disabled={!snapshot.canDecrement}
          onClick={() => send({ type: 'DECREMENT' })}
        >
          -
        </button>
        <input
          id={inputId}
          type="text"
          role={snapshot.role}
          inputMode={snapshot.inputMode}
          value={snapshot.inputValue}
          disabled={snapshot.disabled}
          readOnly={snapshot.readOnly}
          required={snapshot.required}
          aria-invalid={snapshot.invalid ? 'true' : undefined}
          aria-valuenow={snapshot.ariaValueNow}
          aria-valuemin={snapshot.ariaValueMin}
          aria-valuemax={snapshot.ariaValueMax}
          aria-valuetext={snapshot.ariaValueText}
          data-scope="number-field"
          data-part="input"
          onChange={(e) => send({ type: 'SET_INPUT', raw: e.target.value })}
          onBlur={() => send({ type: 'COMMIT' })}
          onKeyDown={handleKeyDown}
        />
        <button
          type="button"
          data-scope="number-field"
          data-part="increment"
          aria-label={incrementLabel}
          disabled={!snapshot.canIncrement}
          onClick={() => send({ type: 'INCREMENT' })}
        >
          +
        </button>
      </div>
    </div>
  );
}

export interface AcceptLanguageBadgeProps {
  header: string;
  supported: readonly string[];
  fallback?: string;
  className?: string;
}

export function AcceptLanguageBadge({
  header,
  supported,
  fallback,
  className,
}: AcceptLanguageBadgeProps): React.ReactElement {
  const matched = negotiateLanguage(header, supported, fallback);
  return (
    <span
      data-scope="accept-language"
      data-part="root"
      data-matched={matched ? 'true' : 'false'}
      className={className}
    >
      {matched ?? 'No match'}
    </span>
  );
}
