'use client';

import React from 'react';
import {
  createCalendarMachine,
  type CalendarProps as CoreCalendarProps,
} from '@monok-ui/core';
import { useMachine } from './use-machine.js';

export * from './combobox.js';
export * from './dropdown-menu.js';
export * from './alert-dialog.js';
export * from './sheet.js';
export * from './context-menu.js';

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
