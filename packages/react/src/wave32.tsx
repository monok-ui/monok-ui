'use client';

import * as React from 'react';
import { createTimeFieldMachine, type TimeFieldProps, type TimeSegment } from '@monok-ui/core';
import { isImeComposing } from '@monok-ui/dom';
import { useMachine } from './use-machine.js';

export interface TimeFieldComponentProps extends TimeFieldProps {
  ariaLabel?: string;
  className?: string;
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

/**
 * Segmented keyboard-accessible TimeField modeled on React Aria `<TimeField>`.
 */
export function TimeField({
  ariaLabel = 'Time',
  className,
  ...machineProps
}: TimeFieldComponentProps): React.ReactElement {
  const [snapshot, send] = useMachine(createTimeFieldMachine, machineProps);
  const segValue = (seg: TimeSegment) =>
    seg === 'hour' ? snapshot.hour : seg === 'minute' ? snapshot.minute : snapshot.second;

  return (
    <div
      role="group"
      aria-label={ariaLabel}
      data-scope="time-field"
      data-part="root"
      data-value={snapshot.value}
      data-disabled={snapshot.disabled ? 'true' : undefined}
      className={className}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 2,
        fontVariantNumeric: 'tabular-nums',
      }}
    >
      {snapshot.segments.map((seg, idx) => (
        <React.Fragment key={seg}>
          {idx > 0 ? <span aria-hidden="true">:</span> : null}
          <span
            role="spinbutton"
            data-part="segment"
            data-segment={seg}
            data-active={snapshot.activeSegment === seg ? 'true' : undefined}
            tabIndex={snapshot.disabled ? -1 : snapshot.activeSegment === seg ? 0 : -1}
            aria-label={seg}
            aria-valuemin={0}
            aria-valuemax={seg === 'hour' ? 23 : 59}
            aria-valuenow={segValue(seg)}
            aria-valuetext={pad2(segValue(seg))}
            onFocus={() => send({ type: 'FOCUS_SEGMENT', segment: seg })}
            onKeyDown={(e) => {
              if (isImeComposing(e.nativeEvent)) return;
              if (
                e.key === 'ArrowLeft' ||
                e.key === 'ArrowRight' ||
                e.key === 'ArrowUp' ||
                e.key === 'ArrowDown' ||
                e.key === 'Home' ||
                e.key === 'End' ||
                /^\d$/.test(e.key)
              ) {
                e.preventDefault();
                send({ type: 'KEY', key: e.key });
              }
            }}
            style={{
              paddingBlock: 2,
              paddingInline: 4,
              borderRadius: 6,
              cursor: snapshot.disabled ? 'not-allowed' : 'text',
            }}
          >
            {pad2(segValue(seg))}
          </span>
        </React.Fragment>
      ))}
    </div>
  );
}
