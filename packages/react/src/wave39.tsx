'use client';

import * as React from 'react';
import {
  createShortcutRecorderMachine,
  createStopwatchMachine,
  type ShortcutRecorderProps,
  type StopwatchProps,
} from '@monok-ui/core';
import { useMachine } from './use-machine.js';

export interface StopwatchComponentProps extends StopwatchProps {
  ariaLabel?: string;
  className?: string;
}

/**
 * Accessible lap-split `Stopwatch` powered by `createStopwatchMachine`.
 */
export function Stopwatch({
  ariaLabel = 'Stopwatch',
  className,
  ...machineProps
}: StopwatchComponentProps): React.ReactElement {
  const [snapshot, send] = useMachine(createStopwatchMachine, machineProps);

  return (
    <section
      aria-label={ariaLabel}
      data-scope="stopwatch"
      data-part="root"
      data-running={snapshot.running ? 'true' : 'false'}
      className={className}
    >
      <output data-part="display" aria-live="off">
        {snapshot.formatted}
      </output>
      <div data-part="controls">
        <button type="button" data-part="toggle" onClick={() => send({ type: 'TOGGLE' })}>
          {snapshot.running ? 'Pause' : 'Start'}
        </button>
        <button
          type="button"
          data-part="lap"
          disabled={!snapshot.running && snapshot.elapsedMs === 0}
          onClick={() => send({ type: 'LAP' })}
        >
          Lap
        </button>
        <button
          type="button"
          data-part="reset"
          disabled={snapshot.elapsedMs === 0 && snapshot.laps.length === 0}
          onClick={() => send({ type: 'RESET' })}
        >
          Reset
        </button>
      </div>
      {snapshot.laps.length > 0 ? (
        <ol data-part="laps">
          {snapshot.laps.map((lap) => (
            <li key={lap.index} data-part="lap-item">
              <span>#{lap.index}</span>
              <span>+{lap.deltaMs}ms</span>
              <span>{lap.totalMs}ms</span>
            </li>
          ))}
        </ol>
      ) : null}
    </section>
  );
}

export interface ShortcutRecorderComponentProps extends ShortcutRecorderProps {
  label?: string;
  placeholder?: string;
  className?: string;
}

/**
 * IME-safe interactive keyboard `ShortcutRecorder` with conflict reporting and OS display formatting.
 */
export function ShortcutRecorder({
  label = 'Keyboard shortcut',
  placeholder = 'Press shortcut...',
  className,
  ...machineProps
}: ShortcutRecorderComponentProps): React.ReactElement {
  const [snapshot, send] = useMachine(createShortcutRecorderMachine, machineProps);

  return (
    <div
      data-scope="shortcut-recorder"
      data-part="root"
      data-recording={snapshot.recording ? 'true' : undefined}
      data-conflict={snapshot.conflict ? 'true' : undefined}
      className={className}
    >
      <span data-part="label">{label}</span>
      <button
        type="button"
        data-part="trigger"
        disabled={snapshot.disabled}
        aria-label={label}
        aria-pressed={snapshot.recording}
        onClick={() =>
          send({ type: snapshot.recording ? 'STOP_RECORDING' : 'START_RECORDING' })
        }
        onKeyDown={(e) => {
          if (!snapshot.recording) return;
          e.preventDefault();
          send({
            type: 'KEY_DOWN',
            key: e.key,
            ctrlKey: e.ctrlKey,
            metaKey: e.metaKey,
            shiftKey: e.shiftKey,
            altKey: e.altKey,
            isComposing: e.nativeEvent?.isComposing,
            keyCode: e.keyCode,
          });
        }}
      >
        {snapshot.recording ? 'Recording...' : snapshot.displayLabel || placeholder}
      </button>
      {snapshot.conflict ? (
        <span role="alert" data-part="conflict">
          Conflict: {snapshot.conflict}
        </span>
      ) : null}
    </div>
  );
}
