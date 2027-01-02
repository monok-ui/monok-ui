'use client';

import { isImeComposing } from '@monok-ui/dom/normalize';
import { logicalKey } from './internal/logical-key.js';
import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import { useMessages } from './internal/messages.js';
import type { Messages } from '../shared/messages.js';
import { CalendarIcon, ChevronLeftIcon, ChevronRightIcon, XIcon } from 'lucide-react';
import dayjs, { type Dayjs } from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat.js';
import { usePickerPanel } from './internal/use-picker-panel.js';

// Strict parsing plugin: rejects invalid dates like 2026-02-30 that native Date silently rolls over.
dayjs.extend(customParseFormat);

export type DatePickerSize = 'small' | 'middle' | 'large';

export type DatePickerStatus = 'error' | 'warning';

/** Selected value: YYYY-MM-DD in date mode, [start, end] in range mode, or null when cleared. */
export type DatePickerValue = string | [string, string] | null;

export interface DatePickerProps {
    /** Replaces built-in text of this component. */
    messages?: Partial<Messages>;
    /** Enables range selection for picking a start and end date together. */
    range?: boolean;
    /** Selection granularity: `date` (YYYY-MM-DD) or `month` (YYYY-MM, opens directly to the month grid). */
    picker?: 'date' | 'month';
    /** Controlled selected value: YYYY-MM-DD in date mode, [start, end] in range mode, or null when cleared. */
    value?: DatePickerValue;
    /** Default uncontrolled value: YYYY-MM-DD in date mode, or [start, end] in range mode. */
    defaultValue?: string | [string, string];
    /** Called with the new value: YYYY-MM-DD in date mode, [start, end] in range mode, or null when cleared. */
    onChange?: (value: DatePickerValue) => void;
    /** Placeholder text. */
    placeholder?: string;
    /** Whether it is disabled. */
    disabled?: boolean;
    /** Whether to show a clear button. */
    allowClear?: boolean;
    /** Input size. */
    size?: DatePickerSize;
    /** Validation status. */
    status?: DatePickerStatus;
    /** Display format using dayjs core tokens (such as YYYY, MM, DD, M, D, HH, mm, ss, ddd). Defaults to YYYY-MM-DD. */
    format?: string;
    /** Returns true to disable a date. In single-month mode, a month is disabled only when every date in it is disabled. */
    disabledDate?: (date: Date) => boolean;
    /** Controlled open state of the panel. */
    open?: boolean;
    /** Called when the panel open state changes. */
    onOpenChange?: (open: boolean) => void;
    /** Whether to show the Today shortcut button in the panel footer. */
    showToday?: boolean;
    /** Accessible label used when no visible label is present. */
    'aria-label'?: string;
    /** ID of an external visible label element. */
    'aria-labelledby'?: string;
    /** Extra CSS class name. */
    className?: string;
    /** Inline styles. */
    style?: React.CSSProperties;
}


/** Date grid is always padded to 6 rows × 7 columns. */
const GRID_CELLS = 42;

/** Parses YYYY-MM-DD / YYYY-M-D / YYYY-MM in strict mode, returning null for invalid input without native Date rollover. */
const parseValue = (value: string | null | undefined): Dayjs | null => {
    if (!value) return null;
    const parsed = dayjs(value, ['YYYY-MM-DD', 'YYYY-M-D', 'YYYY-MM'], true);
    return parsed.isValid() ? parsed : null;
};

/** Formats a date as YYYY-MM-DD. */
const toValue = (date: Dayjs) => date.format('YYYY-MM-DD');

/** Formats a date as YYYY-MM (the value used in month picker mode). */
const toMonthValue = (date: Dayjs) => date.format('YYYY-MM');

const isSameDay = (a: Dayjs, b: Dayjs) => a.isSame(b, 'day');

const isSameMonth = (a: Dayjs, b: Dayjs) => a.isSame(b, 'month');

