'use client';

import * as React from 'react';
import {
  createInlineNoticeMachine,
  createUnifiedTimerMachine,
  type InlineNoticeProps,
  type UnifiedTimerProps,
} from '@monok-ui/core';
import { useMachine } from './use-machine.js';

export interface UnifiedTimerComponentProps extends UnifiedTimerProps {
  ariaLabel?: string;
  className?: string;
}

/**
 * Unified countdown/count-up `UnifiedTimer` driven by `@monok-ui/core` FSM.
 */
export function UnifiedTimer({
  ariaLabel = 'Timer',
  className,
  ...machineProps
}: UnifiedTimerComponentProps): React.ReactElement {
  const [snapshot, send] = useMachine(createUnifiedTimerMachine, machineProps);

  return (
    <div
      role="timer"
      aria-label={ariaLabel}
      data-scope="unified-timer"
      data-part="root"
      data-status={snapshot.status}
      className={className}
    >
      <span data-part="display">{snapshot.parts.formatted}</span>
      <div data-part="controls">
        {snapshot.status === 'running' ? (
          <button type="button" onClick={() => send({ type: 'PAUSE' })}>
            Pause
          </button>
        ) : snapshot.status === 'paused' ? (
          <button type="button" onClick={() => send({ type: 'RESUME' })}>
            Resume
          </button>
        ) : (
          <button type="button" onClick={() => send({ type: 'START' })}>
            Start
          </button>
        )}
        <button type="button" onClick={() => send({ type: 'RESET' })}>
          Reset
        </button>
      </div>
    </div>
  );
}

export interface InlineNoticeComponentProps extends InlineNoticeProps {
  title: string;
  description?: string;
  acknowledgeLabel?: string;
  className?: string;
}

/**
 * Contextual dismissible `InlineNotice` with hover-paused auto-dismiss and acknowledge action.
 */
export function InlineNotice({
  title,
  description,
  acknowledgeLabel = 'Got it',
  className,
  ...machineProps
}: InlineNoticeComponentProps): React.ReactElement | null {
  const [snapshot, send] = useMachine(createInlineNoticeMachine, machineProps);
  if (!snapshot.open) return null;

  return (
    <aside
      role={snapshot.tone === 'danger' ? 'alert' : 'status'}
      data-scope="inline-notice"
      data-part="root"
      data-tone={snapshot.tone}
      className={className}
      onMouseEnter={() => send({ type: 'HOVER_ENTER' })}
      onMouseLeave={() => send({ type: 'HOVER_LEAVE' })}
    >
      <div data-part="body">
        <strong data-part="title">{title}</strong>
        {description ? <p data-part="description">{description}</p> : null}
      </div>
      <div data-part="actions">
        <button type="button" onClick={() => send({ type: 'ACKNOWLEDGE' })}>
          {acknowledgeLabel}
        </button>
        {snapshot.dismissible ? (
          <button type="button" aria-label="Dismiss" onClick={() => send({ type: 'DISMISS' })}>
            ×
          </button>
        ) : null}
      </div>
    </aside>
  );
}
