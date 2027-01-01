'use client';

import * as React from 'react';
import { createDatePickerMachine } from '@monok-ui/core';
import { connectDatePicker, findFocusedDay, followFocusedDay, getToday, getWeekStart } from '@monok-ui/dom';
import { toPartProps, partClass, useTheme } from './theme.js';
import { FLOATING_STYLE, useFloating, useOverlayLayer, type FloatingAlign, type FloatingSide } from '@monok-ui/adapters/react';
import { CalendarIcon, ChevronLeftIcon, ChevronRightIcon } from './icons.js';
import { FieldLabel, FieldMessages } from './parts.js';
import { Portal, useHydrated } from './portal.js';
import { isShown, mergePartProps, useFormReset, useMergedRef } from '@monok-ui/adapters/react';
import { useMachine } from '@monok-ui/adapters/react';

export interface DatePickerProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'value' | 'defaultValue' | 'children' | 'type'> {
  /** Controlled day as `YYYY-MM-DD`. `null` means empty. */
  value?: string | null;
  /** Initial day when uncontrolled. */
  defaultValue?: string | null;
  /** Called with the chosen day. */
  onValueChange?: (value: string | null) => void;
  /** Called when the calendar opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** First day that can be chosen, as `YYYY-MM-DD`. */
  min?: string;
  /** Last day that can be chosen, as `YYYY-MM-DD`. */
  max?: string;
  /** Returns true for a day that cannot be chosen. */
  isDateDisabled?: (date: string) => boolean;
  /** First day of the week. 0 is Sunday. Follows the language when left out. */
  weekStart?: number;
  /** Text while no day is chosen. */
  placeholder?: string;
  /** Visible label, linked to the button. */
  label?: React.ReactNode;
  /** Help text below the field. */
  description?: React.ReactNode;
  /** Error text below the field. Also marks the field invalid. */
  error?: React.ReactNode;
  /** Marks the field invalid without an error message. */
  invalid?: boolean;
  /** Keeps the day visible but fixed. */
  readOnly?: boolean;
  /** Tells screen readers that a day is needed. The browser cannot check it. */
  required?: boolean;
  /** Preferred side of the calendar. Flips when there is no room. */
  side?: FloatingSide;
  /** Alignment along the field. */
  align?: FloatingAlign;
}

export const DatePicker = React.forwardRef<HTMLButtonElement, DatePickerProps>(function DatePicker(
  {
    id,
    value,
    defaultValue,
    onValueChange,
    onOpenChange,
    min,
    max,
    isDateDisabled,
    weekStart,
    placeholder,
    label,
    description,
    error,
    invalid,
    readOnly,
    required,
    disabled,
    name,
    side = 'bottom',
    align = 'start',
    className,
    style,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledBy,
    'aria-describedby': ariaDescribedBy,
    ...rest
  },
  ref
) {
  const __mkTheme = useTheme();
  const generatedId = React.useId();
  const controlId = id ?? generatedId;
  const triggerRef = React.useRef<HTMLButtonElement | null>(null);
  const panelRef = React.useRef<HTMLDivElement | null>(null);
  const focusRef = React.useRef<HTMLElement | null>(null);
  const mergedRef = useMergedRef(ref, triggerRef);
  const { locale, messages } = useTheme();
  // The server has another time zone and does not know the week of the reader's region.
  const hydrated = useHydrated();
  const firstDay = weekStart ?? (hydrated ? getWeekStart(locale) : 0);
  const [snapshot, send] = useMachine(createDatePickerMachine, {
    value,
    defaultValue,
    onValueChange,
    onOpenChange,
    min,
    max,
    isDateDisabled,
    weekStart: firstDay,
    today: hydrated ? getToday() : undefined,
    disabled,
    readOnly,
  });
  const parts = connectDatePicker(controlId, snapshot, send, {
    name,
    locale,
    weekStart: firstDay,
    required,
    invalid,
    placeholder: placeholder ?? messages.chooseDate,
    previousLabel: messages.previousMonth,
    nextLabel: messages.nextMonth,
    hasLabel: isShown(label),
    hasDescription: isShown(description),
    hasError: isShown(error),
    ariaLabel,
    ariaLabelledBy,
    ariaDescribedBy,
  });

  useFloating({ open: snapshot.open, anchorRef: triggerRef, floatingRef: panelRef, side, align, sideOffset: 6 });
  React.useLayoutEffect(() => {
    focusRef.current = findFocusedDay(panelRef.current, snapshot.focused);
    followFocusedDay(panelRef.current, snapshot.focused);
  }, [snapshot.focused, snapshot.open]);
  useOverlayLayer({
    id: `${controlId}-panel`,
    kind: 'popover',
    open: snapshot.open,
    contentRef: panelRef,
    anchorRef: triggerRef,
    initialFocusRef: focusRef,
    onRequestClose: () => send({ type: 'CLOSE' }),
  });
  useFormReset(triggerRef, () => {
    if (value === undefined) send({ type: 'SYNC_EXTERNAL', value: defaultValue ?? null });
  });

  return (
    <div {...mergePartProps(toPartProps(parts.root, __mkTheme), { className })} style={style}>
      <FieldLabel parts={parts} label={label} />
      <button {...mergePartProps(toPartProps(parts.trigger, __mkTheme), rest)} ref={mergedRef}>
        <span id={`${controlId}-value`} data-scope="date-picker" data-part="value" className="mk-glass-date-picker-value">
          {parts.triggerText}
        </span>
        <CalendarIcon />
      </button>
      {parts.hiddenInput ? <input {...toPartProps(parts.hiddenInput)} /> : null}
      <FieldMessages parts={parts} error={error} description={description} />
      {snapshot.open ? (
        <Portal>
          <div {...toPartProps(parts.panel)} ref={panelRef} style={FLOATING_STYLE}>
            <div {...toPartProps(parts.header)}>
              <button {...toPartProps(parts.previous)}>
                <ChevronLeftIcon />
              </button>
              <span {...toPartProps(parts.title)}>{parts.titleText}</span>
              <button {...toPartProps(parts.next)}>
                <ChevronRightIcon />
              </button>
            </div>
            <table {...toPartProps(parts.grid)}>
              <thead>
                <tr>
                  {parts.weekdays.map((weekday) => (
                    <th key={weekday.long} scope="col" abbr={weekday.long}>
                      {weekday.short}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {/* Keyed by place, so the focused button survives a change of month. */}
                {snapshot.weeks.map((week, row) => (
                  <tr key={row}>
                    {week.map((day, column) => (
                      <td key={column} role="gridcell">
                        <button {...toPartProps(parts.getDay(day))}>{day.day}</button>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Portal>
      ) : null}
    </div>
  );
});
