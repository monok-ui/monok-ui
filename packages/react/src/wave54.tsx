'use client';

import * as React from 'react';
import { createStickyHeaderMachine } from '@monok-ui/core';
import { useMachine } from './use-machine.js';

export interface StickyElevationHeaderProps {
  scrollTop?: number;
  enterPx?: number;
  exitPx?: number;
  className?: string;
  children?: React.ReactNode;
}

/**
 * Sticky header shell with scroll hysteresis (no flicker around threshold) & zero blur.
 */
export function StickyElevationHeader({
  scrollTop = 0,
  enterPx = 16,
  exitPx = 8,
  className,
  children,
}: StickyElevationHeaderProps): React.ReactElement {
  const [snapshot, send] = useMachine(createStickyHeaderMachine, {
    enterPx,
    exitPx,
    initialScrollTop: scrollTop,
  });

  React.useEffect(() => {
    send({ type: 'SCROLL', scrollTop });
  }, [scrollTop, send]);

  return (
    <header
      data-scope="sticky-header"
      data-part="root"
      data-elevated={snapshot.elevated ? 'true' : 'false'}
      className={className}
    >
      {children}
    </header>
  );
}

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
