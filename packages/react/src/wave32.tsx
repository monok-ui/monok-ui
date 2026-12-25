'use client';

import * as React from 'react';
import {
  createTimeFieldMachine,
  getCalloutSemantics,
  type CalloutTone,
  type TimeFieldProps,
  type TimeSegment,
} from '@monok-ui/core';
import { isImeComposing } from '@monok-ui/dom';
import { useMachine } from './use-machine.js';

export interface CalloutProps {
  tone?: CalloutTone;
  title?: string;
  className?: string;
  children?: React.ReactNode;
}

/**
 * Semantic Callout banner inspired by Radix Themes (`role="status"` / `role="alert"`).
 */
export function Callout({
  tone = 'info',
  title,
  className,
  children,
}: CalloutProps): React.ReactElement {
  const sem = getCalloutSemantics(tone);
  return (
    <div
      role={sem.role}
      aria-live={sem.ariaLive}
      data-scope="callout"
      data-part="root"
      data-tone={sem.tone}
      className={className}
      style={{
        paddingBlock: 12,
        paddingInline: 14,
        borderRadius: 'var(--mk-solid-radius-inner, 14px)',
        background: 'var(--mk-solid-well, rgba(15, 23, 42, 0.05))',
        borderInlineStart:
          tone === 'danger'
            ? '3px solid #dc2626'
            : tone === 'warning'
              ? '3px solid #d97706'
              : tone === 'success'
                ? '3px solid #15803d'
                : '3px solid var(--mk-solid-accent, #0062d6)',
      }}
    >
      {title ? (
        <div data-part="title" style={{ fontWeight: 700, fontSize: 13.5, marginBlockEnd: 4 }}>
          {title}
        </div>
      ) : null}
      <div data-part="body" style={{ fontSize: 13 }}>
        {children}
      </div>
    </div>
  );
}

export interface DataListItem {
  id: string;
  label: string;
  value: React.ReactNode;
}

export interface DataListProps {
  items: readonly DataListItem[];
  orientation?: 'horizontal' | 'vertical';
  className?: string;
}

/**
 * Semantic native `<dl>` / `<dt>` / `<dd>` metadata list modeled on Radix Themes DataList.
 */
export function DataList({
  items,
  orientation = 'horizontal',
  className,
}: DataListProps): React.ReactElement {
  return (
    <dl
      data-scope="data-list"
      data-part="root"
      data-orientation={orientation}
      className={className}
      style={{ margin: 0, display: 'grid', gap: 10 }}
    >
      {items.map((item) => (
        <div
          key={item.id}
          data-part="item"
          style={{
            display: orientation === 'vertical' ? 'flex' : 'grid',
            flexDirection: orientation === 'vertical' ? 'column' : undefined,
            gridTemplateColumns:
              orientation === 'horizontal' ? 'minmax(110px, 34%) 1fr' : undefined,
            gap: orientation === 'vertical' ? 2 : 12,
          }}
        >
          <dt data-part="label" style={{ opacity: 0.72, fontSize: 12.5, fontWeight: 600 }}>
            {item.label}
          </dt>
          <dd data-part="value" style={{ margin: 0, fontSize: 13, fontVariantNumeric: 'tabular-nums' }}>
            {item.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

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
