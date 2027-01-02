'use client';

import { isImeComposing } from '@monok-ui/dom/normalize';
import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import { useMessages } from './internal/messages.js';
import type { Messages } from '../shared/messages.js';
import { ClockIcon, XIcon } from 'lucide-react';
import dayjs from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat.js';
import { usePickerPanel } from './internal/use-picker-panel.js';

// Strict parse plugin: rejects out-of-range values like 24:00:00 / 09:60:00 instead of lenient parsing carrying over to the next day / hour
dayjs.extend(customParseFormat);

export type TimePickerSize = 'small' | 'middle' | 'large';

export type TimePickerStatus = 'error' | 'warning';

/** Hours, minutes and seconds object. */
export type TimePart = { h: number; m: number; s: number };

export interface TimePickerProps {
    /** Replaces built-in text of this component. */
    messages?: Partial<Messages>;
    /** Currently selected time (controlled), in HH:mm:ss format; pass null when cleared. */
    value?: string | null;
    /** Default selected time (uncontrolled), in HH:mm:ss format. */
    defaultValue?: string;
    /** Called when the value changes; passes null when cleared. */
    onChange?: (value: string | null) => void;
    /** Placeholder text. */
    placeholder?: string;
    /** Whether it is disabled. */
    disabled?: boolean;
    /** Whether clearing with one click is allowed. */
    allowClear?: boolean;
    /** Size. */
    size?: TimePickerSize;
    /** Validation status. */
    status?: TimePickerStatus;
    /** Display format, supporting dayjs core time tokens (HH / mm / ss / h / A etc.), default HH:mm:ss; the seconds column is shown in the panel when it contains ss.
     *  Time values carry no date, so do not use date tokens — they would render the internal anchor date. */
    format?: string;
    /** Hour step (default 1). */
    hourStep?: number;
    /** Minute step (default 1). */
    minuteStep?: number;
    /** Second step (default 1). */
    secondStep?: number;
    /** Controlled open state. */
    open?: boolean;
    /** Called when the open state changes. */
    onOpenChange?: (open: boolean) => void;
    /** Accessible label exposed to assistive technology (used when there is no visible label). */
    'aria-label'?: string;
    /** Id of an external visible label to associate with. */
    'aria-labelledby'?: string;
    /** Extra class name. */
    className?: string;
    /** Inline style. */
    style?: React.CSSProperties;
}

const pad2 = (n: number) => `${n}`.padStart(2, '0');

// Time values have no date; a fixed anchor keeps parsing/formatting unaffected by daylight-saving gaps in the host time zone on the current day
const TIME_ANCHOR = '2000-01-01';

// Matches the old regex: fields allow 1–2 digits and seconds may be omitted.
// Write the anchor date as tokens: strict parsing does not accept literal dates in the format string.
const TIME_PARSE_FORMATS = ['H', 'HH'].flatMap((hour) =>
    ['m', 'mm'].flatMap((minute) => [
        `YYYY-MM-DD ${hour}:${minute}`,
        `YYYY-MM-DD ${hour}:${minute}:s`,
        `YYYY-MM-DD ${hour}:${minute}:ss`,
    ])
);

/** Parse an HH:mm:ss string into a hours/minutes/seconds object, returning null for invalid input. */
const parseTime = (value: string | null | undefined): TimePart | null => {
    if (!value) return null;
    const parsed = dayjs(`${TIME_ANCHOR} ${value}`, TIME_PARSE_FORMATS, true);
    if (!parsed.isValid()) return null;
    return { h: parsed.hour(), m: parsed.minute(), s: parsed.second() };
};

/** Attach hours/minutes/seconds to the fixed anchor, for formatting/serialization only. */
const toDayjs = (part: TimePart) => dayjs(TIME_ANCHOR).hour(part.h).minute(part.m).second(part.s);

/** Serialize hours/minutes/seconds as HH:mm:ss. */
const toValue = (part: TimePart) => toDayjs(part).format('HH:mm:ss');

