'use client';

import * as React from 'react';

export type PermissionPillState =
  | 'granted'
  | 'denied'
  | 'not_determined'
  | 'restricted'
  | 'limited'
  | 'unavailable';

export interface PermissionStatusPillProps {
  capability: string;
  state: PermissionPillState;
  className?: string;
}

const STATE_LABEL: Record<PermissionPillState, string> = {
  granted: 'Allowed',
  denied: 'Denied',
  not_determined: 'Not requested',
  restricted: 'Restricted',
  limited: 'Limited',
  unavailable: 'Unavailable',
};

/**
 * Compact read-only permission status badge pairing with `MonokPermissionStatusService`.
 */
export function PermissionStatusPill({
  capability,
  state,
  className,
}: PermissionStatusPillProps): React.ReactElement {
  return (
    <span
      data-scope="permission-pill"
      data-part="root"
      data-state={state}
      className={className}
    >
      {capability}: {STATE_LABEL[state]}
    </span>
  );
}
