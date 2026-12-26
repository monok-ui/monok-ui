'use client';

import * as React from 'react';
import {
  createActionBarMachine,
  type ActionBarProps,
} from '@monok-ui/core';
import { useMachine } from './use-machine.js';

export interface SelectionActionBarAction {
  readonly id: string;
  readonly label: string;
  readonly destructive?: boolean;
}

export interface SelectionActionBarProps extends ActionBarProps {
  actions: readonly SelectionActionBarAction[];
  className?: string;
}

/**
 * Floating multi-selection batch `SelectionActionBar` auto-closing when `selectedCount === 0`.
 */
export function SelectionActionBar({
  actions,
  className,
  ...machineProps
}: SelectionActionBarProps): React.ReactElement | null {
  const [snapshot, send] = useMachine(createActionBarMachine, machineProps);
  if (!snapshot.open) return null;

  return (
    <div
      role="toolbar"
      aria-label="Bulk selection actions"
      data-scope="action-bar"
      data-part="root"
      className={className}
    >
      <span data-part="count">{snapshot.selectedCount} selected</span>
      <div data-part="actions">
        {actions.map((action) => (
          <button
            key={action.id}
            type="button"
            disabled={snapshot.busyActionId !== null}
            data-destructive={action.destructive ? 'true' : undefined}
            onClick={() => send({ type: 'RUN_ACTION', actionId: action.id })}
          >
            {snapshot.busyActionId === action.id ? 'Working…' : action.label}
          </button>
        ))}
        <button type="button" data-part="clear" onClick={() => send({ type: 'CLEAR' })}>
          Clear
        </button>
      </div>
    </div>
  );
}

export interface A11yStatusBadgeProps {
  reduceMotionEnabled?: boolean;
  screenReaderEnabled?: boolean;
  prefersLargeText?: boolean;
  className?: string;
}

/**
 * Compact accessibility preferences status summary badge.
 */
export function A11yStatusBadge({
  reduceMotionEnabled = false,
  screenReaderEnabled = false,
  prefersLargeText = false,
  className,
}: A11yStatusBadgeProps): React.ReactElement {
  const flags: string[] = [];
  if (screenReaderEnabled) flags.push('Screen Reader');
  if (reduceMotionEnabled) flags.push('Reduced Motion');
  if (prefersLargeText) flags.push('Large Text');

  return (
    <span
      data-scope="a11y-badge"
      data-part="root"
      className={className}
    >
      {flags.length > 0 ? flags.join(' · ') : 'Default A11y'}
    </span>
  );
}
