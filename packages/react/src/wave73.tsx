'use client';

import * as React from 'react';
import { createFieldsetMachine, isAllowedOrigin } from '@monok-ui/core';
import { useMachine } from './use-machine.js';

export interface FieldsetGroupProps {
  legend: string;
  description?: string;
  errorMessage?: string;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  invalid?: boolean;
  className?: string;
  children?: React.ReactNode;
}

export function FieldsetGroup({
  legend,
  description,
  errorMessage,
  disabled = false,
  readOnly = false,
  required = false,
  invalid = false,
  className,
  children,
}: FieldsetGroupProps): React.ReactElement {
  const legendId = React.useId();
  const descriptionId = description ? `${legendId}-desc` : undefined;
  const errorId = invalid && errorMessage ? `${legendId}-err` : undefined;
  const [snapshot] = useMachine(
    () =>
      createFieldsetMachine({
        disabled,
        readOnly,
        required,
        invalid,
        legendId,
        descriptionId,
        errorId,
      }),
    { disabled, readOnly, required, invalid, legendId, descriptionId, errorId },
  );

  return (
    <div
      role={snapshot.role}
      aria-labelledby={snapshot.ariaLabelledBy}
      aria-describedby={snapshot.ariaDescribedBy}
      aria-invalid={snapshot.ariaInvalid}
      aria-disabled={snapshot.ariaDisabled}
      data-scope="fieldset"
      data-part="root"
      data-disabled={snapshot.disabled ? 'true' : undefined}
      data-invalid={snapshot.invalid ? 'true' : undefined}
      className={className}
    >
      <div id={legendId} data-scope="fieldset" data-part="legend">
        {legend}
        {snapshot.required ? <span aria-hidden="true"> *</span> : null}
      </div>
      {description ? (
        <p id={descriptionId} data-scope="fieldset" data-part="description">
          {description}
        </p>
      ) : null}
      <div data-scope="fieldset" data-part="content">
        {children}
      </div>
      {invalid && errorMessage ? (
        <p id={errorId} data-scope="fieldset" data-part="error" role="alert">
          {errorMessage}
        </p>
      ) : null}
    </div>
  );
}

export interface OriginTrustBadgeProps {
  origin: string;
  allowlist: readonly string[];
  className?: string;
}

export function OriginTrustBadge({
  origin,
  allowlist,
  className,
}: OriginTrustBadgeProps): React.ReactElement {
  const allowed = isAllowedOrigin(origin, allowlist);
  return (
    <span
      data-scope="safe-origin"
      data-part="root"
      data-allowed={allowed ? 'true' : 'false'}
      className={className}
    >
      {allowed ? 'Trusted origin' : 'Untrusted origin'}
    </span>
  );
}
