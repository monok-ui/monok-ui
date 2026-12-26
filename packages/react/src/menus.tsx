'use client';

import React, { useEffect, useId, useRef, type ReactNode } from 'react';
import {
  createCalendarMachine,
  createDialogMachine,
  type CalendarProps as CoreCalendarProps,
  type DialogProps as CoreDialogProps,
} from '@monok-ui/core';
import { bindDialogDocumentEffects } from '@monok-ui/dom';
import { useMachine } from './use-machine.js';

export * from './combobox.js';
export * from './dropdown-menu.js';

/**
 * Non-accidental destructive confirmation dialog (`role="alertdialog"`).
 * Locks backdrop click and Escape by default per WAI-ARIA / Radix AlertDialog spec.
 */
export interface AlertDialogProps extends Omit<CoreDialogProps, 'closeOnBackdrop' | 'closeOnEscape'> {
  title: ReactNode;
  description?: ReactNode;
  confirmLabel?: ReactNode;
  cancelLabel?: ReactNode;
  onConfirm?: () => void;
  closeOnEscape?: boolean;
  children?: ReactNode;
}

export function AlertDialog({
  title,
  description,
  confirmLabel = '确认',
  cancelLabel = '取消',
  onConfirm,
  closeOnEscape = false,
  children,
  ...coreProps
}: AlertDialogProps) {
  const layerId = useId();
  const titleId = useId();
  const descId = useId();
  const [snapshot, send] = useMachine(createDialogMachine, {
    ...coreProps,
    closeOnBackdrop: false,
    closeOnEscape,
  });

  useEffect(() => {
    return bindDialogDocumentEffects({
      id: `mk-alertdlg-${layerId}`,
      open: snapshot.open,
      closeOnEscape,
      onEscape: () => send({ type: 'REQUEST_CLOSE', reason: 'escape' }),
    });
  }, [layerId, snapshot.open, closeOnEscape, send]);

  if (!snapshot.present) return null;

  return (
    <div data-scope="dialog" data-part="backdrop" data-state={snapshot.state}>
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descId : undefined}
        data-scope="dialog"
        data-part="content"
        data-state={snapshot.state}
      >
        <h2 id={titleId} data-scope="dialog" data-part="title">
          {title}
        </h2>
        {description ? (
          <p id={descId} data-scope="dialog" data-part="description">
            {description}
          </p>
        ) : null}
        {children}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 16 }}>
          <button
            type="button"
            data-scope="button"
            data-part="root"
            data-variant="surface"
            data-size="sm"
            onClick={() => send({ type: 'REQUEST_CLOSE', reason: 'close-trigger' })}
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            data-scope="button"
            data-part="root"
            data-variant="primary"
            data-size="sm"
            onClick={() => {
              onConfirm?.();
              send({ type: 'REQUEST_CLOSE', reason: 'programmatic' });
            }}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六'];

export function Calendar({ className, ...coreProps }: CoreCalendarProps & { className?: string }) {
  const [snapshot, send] = useMachine(createCalendarMachine, coreProps);

  return (
    <div
      data-scope="calendar"
      data-part="root"
      className={className}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          send({ type: 'FOCUS_OFFSET', days: 1 });
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          send({ type: 'FOCUS_OFFSET', days: -1 });
        } else if (e.key === 'ArrowDown') {
          e.preventDefault();
          send({ type: 'FOCUS_OFFSET', days: 7 });
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          send({ type: 'FOCUS_OFFSET', days: -7 });
        }
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
        <button
          type="button"
          aria-label="Previous month"
          data-scope="pagination"
          data-part="btn"
          onClick={() => send({ type: 'PREV_MONTH' })}
        >
          ‹
        </button>
        <strong style={{ fontSize: 13.5, fontVariantNumeric: 'tabular-nums' }}>
          {snapshot.monthLabel}
        </strong>
        <button
          type="button"
          aria-label="Next month"
          data-scope="pagination"
          data-part="btn"
          onClick={() => send({ type: 'NEXT_MONTH' })}
        >
          ›
        </button>
      </div>
      <div data-scope="calendar" data-part="grid" role="grid">
        {WEEKDAYS.map((w) => (
          <div key={w} style={{ textAlign: 'center', fontSize: 11, opacity: 0.55, padding: '4px 0' }}>
            {w}
          </div>
        ))}
        {snapshot.days.map((cell) => (
          <button
            key={cell.iso}
            type="button"
            disabled={cell.disabled}
            aria-label={cell.iso}
            aria-pressed={cell.selected}
            data-scope="calendar"
            data-part="day"
            data-outside={cell.inCurrentMonth ? undefined : 'true'}
            data-selected={cell.selected ? 'true' : undefined}
            data-in-range={cell.inRange ? 'true' : undefined}
            onClick={() => send({ type: 'SELECT_DATE', iso: cell.iso })}
          >
            {cell.day}
          </button>
        ))}
      </div>
    </div>
  );
}