/** Parses a [start, end] range value, returning null if it is not an array or either end is invalid. */
const parseRange = (value: DatePickerValue): [Dayjs, Dayjs] | null => {
    if (!value || typeof value === 'string') return null;
    const start = parseValue(value[0]);
    const end = parseValue(value[1]);
    return start && end ? [start, end] : null;
};

export const DatePicker: React.FC<DatePickerProps> = ({
    messages,
    value,
    defaultValue,
    onChange,
    range = false,
    picker = 'date',
    placeholder,
    disabled = false,
    allowClear = false,
    size = 'middle',
    status,
    format = picker === 'month' ? 'YYYY-MM' : 'YYYY-MM-DD',
    disabledDate,
    open: openProp,
    onOpenChange,
    showToday = true,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledBy,
    className,
    style,
}) => {
    const t = useMessages(messages);
    const [innerValue, setInnerValue] = useState<DatePickerValue>(defaultValue ?? null);
    const [innerOpen, setInnerOpen] = useState(false);
    const [viewDate, setViewDate] = useState(
        () => parseValue(typeof defaultValue === 'string' ? defaultValue : null) ?? dayjs()
    );
    const [mode, setMode] = useState<'date' | 'month' | 'year'>('date');
    const [focusedDate, setFocusedDate] = useState(
        () => parseValue(typeof defaultValue === 'string' ? defaultValue : null) ?? dayjs()
    );
    const [rangeStart, setRangeStart] = useState<Dayjs | null>(null);
    const [rangeEnd, setRangeEnd] = useState<Dayjs | null>(null);
    const [hoverDate, setHoverDate] = useState<Dayjs | null>(null);
    /** Pending date in single-date mode (selected but not yet confirmed). */
    const [pendingDate, setPendingDate] = useState<Dayjs | null>(null);
    const isControlled = value !== undefined;
    const currentValue: DatePickerValue = isControlled ? (value ?? null) : innerValue;
    const selectedDate = range ? null : parseValue(typeof currentValue === 'string' ? currentValue : null);
    const selectedRange = range ? parseRange(currentValue) : null;
    const open = openProp !== undefined ? openProp : innerOpen;

    const idPrefix = `mk-island-date-picker-${useId().replace(/:/g, '')}`;
    const panelId = `${idPrefix}-panel`;

    // Ref holding the current value for resetting the view when the panel opens, so value changes do not trigger a reset.
    const valueRef = useRef(currentValue);
    useEffect(() => {
        valueRef.current = currentValue;
    }, [currentValue]);

    const setOpen = useCallback(
        (next: boolean) => {
            if (openProp === undefined) setInnerOpen(next);
            onOpenChange?.(next);
        },
        [openProp, onOpenChange]
    );

    const { triggerRef, renderPanel, visible, closing, closePanel, onBlur, onKeyDownCapture } = usePickerPanel(
        open,
        () => {
            setOpen(false);
            setRangeStart(null);
            setRangeEnd(null);
            setHoverDate(null);
            setPendingDate(null);
        }
    );

    useEffect(() => {
        if (!open) return;
        const current = valueRef.current;
        const base = range
            ? (parseRange(current)?.[0] ?? dayjs())
            : (parseValue(typeof current === 'string' ? current : null) ?? dayjs());
        setViewDate(base);
        setFocusedDate(base);
        setMode(picker === 'month' && !range ? 'month' : 'date');
        setRangeStart(null);
        setRangeEnd(null);
        setHoverDate(null);
        setPendingDate(null);
    }, [open, range, picker]);

    const isSelectionDisabled = useCallback(
        (date: Dayjs) => {
            if (!disabledDate) return false;
            if (range || picker !== 'month') return disabledDate(date.toDate());
            const start = date.startOf('month');
            const days = start.daysInMonth();
            for (let day = 1; day <= days; day++) {
                if (!disabledDate(start.date(day).toDate())) return false;
            }
            return true;
        },
        [disabledDate, picker, range]
    );

    // Selecting a date only updates the pending value; clicking confirm commits it and closes the panel.
    const selectDate = useCallback(
        (date: Dayjs) => {
            if (isSelectionDisabled(date)) return;
            if (!range) {
                setPendingDate(date);
                return;
            }
            // Range mode: first click sets the start date, second click sets the end date.
            if (!rangeStart) {
                setRangeStart(date);
                return;
            }
            if (date.isBefore(rangeStart, 'day')) {
                // Second click is earlier than the start date: treat it as the new start date.
                setRangeStart(date);
                return;
            }
            setRangeEnd(date);
        },
        [isSelectionDisabled, range, rangeStart]
    );

    const handleClear = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (!isControlled) setInnerValue(null);
        onChange?.(null);
        triggerRef.current?.focus();
    };

    const shiftView = (yearDelta: number, monthDelta = 0) => {
        setViewDate(viewDate.date(1).add(yearDelta, 'year').add(monthDelta, 'month'));
    };

    const [today, setToday] = useState(() => dayjs().startOf('day'));
    useEffect(() => {
        if (!open || range) return;
        let timer: number;
        const refresh = () => {
            const now = dayjs();
            const start = now.startOf('day');
            setToday((previous) => (previous.isSame(start) ? previous : start));
            timer = window.setTimeout(refresh, start.add(1, 'day').diff(now));
        };
        refresh();
        return () => window.clearTimeout(timer);
    }, [open, range]);

    const handleToday = () => {
        // In background tabs, the midnight timer may fire after the user clicks.
        const current = dayjs().startOf('day');
        setViewDate(current.date(1));
        setFocusedDate(current);
        setMode(picker === 'month' ? 'month' : 'date');
        selectDate(current);
    };

    // Confirm: commits the pending value and closes the panel; closes without committing if unset or incomplete.
    const confirmDate = () => {
        if (!range) {
            if (pendingDate && !isSelectionDisabled(pendingDate)) {
                const next = picker === 'month' ? toMonthValue(pendingDate) : toValue(pendingDate);
                if (!isControlled) setInnerValue(next);
                onChange?.(next);
            }
            closePanel();
            triggerRef.current?.focus();
            return;
        }
        if (rangeStart && rangeEnd && !disabledDate?.(rangeStart.toDate()) && !disabledDate?.(rangeEnd.toDate())) {
            const next: [string, string] = [toValue(rangeStart), toValue(rangeEnd)];
            if (!isControlled) setInnerValue(next);
            onChange?.(next);
        }
        closePanel();
        triggerRef.current?.focus();
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
        if (disabled || closing || isImeComposing(e)) return;
        const key = logicalKey(e);
        // The panel and clear button handle native activation keys themselves; Escape still closes from inside the panel.
        if (e.target !== triggerRef.current && key !== 'Escape') return;
        if (!open) {
            if (key === 'Enter' || key === ' ' || key === 'ArrowDown' || key === 'ArrowUp') {
                e.preventDefault();
                setOpen(true);
            }
            return;
        }
        if (key === 'Escape') {
            e.preventDefault();
            closePanel();
            triggerRef.current?.focus();
            return;
        }
        if (key === 'Enter' || key === ' ') {
            e.preventDefault();
            if (mode === 'date') {
                selectDate(focusedDate);
            } else if (mode === 'month') {
                if (picker === 'month' && !range) {
                    // Month picker mode: Enter sets the pending month.
                    selectDate(viewDate.date(1));
                } else {
                    setViewDate(viewDate.date(1));
                    setFocusedDate(viewDate.date(1));
                    setMode('date');
                }
            } else {
                setFocusedDate(viewDate.date(1));
                setMode('month');
            }
            return;
        }
        if (key === 'ArrowLeft' || key === 'ArrowRight' || key === 'ArrowUp' || key === 'ArrowDown') {
            e.preventDefault();
            const delta = key === 'ArrowLeft' ? -1 : key === 'ArrowRight' ? 1 : key === 'ArrowUp' ? -7 : 7;
            if (mode === 'date') {
                const next = focusedDate.add(delta, 'day');
                setFocusedDate(next);
                if (!isSameMonth(next, viewDate)) setViewDate(next.date(1));
            } else if (mode === 'month') {
                const next = viewDate.add(delta, 'month').date(1);
                setViewDate(next);
                setFocusedDate(next);
            } else {
                const next = viewDate.add(delta, 'year').date(1);
                setViewDate(next);
                setFocusedDate(next);
            }
            return;
        }
        if (key === 'PageUp' || key === 'PageDown') {
            e.preventDefault();
            const delta = key === 'PageUp' ? -1 : 1;
            if (mode === 'date') {
                const next = viewDate.add(delta, 'month').date(1);
                setViewDate(next);
                setFocusedDate(next.date(Math.min(focusedDate.date(), next.daysInMonth())));
            } else if (mode === 'month') {
                const next = viewDate.add(delta, 'year').date(1);
                setViewDate(next);
                setFocusedDate(next);
            } else {
                const next = viewDate.add(delta * 10, 'year').date(1);
                setViewDate(next);
                setFocusedDate(next);
            }
        }
    };

    // Builds the date grid: always 6 rows × 7 columns, padded with adjacent months.
    const buildCells = (vDate: Dayjs): Dayjs[] => {
        const first = vDate.date(1);
        // Number of leading days from the previous month based on the weekday of the 1st (Sunday start).
        const gridStart = first.subtract(first.day(), 'day');
        return Array.from({ length: GRID_CELLS }, (_, i) => gridStart.add(i, 'day'));
    };

    // Renders the weekday header and date grid for a month (shared by both range panels).
    const renderDayGrid = (vDate: Dayjs) => {
        const vMonth = vDate.month();
        return (
            <>
                <div className="mk-island-date-picker-week-row">
                    {t.weekdays.map((w) => (
                        <div key={w} className="mk-island-date-picker-week-cell">
                            {w}
                        </div>
                    ))}
                </div>
                <div className="mk-island-date-picker-grid">
                    {buildCells(vDate).map((cell) => {
                        const disabledCell = disabledDate?.(cell.toDate()) === true;
                        const isToday = isSameDay(cell, today);
                        const outside = cell.month() !== vMonth;
                        let selected = false;
                        let rangeStartCell = false;
                        let rangeEndCell = false;
                        let inRange = false;
                        if (range) {
                            // Effective range endpoints: an in-progress selection (preview) takes precedence over the committed range.
                            let effStart: Dayjs | null = null;
                            let effEnd: Dayjs | null = null;
                            if (rangeStart) {
                                if (rangeEnd) {
                                    // Both start and end are picked: highlight the pending range.
                                    effStart = rangeStart;
                                    effEnd = rangeEnd;
                                } else if (hoverDate && hoverDate.isBefore(rangeStart, 'day')) {
                                    // Reverse preview: hovered date acts as the potential new start date.
                                    effStart = hoverDate;
                                    effEnd = rangeStart;
                                } else {
                                    effStart = rangeStart;
                                    effEnd = hoverDate && hoverDate.isAfter(rangeStart, 'day') ? hoverDate : rangeStart;
                                }
                            } else if (selectedRange) {
                                effStart = selectedRange[0];
                                effEnd = selectedRange[1];
                            }
                            if (effStart && effEnd) {
                                rangeStartCell = isSameDay(cell, effStart);
                                rangeEndCell = isSameDay(cell, effEnd);
                                inRange = cell.isAfter(effStart, 'day') && cell.isBefore(effEnd, 'day');
                            }
                        } else {
                            const activeDate = pendingDate ?? selectedDate;
                            selected = !!activeDate && isSameDay(cell, activeDate);
                        }
                        const cls = [
                            'mk-island-date-picker-day-cell',
                            outside && 'mk-island-date-picker-day-cell-outside',
                            // Do not highlight today in range mode.
                            !range && isToday && 'mk-island-date-picker-day-cell-today',
                            selected && 'mk-island-date-picker-day-cell-selected',
                            rangeStartCell && 'mk-island-date-picker-day-cell-range-start',
                            rangeEndCell && 'mk-island-date-picker-day-cell-range-end',
                            inRange && 'mk-island-date-picker-day-cell-in-range',
                            disabledCell && 'mk-island-date-picker-day-cell-disabled',
                        ]
                            .filter(Boolean)
                            .join(' ');
                        return (
                            <button
                                key={cell.valueOf()}
                                type="button"
                                className={cls}
                                aria-label={t.fullDate(cell.year(), cell.month(), cell.date())}
                                aria-disabled={disabledCell || undefined}
                                disabled={disabledCell}
                                onClick={() => selectDate(cell)}
                                onMouseEnter={() => range && setHoverDate(cell)}
                                onMouseLeave={() => range && setHoverDate(null)}
                                onMouseDown={(e) => e.preventDefault()}
                            >
                                {cell.date()}
                            </button>
                        );
                    })}
                </div>
            </>
        );
    };

    const year = viewDate.year();
    const month = viewDate.month();
    const startYear = Math.floor(year / 10) * 10;
    const yearCells = Array.from({ length: 12 }, (_, i) => startYear - 1 + i);

    const triggerCls = [
        'mk-island-date-picker-trigger',
        `mk-island-date-picker-trigger-${size}`,
        status && `mk-island-date-picker-trigger-${status}`,
        open && 'mk-island-date-picker-trigger-open',
    ]
        .filter(Boolean)
        .join(' ');

    return (
        <div
            className={['mk-island mk-island-date-picker-wrapper', disabled && 'mk-island-date-picker-wrapper-disabled', className].filter(Boolean).join(' ')}
            style={style}
            onKeyDown={handleKeyDown}
            onKeyDownCapture={onKeyDownCapture}
            onBlur={onBlur}
        >
            <div
                ref={triggerRef}
                role="combobox"
                aria-expanded={open}
                aria-haspopup="dialog"
                aria-controls={open ? panelId : undefined}
                aria-disabled={disabled || undefined}
                aria-label={ariaLabel}
                aria-labelledby={ariaLabelledBy}
                tabIndex={disabled ? -1 : 0}
                className={triggerCls}
                onClick={() => !disabled && !closing && setOpen(!open)}
            >
                {range ? (
                    open && rangeStart ? (
                        // Selection in progress: show the pending start and end dates live.
                        <>
                            <span className="mk-island-date-picker-value">{rangeStart.format(format)}</span>
                            <span className="mk-island-date-picker-range-divider" aria-hidden />
                            <span className={rangeEnd ? 'mk-island-date-picker-value' : 'mk-island-date-picker-placeholder'}>
                                {rangeEnd ? rangeEnd.format(format) : (placeholder ?? t.datePlaceholder)}
                            </span>
                        </>
                    ) : selectedRange ? (
                        <>
                            <span className="mk-island-date-picker-value">{selectedRange[0].format(format)}</span>
                            <span className="mk-island-date-picker-range-divider" aria-hidden />
                            <span className="mk-island-date-picker-value">{selectedRange[1].format(format)}</span>
                        </>
                    ) : (
                        <span className="mk-island-date-picker-placeholder">{(placeholder ?? t.datePlaceholder)}</span>
                    )
                ) : (
                    <span className={currentValue || (open && pendingDate) ? 'mk-island-date-picker-value' : 'mk-island-date-picker-placeholder'}>
                        {open && pendingDate
                            ? pendingDate.format(format)
                            : selectedDate
                              ? selectedDate.format(format)
                              : (placeholder ?? t.datePlaceholder)}
                    </span>
                )}
                {allowClear && currentValue && !disabled && (
                    <button
                        type="button"
                        className="mk-island-date-picker-clear"
                        aria-label={t.clearDate}
                        onClick={handleClear}
                        onMouseDown={(e) => e.preventDefault()}
                    >
                        <XIcon size={16} strokeWidth={2.5} aria-hidden />
                    </button>
                )}
                <span className="mk-island-date-picker-calendar-icon" aria-hidden>
                    <CalendarIcon size={16} strokeWidth={2.25} aria-hidden />
                </span>
            </div>
            {renderPanel?.(
                <div
                    id={panelId}
                    role="dialog"
                    onMouseDown={(event) => event.preventDefault()}
                    aria-label={range ? t.chooseDateRange : t.chooseDate}
                    className={`mk-island-date-picker-panel ${range ? 'mk-island-date-picker-panel-range' : ''} ${
                        closing ? 'mk-island-date-picker-panel-closing' : visible ? 'mk-island-date-picker-panel-visible' : ''
                    }`}
                >
                    {range ? (
                        <>
                            <div className="mk-island-date-picker-range-panels">
                                {[viewDate, viewDate.date(1).add(1, 'month')].map((panelDate, idx) => (
                                    <div key={panelDate.valueOf()} className="mk-island-date-picker-range-panel">
                                        <div className="mk-island-date-picker-header">
                                            <div className="mk-island-date-picker-header-group">
                                                {idx === 0 && (
                                                    <button
                                                        type="button"
                                                        className="mk-island-date-picker-nav-btn"
                                                        aria-label={t.previousYear}
                                                        onClick={() => shiftView(-1, 0)}
                                                    >
                                                        <ChevronLeftIcon className="mk-island-date-picker-nav-icon" size={14} strokeWidth={2.5} aria-hidden />
                                                    </button>
                                                )}
                                                {idx === 0 && (
                                                    <button
                                                        type="button"
                                                        className="mk-island-date-picker-nav-btn"
                                                        aria-label={t.previousMonth}
                                                        onClick={() => shiftView(0, -1)}
                                                    >
                                                        <ChevronLeftIcon size={14} strokeWidth={2.5} aria-hidden />
                                                    </button>
                                                )}
                                            </div>
                                            <span className="mk-island-date-picker-year-label">
                                                {t.monthAndYear(panelDate.year(), panelDate.month())}
                                            </span>
                                            <div className="mk-island-date-picker-header-group">
                                                {idx === 1 && (
                                                    <button
                                                        type="button"
                                                        className="mk-island-date-picker-nav-btn"
                                                        aria-label={t.nextMonth}
                                                        onClick={() => shiftView(0, 1)}
                                                    >
                                                        <ChevronRightIcon size={14} strokeWidth={2.5} aria-hidden />
                                                    </button>
                                                )}
                                                {idx === 1 && (
                                                    <button
                                                        type="button"
                                                        className="mk-island-date-picker-nav-btn"
                                                        aria-label={t.nextYear}
                                                        onClick={() => shiftView(1, 0)}
                                                    >
                                                        <ChevronRightIcon className="mk-island-date-picker-nav-icon" size={14} strokeWidth={2.5} aria-hidden />
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                        {renderDayGrid(panelDate)}
                                    </div>
                                ))}
                            </div>
                            <div className="mk-island-date-picker-footer">
                                <button type="button" className="mk-island-date-picker-confirm-btn" onClick={confirmDate}>
                                    {t.confirm}
                                </button>
                            </div>
                        </>
                    ) : (
                        <>
                            <div className="mk-island-date-picker-header">
                                <div className="mk-island-date-picker-header-group">
                                    <button
                                        type="button"
                                        className="mk-island-date-picker-nav-btn"
                                        aria-label={t.previousYear}
                                        onClick={() => (mode === 'year' ? shiftView(-10, 0) : shiftView(-1, 0))}
                                    >
                                        <ChevronLeftIcon className="mk-island-date-picker-nav-icon" size={14} strokeWidth={2.5} aria-hidden />
                                    </button>
                                    {mode === 'date' && (
                                        <button
                                            type="button"
                                            className="mk-island-date-picker-nav-btn"
                                            aria-label={t.previousMonth}
                                            onClick={() => shiftView(0, -1)}
                                        >
                                            <ChevronLeftIcon size={14} strokeWidth={2.5} aria-hidden />
                                        </button>
                                    )}
                                </div>
                                {mode === 'date' && (
                                    <button type="button" className="mk-island-date-picker-label-btn" onClick={() => setMode('year')}>
                                        {t.monthAndYear(year, month)}
                                    </button>
                                )}
                                {mode === 'month' && (
                                    <button type="button" className="mk-island-date-picker-label-btn" onClick={() => setMode('year')}>
                                        {t.year(year)}
                                    </button>
                                )}
                                {mode === 'year' && (
                                    <span className="mk-island-date-picker-year-label">
                                        {t.yearRange(startYear, startYear + 9)}
                                    </span>
                                )}
                                <div className="mk-island-date-picker-header-group">
                                    {mode === 'date' && (
                                        <button
                                            type="button"
                                            className="mk-island-date-picker-nav-btn"
                                            aria-label={t.nextMonth}
                                            onClick={() => shiftView(0, 1)}
                                        >
                                            <ChevronRightIcon size={14} strokeWidth={2.5} aria-hidden />
                                        </button>
                                    )}
                                    <button
                                        type="button"
                                        className="mk-island-date-picker-nav-btn"
                                        aria-label={t.nextYear}
                                        onClick={() => (mode === 'year' ? shiftView(10, 0) : shiftView(1, 0))}
                                    >
                                        <ChevronRightIcon className="mk-island-date-picker-nav-icon" size={14} strokeWidth={2.5} aria-hidden />
                                    </button>
                                </div>
                            </div>
                            {mode === 'date' && <>{renderDayGrid(viewDate)}</>}
                            {mode === 'month' && (
                                <div className="mk-island-date-picker-grid3x4">
                                    {t.monthsShort.map((label, i) => {
                                        const picked = viewDate.date(1).month(i);
                                        const activeDate = pendingDate ?? selectedDate;
                                        const selected =
                                            !!activeDate && activeDate.year() === year && activeDate.month() === i;
                                        return (
                                            <button
                                                key={label}
                                                type="button"
                                                className={`mk-island-date-picker-month-cell ${selected ? 'mk-island-date-picker-month-cell-selected' : ''}`}
                                                aria-label={t.months[i]}
                                                disabled={picker === 'month' && !range && isSelectionDisabled(picked)}
                                                onClick={() => {
                                                    if (picker === 'month' && !range) {
                                                        // Month picker mode: clicking sets the pending month.
                                                        selectDate(picked);
                                                    } else {
                                                        setViewDate(picked);
                                                        setFocusedDate(picked);
                                                        setMode('date');
                                                    }
                                                }}
                                            >
                                                {label}
                                            </button>
                                        );
                                    })}
                                </div>
                            )}
                            {mode === 'year' && (
                                <div className="mk-island-date-picker-grid3x4">
                                    {yearCells.map((y) => {
                                        const selected = selectedDate?.year() === y;
                                        return (
                                            <button
                                                key={y}
                                                type="button"
                                                className={`mk-island-date-picker-year-cell ${selected ? 'mk-island-date-picker-year-cell-selected' : ''}`}
                                                aria-label={t.year(y)}
                                                onClick={() => {
                                                    setViewDate(viewDate.year(y).month(month).date(1));
                                                    setFocusedDate(viewDate.year(y).month(month).date(1));
                                                    setMode('month');
                                                }}
                                            >
                                                {y}
                                            </button>
                                        );
                                    })}
                                </div>
                            )}
                            {(mode === 'date' || (picker === 'month' && mode === 'month')) && (
                                <div className="mk-island-date-picker-footer">
                                    {showToday && (
                                        <button
                                            type="button"
                                            className="mk-island-date-picker-today-btn"
                                            disabled={isSelectionDisabled(today)}
                                            onClick={handleToday}
                                        >
                                            {t.today}
                                        </button>
                                    )}
                                    <button type="button" className="mk-island-date-picker-confirm-btn" onClick={confirmDate}>
                                        {t.confirm}
                                    </button>
                                </div>
                            )}
                        </>
                    )}
                </div>
            )}
        </div>
    );
};

DatePicker.displayName = 'DatePicker';
