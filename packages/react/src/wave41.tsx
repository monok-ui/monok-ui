'use client';

import * as React from 'react';
import {
  createIdleTimerMachine,
  createSplitButtonMachine,
  type IdleTimerProps,
  type SplitButtonProps,
} from '@monok-ui/core';
import { isImeComposing } from '@monok-ui/dom';
import { useMachine } from './use-machine.js';

export interface IdleBannerComponentProps extends IdleTimerProps {
  warningTitle?: string;
  staySignedInLabel?: string;
  className?: string;
}

/**
 * Accessible session inactivity warning banner powered by `createIdleTimerMachine`.
 */
export function IdleBanner({
  warningTitle = 'Your session will expire soon',
  staySignedInLabel = 'Stay signed in',
  className,
  ...machineProps
}: IdleBannerComponentProps): React.ReactElement | null {
  const [snapshot, send] = useMachine(createIdleTimerMachine, machineProps);
  if (snapshot.phase === 'active') return null;

  return (
    <div
      role={snapshot.phase === 'idle' ? 'alert' : 'status'}
      data-scope="idle-banner"
      data-part="root"
      data-phase={snapshot.phase}
      className={className}
    >
      <span data-part="message">
        {snapshot.phase === 'idle'
          ? 'Session timed out due to inactivity.'
          : `${warningTitle} (${Math.ceil(snapshot.remainingMs / 1000)}s)`}
      </span>
      <button type="button" data-part="resume" onClick={() => send({ type: 'ACTIVITY' })}>
        {staySignedInLabel}
      </button>
    </div>
  );
}

export interface SplitButtonOption {
  id: string;
  label: string;
  onSelect: () => void;
}

export interface SplitButtonComponentProps extends SplitButtonProps {
  label: string;
  menuLabel?: string;
  options: readonly SplitButtonOption[];
  className?: string;
}

/**
 * WAI-ARIA `SplitButton` combining a primary action with a dropdown menu trigger.
 */
export function SplitButton({
  label,
  menuLabel = 'More actions',
  options,
  className,
  ...machineProps
}: SplitButtonComponentProps): React.ReactElement {
  const [snapshot, send] = useMachine(createSplitButtonMachine, machineProps);

  return (
    <div
      role="group"
      data-scope="split-button"
      data-part="root"
      data-open={snapshot.open ? 'true' : undefined}
      className={className}
    >
      <button
        type="button"
        data-part="primary"
        disabled={snapshot.disabled}
        onClick={() => send({ type: 'PRIMARY_PRESS' })}
      >
        {label}
      </button>
      <button
        type="button"
        data-part="toggle"
        disabled={snapshot.disabled}
        aria-label={menuLabel}
        aria-haspopup="menu"
        aria-expanded={snapshot.open}
        onClick={() => send({ type: 'TOGGLE_MENU' })}
        onKeyDown={(e) => {
          if (isImeComposing(e)) return;
          if (e.key === 'ArrowDown' || e.key === 'Escape') {
            e.preventDefault();
            send({ type: 'KEY_DOWN', key: e.key });
          }
        }}
      >
        ▾
      </button>
      {snapshot.open ? (
        <ul role="menu" data-part="menu">
          {options.map((opt) => (
            <li key={opt.id} role="none">
              <button
                type="button"
                role="menuitem"
                data-part="menuitem"
                onClick={() => {
                  opt.onSelect();
                  send({ type: 'CLOSE_MENU' });
                }}
              >
                {opt.label}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