/** Format the time according to a dayjs format template. */
const formatTime = (part: TimePart, format: string) => toDayjs(part).format(format);

/** Whether the panel shows the seconds column: unescaped ss in format. */
const hasSeconds = (format: string) => format.replace(/\[[^\]]*]/g, '').includes('ss');

export const TimePicker: React.FC<TimePickerProps> = ({
    messages,
    value,
    defaultValue,
    onChange,
    placeholder,
    disabled = false,
    allowClear = false,
    size = 'middle',
    status,
    format = 'HH:mm:ss',
    hourStep = 1,
    minuteStep = 1,
    secondStep = 1,
    open: openProp,
    onOpenChange,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledBy,
    className,
    style,
}) => {
    const t = useMessages(messages);
    const [innerValue, setInnerValue] = useState<string | null>(defaultValue ?? null);
    const [innerOpen, setInnerOpen] = useState(false);
    const [pending, setPending] = useState<TimePart | null>(() => parseTime(defaultValue));
    const hourListRef = useRef<HTMLDivElement>(null);
    const minuteListRef = useRef<HTMLDivElement>(null);
    const secondListRef = useRef<HTMLDivElement>(null);

    const isControlled = value !== undefined;
    const currentValue = isControlled ? (value ?? null) : innerValue;
    const parsed = parseTime(currentValue);
    const open = openProp !== undefined ? openProp : innerOpen;

    const idPrefix = `mk-island-time-picker-${useId().replace(/:/g, '')}`;
    const panelId = `${idPrefix}-panel`;

    // Ref holding the current value used to reset the pending value when the panel opens, avoiding a reset triggered by the value change itself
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
        () => setOpen(false)
    );

    const hasPanel = Boolean(renderPanel);
    useEffect(() => {
        if (!hasPanel) return;
        const part = parseTime(valueRef.current) ?? { h: 0, m: 0, s: 0 };
        setPending(part);
        const center = (list: HTMLDivElement | null, unit: number, step: number) => {
            if (!list) return;
            const item = list.children[Math.floor(unit / Math.max(1, step))];
            if (!(item instanceof HTMLElement)) return;
            list.scrollTop = item.offsetTop - list.offsetTop + (item.offsetHeight - list.clientHeight) / 2;
        };
        center(hourListRef.current, part.h, hourStep);
        center(minuteListRef.current, part.m, minuteStep);
        if (hasSeconds(format)) center(secondListRef.current, part.s, secondStep);
    }, [hasPanel, format, hourStep, minuteStep, secondStep]);

    // Clicking a column value: updates the pending time (shown live in the trigger)
    const pickUnit = (part: TimePart) => setPending(part);

    // Now: set the pending time to the current time
    const setNow = () => {
        const now = dayjs();
        setPending({ h: now.hour(), m: now.minute(), s: now.second() });
    };

    // Confirm: commit when the value has changed, then close the panel
    const confirmTime = () => {
        if (!pending) return;
        const next = toValue(pending);
        if (next !== currentValue) {
            if (!isControlled) setInnerValue(next);
            onChange?.(next);
        }
        closePanel();
        triggerRef.current?.focus();
    };

    const handleClear = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (!isControlled) setInnerValue(null);
        onChange?.(null);
        triggerRef.current?.focus();
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
        if (disabled || closing || isImeComposing(e)) return;
        const { key } = e;
        // The panel and clear button handle their own native activation keys, while Escape can still close from inside the panel.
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
        } else if (key === 'Enter') {
            e.preventDefault();
            confirmTime();
        }
    };

    const base = pending ?? { h: 0, m: 0, s: 0 };
    const hours = Array.from({ length: 24 }, (_, i) => i).filter((h) => h % Math.max(1, hourStep) === 0);
    const minutes = Array.from({ length: 60 }, (_, i) => i).filter((m) => m % Math.max(1, minuteStep) === 0);
    const seconds = hasSeconds(format)
        ? Array.from({ length: 60 }, (_, i) => i).filter((s) => s % Math.max(1, secondStep) === 0)
        : [];

    const triggerCls = [
        'mk-island-time-picker-trigger',
        `mk-island-time-picker-trigger-${size}`,
        status && `mk-island-time-picker-trigger-${status}`,
        open && 'mk-island-time-picker-trigger-open',
    ]
        .filter(Boolean)
        .join(' ');

    return (
        <div
            className={['mk-island mk-island-time-picker-wrapper', disabled && 'mk-island-time-picker-wrapper-disabled', className].filter(Boolean).join(' ')}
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
                <span className={currentValue ? 'mk-island-time-picker-value' : 'mk-island-time-picker-placeholder'}>
                    {open && pending ? formatTime(pending, format) : parsed ? formatTime(parsed, format) : (placeholder ?? t.timePlaceholder)}
                </span>
                {allowClear && currentValue && !disabled && (
                    <button
                        type="button"
                        className="mk-island-time-picker-clear"
                        aria-label={t.clearTime}
                        onClick={handleClear}
                        onMouseDown={(e) => e.preventDefault()}
                    >
                        <XIcon size={16} strokeWidth={2.5} aria-hidden />
                    </button>
                )}
                <span className="mk-island-time-picker-clock-icon" aria-hidden>
                    <ClockIcon size={16} strokeWidth={2.25} aria-hidden />
                </span>
            </div>
            {renderPanel?.(
                <div
                    id={panelId}
                    role="dialog"
                    onMouseDown={(event) => event.preventDefault()}
                    aria-label={t.chooseTime}
                    className={`mk-island-time-picker-panel ${!hasSeconds(format) ? 'mk-island-time-picker-panel-no-seconds' : ''} ${
                        closing ? 'mk-island-time-picker-panel-closing' : visible ? 'mk-island-time-picker-panel-visible' : ''
                    }`}
                >
                    <div className="mk-island-time-picker-columns">
                        <div className="mk-island-time-picker-column">
                            <div className="mk-island-time-picker-column-title">{t.hour}</div>
                            <div ref={hourListRef} className="mk-island-time-picker-column-list">
                                {hours.map((h) => (
                                    <button
                                        key={h}
                                        type="button"
                                        className={`mk-island-time-picker-option ${base.h === h ? 'mk-island-time-picker-option-selected' : ''}`}
                                        aria-label={t.hours(String(h))}
                                        onClick={() => pickUnit({ ...base, h })}
                                    >
                                        {pad2(h)}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div className="mk-island-time-picker-column">
                            <div className="mk-island-time-picker-column-title">{t.minute}</div>
                            <div ref={minuteListRef} className="mk-island-time-picker-column-list">
                                {minutes.map((m) => (
                                    <button
                                        key={m}
                                        type="button"
                                        className={`mk-island-time-picker-option ${base.m === m ? 'mk-island-time-picker-option-selected' : ''}`}
                                        aria-label={t.minutes(String(m))}
                                        onClick={() => pickUnit({ ...base, m })}
                                    >
                                        {pad2(m)}
                                    </button>
                                ))}
                            </div>
                        </div>
                        {seconds.length > 0 && (
                            <div className="mk-island-time-picker-column">
                                <div className="mk-island-time-picker-column-title">{t.second}</div>
                                <div ref={secondListRef} className="mk-island-time-picker-column-list">
                                    {seconds.map((s) => (
                                        <button
                                            key={s}
                                            type="button"
                                            className={`mk-island-time-picker-option ${base.s === s ? 'mk-island-time-picker-option-selected' : ''}`}
                                            aria-label={t.seconds(String(s))}
                                            onClick={() => pickUnit({ ...base, s })}
                                        >
                                            {pad2(s)}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                    <div className="mk-island-time-picker-footer">
                        <button type="button" className="mk-island-time-picker-footer-btn" onClick={setNow}>
                            {t.now}
                        </button>
                        <button type="button" className="mk-island-time-picker-confirm-btn" onClick={confirmTime}>
                            {t.confirm}
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

TimePicker.displayName = 'TimePicker';
