'use client';

import { logicalKey } from './internal/logical-key.js';
import { isImeComposing } from '@monok-ui/dom/normalize';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useMessages } from './internal/messages.js';
import type { Messages } from '../shared/messages.js';
import { CalendarIcon, ChevronLeftIcon, ChevronRightIcon } from 'lucide-react';
import dayjs, { type Dayjs } from 'dayjs';

export type CalendarColor = 'teal' | 'amber' | 'coral' | 'green' | 'purple';

/** Calendar event: use the same date for a single day, or different start / end values for multi-day spans. */
export interface CalendarEvent {
    /** Event content. */
    title: React.ReactNode;
    /** Start date as a YYYY-MM-DD string or dayjs object. */
    start: string | Dayjs;
    /** End date. Defaults to start when omitted; renders as a continuous multi-day bar when provided. */
    end?: string | Dayjs;
    /** Event color. Defaults to teal. */
    color?: CalendarColor;
    /** Whether to show the start time (HH:mm) on the first segment of the event bar (not repeated on wrapped weeks). */
    showTime?: boolean;
}

export interface CalendarProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'defaultValue' | 'onChange'> {
    /** Replaces built-in text of this component. */
    messages?: Partial<Messages>;
    /** Currently selected date (controlled), YYYY-MM-DD. */
    value?: string;
    /** Default selected date (uncontrolled), YYYY-MM-DD. Defaults to today when omitted. */
    defaultValue?: string;
    /** Month currently displayed by the panel (controlled), YYYY-MM or YYYY-MM-DD. Must be updated via onPanelChange, otherwise the panel cannot change months. */
    panelValue?: string;
    /** Default displayed month (uncontrolled), YYYY-MM or YYYY-MM-DD. Follows the selected date or today when omitted. */
    defaultPanelValue?: string;
    /** Called when the selected date changes (clicking a cell or the "Today" button). */
    onChange?: (date: string) => void;
    /** Called when the displayed month changes (previous/next month or year buttons, or cursor crossing months). Must update panelValue when controlled. */
    onPanelChange?: (month: string) => void;
    /** Event list. Layout is memoized by array reference, so mutating `start` / `end` in place will not re-layout; pass a new array on updates. */
    events?: CalendarEvent[];
    /** Whether to show start times on event bars. Defaults to true. */
    showEventTime?: boolean;
    /** Whether dragging across dates creates an event (reported via onEventCreate on release). */
    draggableEvents?: boolean;
    /** Called when dragging to create an event finishes. */
    onEventCreate?: (start: string, end: string) => void;
    /** Panel width; fills its parent by default (numbers are treated as px). Row height, font size, and event density derive from the actual width. */
    width?: number | string;
    /** Accessible label for the panel when there is no visible heading. */
    'aria-label'?: string;
    /** ID of an external visible label associated with the panel. */
    'aria-labelledby'?: string;
    /** Extra class name. */
    className?: string;
    /** Inline styles. */
    style?: React.CSSProperties;
}


/** Date grid always fills 6 weeks * 7 days. */
const GRID_CELLS = 42;
const COLS = 7;
/** Number of rows in the date grid (6 weeks). */
const CELL_ROWS = GRID_CELLS / COLS;
/*
 * Layout baseline: measurements at a 750px panel width, matching the same-named constants in calendar.module.less.
 * The component computes a scale factor from its own width and positions event bars vertically as baseline * scale;
 * CSS uses the same factor to derive row heights. Each cell must fit the day-number band plus 2 event rows:
 *   numberBand 42 + eventRow 22 * 2 = 86 <= cellHeight 104
 * so both event rows stay inside the cell and do not overlap the next week's day numbers.
 * Update calendar.module.less together when changing these values; both formulas hardcode the constants rather than introducing another baseline.
 */
const LAYOUT_BASE = {
    /** Baseline panel width. */
    width: 750,
    /** Weekday header height. */
    header: 32,
    /** Cell height. */
    cellHeight: 104,
    /** Height occupied by the day circle plus vertical padding inside a cell; event bars start below it. */
    numberBand: 42,
    /** Height of a single event row. */
    eventRow: 22,
};

/** Lower and upper bounds for the scale factor so very narrow or wide containers do not distort the panel. */
const MIN_SCALE = 0.6;
const MAX_SCALE = 2;
/** Maximum of 2 event rows displayed per cell; extras collapse into +N. */
const MAX_EVENT_ROWS = 2;

const toDateKey = (date: Dayjs) => date.format('YYYY-MM-DD');

/** Parse a string or dayjs input; return null for invalid values. */
const parseDate = (value: string | Dayjs | null | undefined): Dayjs | null => {
    if (!value) return null;
    const parsed = dayjs.isDayjs(value) ? value : dayjs(value);
    return parsed.isValid() ? parsed : null;
};

/** Normalize month-only inputs such as YYYY-MM or YYYY-M to the 1st of that month. */
const parseMonthValue = (value: string | null | undefined): Dayjs | null => {
    if (!value) return null;
    const parsed = /^\d{4}-\d{1,2}$/.test(value) ? dayjs(`${value}-01`) : dayjs(value);
    return parsed.isValid() ? parsed : null;
};

/** Start of the view: Sunday of the week containing the 1st of the month. */
const gridStartOf = (month: Dayjs) => {
    const first = month.date(1);
    return first.subtract(first.day(), 'day');
};

/** Index of a date inside the 42-cell grid, clamped to the boundary when outside the view. */
const cellIndexOf = (date: Dayjs, gridStart: Dayjs) => {
    const index = date.startOf('day').diff(gridStart.startOf('day'), 'day');
    return Math.min(GRID_CELLS - 1, Math.max(0, index));
};

/** Whether an event intersects the 42-cell view (including adjacent-month filler days); hidden if completely before or after it. */
const isEventVisibleInGrid = (start: Dayjs, end: Dayjs, gridStart: Dayjs): boolean => {
    const last = end.isBefore(start, 'day') ? start : end;
    return !last.isBefore(gridStart, 'day') && start.isBefore(gridStart.add(GRID_CELLS, 'day'), 'day');
};

/**
 * Clamp a date into the 42-cell grid. If the cursor fell outside the grid, all 42 cells would have tabindex=-1 and keyboard users would have nowhere to focus after tabbing in.
 */
const clampToGrid = (date: Dayjs, gridStart: Dayjs): Dayjs => {
    if (date.isBefore(gridStart, 'day')) return gridStart;
    const last = gridStart.add(GRID_CELLS - 1, 'day');
    return date.isAfter(last, 'day') ? last : date;
};

/** Visible slice of a multi-day event within one week: starting cell, column span, and event row. */
interface EventSegment {
    event: CalendarEvent;
    /** Linear grid index where this segment starts. */
    index: number;
    /** Linear grid index where this segment ends (within the same week, so span is at most 7). */
    endIndex: number;
    /** Whether this is a continuation segment from a previous week (time is shown only on the first segment). */
    continuation: boolean;
    /** Number of columns spanned by this segment. */
    span: number;
    /** Event row index (0..MAX_EVENT_ROWS-1). */
    row: number;
}

interface EventLayout {
    /** Event segments rendered in the overlay layer. */
    segments: EventSegment[];
    /** Total event count per cell, used for +N overflow badges. */
    counts: number[];
}

/**
 * Map events onto the grid: spread multi-day events across calendar days and split by week into segments of at most 7 columns;
 * multiple events on the same day fill rows in order. The result is independent of the month label, so drag previews (temporary events) reuse the same layout.
 *
 * nonCountingEvent lets an event reserve space without incrementing +N: a drag preview bar is temporary, and counting it would make badges appear during drag.
 */
const layoutEvents = (
    events: CalendarEvent[],
    gridStart: Dayjs,
    today: Dayjs,
    nonCountingEvent?: CalendarEvent | null
): EventLayout => {
    const segments: EventSegment[] = [];
    const counts = new Array<number>(GRID_CELLS).fill(0);
    const rows = Array.from({ length: GRID_CELLS }, () => new Array<boolean>(MAX_EVENT_ROWS).fill(false));

    const sorted = [...events]
        .map((event) => ({
            event,
            start: parseDate(event.start) ?? today.startOf('day'),
            end: parseDate(event.end) ?? parseDate(event.start) ?? today.startOf('day'),
        }))
        .sort((a, b) => a.start.valueOf() - b.start.valueOf());

    for (const { event, start, end } of sorted) {
        const last = end.isBefore(start, 'day') ? start : end;
        const from = cellIndexOf(start, gridStart);
        const to = cellIndexOf(last, gridStart);

        // Ignore events that fall completely outside the 42-cell view (including filler days).
        if (!isEventVisibleInGrid(start, last, gridStart)) continue;

        if (event !== nonCountingEvent) {
            for (let i = from; i <= to; i += 1) counts[i]! += 1;
        }

        for (let row = 0; row < CELL_ROWS; row += 1) {
            const rowStart = row * COLS;
            const rowEnd = rowStart + COLS - 1;
            if (to < rowStart || from > rowEnd) continue;
            // Split by week so neither end of a segment crosses its row boundary.
            const segFrom = Math.max(from, rowStart);
            const segTo = Math.min(to, rowEnd);
            const span = segTo - segFrom + 1;

            // Find the first row with a contiguous free span; if none fits, collapse the segment into +N.
            let placed = -1;
            for (let r = 0; r < MAX_EVENT_ROWS; r += 1) {
                let free = true;
                for (let i = segFrom; i <= segTo; i += 1) {
                    if (rows[i]![r]) {
                        free = false;
                        break;
                    }
                }
                if (free) {
                    placed = r;
                    break;
                }
            }
            if (placed < 0) continue;

            for (let i = segFrom; i <= segTo; i += 1) rows[i]![placed] = true;
            segments.push({
                event,
                index: segFrom,
                endIndex: segTo,
                // Only the segment matching the event's own start cell is the first segment; wrapped continuations and segments truncated at the start of the view omit the time.
                continuation: !start.isSame(gridStart.add(segFrom, 'day'), 'day'),
                span,
                row: placed,
            });
        }
    }

    return { segments, counts };
};

/** Default event label: show start time only on the first segment; wrapped continuations and truncated segments show only the title. */
const eventLabel = (event: CalendarEvent, firstSegment: boolean, showTime: boolean) => {
    const start = parseDate(event.start);
    if (!showTime || !event.showTime || !start || !firstSegment) return event.title;
    return (
        <>
            <span className="mk-island-calendar-event-time">{start.format('HH:mm')}</span>
            <span className="mk-island-calendar-event-title">{event.title}</span>
        </>
    );
};

/**
 * Extract readable text from a ReactNode title for aria-label: joining directly would turn JSX titles into "[object Object]" for screen readers,
 * so elements recursively read children, and numeric titles such as 0 are not dropped as falsy.
 */
const textOf = (node: React.ReactNode): string => {
    if (node === null || node === undefined || typeof node === 'boolean') return '';
    if (typeof node === 'string') return node;
    if (typeof node === 'number') return String(node);
    if (Array.isArray(node)) return node.map(textOf).join('');
    // In React 19, ReactElement.props defaults to unknown (any in 18), so narrow props with a generic parameter.
    if (React.isValidElement<{ children?: React.ReactNode }>(node)) return textOf(node.props.children);
    return '';
};

export const Calendar: React.FC<CalendarProps> = ({
    messages,
    value,
    defaultValue,
    panelValue,
    defaultPanelValue,
    onChange,
    onPanelChange,
    events = [],
    showEventTime = true,
    draggableEvents = false,
    onEventCreate,
    width,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledBy,
    className,
    style,
    onMouseLeave,
    onPointerUp,
    onPointerCancel,
    ...rest
}) => {
    const t = useMessages(messages);
    const isControlled = value !== undefined;
    const [innerValue, setInnerValue] = useState<string>(() => defaultValue ?? toDateKey(dayjs()));
    const selectedValue = isControlled ? value : innerValue;

    const isPanelControlled = panelValue !== undefined;
    const [innerPanel, setInnerPanel] = useState<Dayjs>(
        () => parseMonthValue(defaultPanelValue) ?? parseDate(defaultValue) ?? parseDate(value) ?? dayjs()
    );
    const viewMonth = isPanelControlled ? (parseMonthValue(panelValue) ?? dayjs()) : innerPanel;
    const gridStart = gridStartOf(viewMonth);

    const [focusCursor, setFocusCursor] = useState<Dayjs>(() => parseDate(selectedValue) ?? dayjs());
    const [dragging, setDragging] = useState(false);
    const [dragAnchor, setDragAnchor] = useState<Dayjs | null>(null);
    const [dragHead, setDragHead] = useState<Dayjs | null>(null);

    const today = dayjs();
    // Clamp during render rather than in an effect: when a controlled panel does not update panelValue, gridStart never changes and an effect would never run.
    const focusDate = clampToGrid(focusCursor, gridStart);
    const focusKey = toDateKey(focusDate);
    const monthKey = viewMonth.format('YYYY-MM');
    const todayKey = today.format('YYYY-MM-DD');
    const gridStartKey = gridStart.format('YYYY-MM-DD');
    // Apply the same clamping to the selected date as to the cursor, otherwise an out-of-grid value could show focus without any selected cell.
    const selectedDate = parseDate(selectedValue);
    const selectedKey = selectedDate ? toDateKey(clampToGrid(selectedDate, gridStart)) : '';
    const wrapperRef = useRef<HTMLDivElement>(null);
    /**
     * Move DOM focus to the new cursor cell after Arrow keys / PageUp / PageDown.
     * Track keyboard-initiated moves with a ref so initial render or programmatic updates do not steal focus.
     */
    const pendingFocusRef = useRef(false);
    /** Actual panel width: use explicit width first, then measure the container, falling back to the baseline width. */
    const [measuredWidth, setMeasuredWidth] = useState(0);

    useEffect(() => {
        const node = wrapperRef.current;
        if (!node || typeof ResizeObserver === 'undefined') return;
        const observer = new ResizeObserver((entries) => {
            const next = entries[0]?.contentRect.width ?? 0;
            if (next > 0) setMeasuredWidth(next);
        });
        observer.observe(node);
        return () => observer.disconnect();
    }, []);

    const numericWidth = typeof width === 'number' ? width : 0;
    const effectiveWidth = numericWidth || measuredWidth || LAYOUT_BASE.width;
    const scale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, effectiveWidth / LAYOUT_BASE.width));
    const metrics = {
        header: LAYOUT_BASE.header * scale,
        cellHeight: LAYOUT_BASE.cellHeight * scale,
        numberBand: LAYOUT_BASE.numberBand * scale,
        eventRow: LAYOUT_BASE.eventRow * scale,
    };

    // Sync the roving tabindex cursor to the new selected date when controlled value changes.
    useEffect(() => {
        const next = parseDate(selectedValue);
        if (next) setFocusCursor(next);
    }, [selectedValue]);

    /*
     * When uncontrolled, follow the selected value only when it actually changes (controlled panels are driven by panelValue).
     * Compare against the previous selected value: paging months changes monthKey while selectedValue stays the same,
     * so syncing unconditionally would snap the panel right back to the previous month.
     */
    const lastSelectedRef = useRef(selectedValue);
    useEffect(() => {
        if (lastSelectedRef.current === selectedValue) return;
        lastSelectedRef.current = selectedValue;
        if (isPanelControlled) return;
        const next = parseDate(selectedValue);
        if (next && next.format('YYYY-MM') !== monthKey) setInnerPanel(next);
    }, [isPanelControlled, selectedValue, monthKey]);

    const goToMonth = useCallback(
        (month: Dayjs, focus?: Dayjs) => {
            // Update internal state when uncontrolled; when controlled, only notify the parent to update panelValue.
            if (!isPanelControlled) setInnerPanel(month);
            onPanelChange?.(month.format('YYYY-MM'));
            if (focus) setFocusCursor(focus);
        },
        [isPanelControlled, onPanelChange]
    );

    // Previous/next month: also move the keyboard cursor to the same day of the target month.
    // After the cursor moves via keyboard, transfer DOM focus to the matching cell so roving tabindex stays in sync.
    useEffect(() => {
        if (!pendingFocusRef.current) return;
        pendingFocusRef.current = false;
        const node = wrapperRef.current?.querySelector<HTMLElement>(`[data-date="${focusKey}"]`);
        node?.focus();
    }, [focusKey, monthKey]);

    const shiftMonth = useCallback(
        (delta: number) => {
            const next = viewMonth.add(delta, 'month').date(1);
            goToMonth(next, next.date(Math.min(focusDate.date(), next.daysInMonth())));
        },
        [viewMonth, focusDate, goToMonth]
    );

    const shiftYear = useCallback(
        (delta: number) => {
            const next = viewMonth.add(delta, 'year').date(1);
            goToMonth(next, next.date(Math.min(focusDate.date(), next.daysInMonth())));
        },
        [viewMonth, focusDate, goToMonth]
    );

    const selectDate = useCallback(
        (date: Dayjs) => {
            const next = toDateKey(date);
            setFocusCursor(date);
            if (!isControlled) setInnerValue(next);
            onChange?.(next);
            // Follow to the selected date's month when it is outside the current view (works for filler cells and cross-month drags).
            if (date.format('YYYY-MM') !== monthKey) {
                const month = date.date(1);
                if (!isPanelControlled) setInnerPanel(month);
                onPanelChange?.(month.format('YYYY-MM'));
            }
        },
        [isControlled, onChange, isPanelControlled, monthKey, onPanelChange]
    );

    const dragPreview = useMemo(() => {
        if (!dragging || !dragAnchor || !dragHead) return null;
        const from = dragAnchor.isBefore(dragHead, 'day') ? dragAnchor : dragHead;
        const to = dragAnchor.isBefore(dragHead, 'day') ? dragHead : dragAnchor;
        return { from, to };
    }, [dragging, dragAnchor, dragHead]);

    // The drag preview participates in the same layout as a temporary event so multi-day bars avoid existing events automatically.
    // Keeping the preview event in a memo gives it a stable reference to distinguish preview bars from real events during render.
    const previewEvent = useMemo<CalendarEvent | null>(
        () => (dragPreview ? { title: '', start: dragPreview.from, end: dragPreview.to, color: 'teal' } : null),
        [dragPreview]
    );
    const layoutEventsSource = useMemo<CalendarEvent[]>(
        () => (previewEvent ? [...events, previewEvent] : events),
        [events, previewEvent]
    );

    // Dependencies must be strings: dayjs objects are new references on every render, which would prevent memoization hits.
    const layout = useMemo(
        () => layoutEvents(layoutEventsSource, dayjs(gridStartKey), dayjs(todayKey), previewEvent),
        [layoutEventsSource, gridStartKey, todayKey, previewEvent]
    );

    // All events passing through each cell: multi-day events count in every cell they span (used for aria-label and cell hints).
    const eventsByCell = useMemo(() => {
        const map = new Map<number, CalendarEvent[]>();
        const viewStart = dayjs(gridStartKey);
        const fallbackDay = dayjs(todayKey);
        for (const event of events) {
            const start = parseDate(event.start) ?? fallbackDay;
            const declaredEnd = parseDate(event.end);
            const end = !declaredEnd || declaredEnd.isBefore(start, 'day') ? start : declaredEnd;
            if (!isEventVisibleInGrid(start, end, viewStart)) continue;
            const from = cellIndexOf(start, viewStart);
            const to = cellIndexOf(end, viewStart);
            for (let i = from; i <= to; i += 1) {
                const list = map.get(i) ?? [];
                list.push(event);
                map.set(i, list);
            }
        }
        return map;
    }, [events, gridStartKey, todayKey]);

    // Overlay includes the drag preview bar: it reserves space without counting toward +N.
    const overlaySegments = layout.segments;

    /** Overflow count: total events in the cell minus the number of bars actually drawn. */
    const overflowCounts = useMemo(() => {
        const drawn = new Array<number>(GRID_CELLS).fill(0);
        for (const segment of layout.segments) {
            for (let i = 0; i < segment.span; i += 1) {
                const at = segment.index + i;
                if (at < GRID_CELLS) drawn[at]! += 1;
            }
        }
        return layout.counts.map((count, i) => count - drawn[i]!);
    }, [layout]);

    const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
        const key = logicalKey(event);
        if (key === 'PageUp' || key === 'PageDown') {
            event.preventDefault();
            pendingFocusRef.current = true;
            shiftMonth(key === 'PageUp' ? -1 : 1);
            return;
        }
        const delta =
            key === 'ArrowLeft'
                ? -1
                : key === 'ArrowRight'
                  ? 1
                  : key === 'ArrowUp'
                    ? -COLS
                    : key === 'ArrowDown'
                      ? COLS
                      : 0;
        if (delta !== 0) {
            event.preventDefault();
            const next = focusDate.add(delta, 'day');
            pendingFocusRef.current = true;
            setFocusCursor(next);
            // Follow with the panel when the cursor moves into another month (stay put within the same month).
            if (!next.isSame(viewMonth, 'month')) {
                const month = next.date(1);
                if (!isPanelControlled) setInnerPanel(month);
                onPanelChange?.(month.format('YYYY-MM'));
            }
            return;
        }
        if (!isImeComposing(event) && (key === 'Enter' || key === ' ')) {
            event.preventDefault();
            selectDate(focusDate);
        }
    };

    const startDragAt = (index: number) => {
        const date = gridStart.add(index, 'day');
        if (!draggableEvents) return;
        setDragging(true);
        setDragAnchor(date);
        setDragHead(date);
    };

    const extendDragAt = (index: number) => {
        if (!dragging) return;
        setDragHead(gridStart.add(index, 'day'));
    };

    const finishDrag = () => {
        if (!dragging) return;
        const anchor = dragAnchor;
        const head = dragHead;
        setDragging(false);
        setDragAnchor(null);
        setDragHead(null);
        if (!anchor || !head) return;
        const from = anchor.isBefore(head, 'day') ? anchor : head;
        const to = anchor.isBefore(head, 'day') ? head : anchor;
        // Treat a single click (same start and end day) as selection only, without creating an event.
        if (from.isSame(to, 'day')) return;
        onEventCreate?.(toDateKey(from), toDateKey(to));
    };

    // Clean up when the pointer is released outside the panel so drag state does not get stuck.
    useEffect(() => {
        if (!dragging) return;
        const stop = () => {
            setDragging(false);
            setDragAnchor(null);
            setDragHead(null);
        };
        document.addEventListener('pointerup', stop);
        document.addEventListener('pointercancel', stop);
        return () => {
            document.removeEventListener('pointerup', stop);
            document.removeEventListener('pointercancel', stop);
        };
    }, [dragging]);

    const renderCell = (cell: Dayjs, index: number) => {
        const cellKey = toDateKey(cell);
        const outside = cell.month() !== viewMonth.month();
        const selected = cellKey === selectedKey;
        const isToday = cell.isSame(today, 'day');
        const extra = overflowCounts[index]!;
        const dayEvents = eventsByCell.get(index) ?? [];
        const isFocusable = cellKey === focusKey;

        // The accessible name must start with the visible day number (e.g. "1 ..."), otherwise
        // label-content-name-mismatch triggers: the screen shows 1 while screen readers only read 2026-11-01.
        const label = (() => {
            const titles = Array.from(new Set(dayEvents.map((event) => textOf(event.title)).filter(Boolean)));
            return t.calendarDay(cell.date(), cellKey, dayEvents.length, titles.join(', '), titles.length < dayEvents.length);
        })();

        return (
            <td
                key={`${monthKey}-cell-${cellKey}`}
                role="gridcell"
                tabIndex={isFocusable ? 0 : -1}
                aria-selected={selected || undefined}
                aria-label={label}
                data-date={cellKey}
                className={[
                    'mk-island-calendar-cell',
                    outside && 'mk-island-calendar-cell-outside',
                    selected && 'mk-island-calendar-cell-selected',
                    isToday && 'mk-island-calendar-cell-today',
                ]
                    .filter(Boolean)
                    .join(' ')}
                onClick={() => selectDate(cell)}
                onMouseDown={(event) => {
                    // React's onMouseDown fires for any button; accept only the primary button so right-dragging does not create events.
                    if (event.button === 0) startDragAt(index);
                }}
                onMouseEnter={() => extendDragAt(index)}
            >
                <span>
                    <span className="mk-island-calendar-day-number">{cell.date()}</span>
                    {extra > 0 && <span className="mk-island-calendar-more"><bdi dir="ltr">+{extra}</bdi></span>}
                </span>
            </td>
        );
    };

    const gridRows = Array.from({ length: GRID_CELLS / COLS }, (_, row) =>
        Array.from({ length: COLS }, (_, col) => gridStart.add(row * COLS + col, 'day'))
    );

    const calendarClass = ['mk-island mk-island-calendar', className].filter(Boolean).join(' ');

    return (
        <div
            ref={wrapperRef}
            className={calendarClass}
            data-draggable={draggableEvents ? 'true' : undefined}
            // Attach to the root rather than the date grid so releasing over the month header still counts as inside the panel and commits normally; also invoke the caller's handler instead of overriding internal cleanup.
            onPointerUp={(event) => {
                finishDrag();
                onPointerUp?.(event);
            }}
            onPointerCancel={(event) => {
                finishDrag();
                onPointerCancel?.(event);
            }}
            style={{ width, '--mk-island-calendar-scale': scale, ...style } as React.CSSProperties}
            {...rest}
        >
            <div className="mk-island-calendar-header">
                <div className="mk-island-calendar-header-group">
                    <button type="button" className="mk-island-calendar-nav-btn" aria-label={t.previousYear} onClick={() => shiftYear(-1)}>
                        <ChevronLeftIcon
                            color="var(--mk-island-icon-color)"
                            className="mk-island-calendar-nav-icon"
                            size={14}
                            strokeWidth={2.6}
                        />
                    </button>
                    <button type="button" className="mk-island-calendar-nav-btn" aria-label={t.previousMonth} onClick={() => shiftMonth(-1)}>
                        <ChevronLeftIcon
                            color="var(--mk-island-icon-color)"
                            className="mk-island-calendar-nav-icon"
                            size={16}
                            strokeWidth={2.6}
                        />
                    </button>
                </div>
                <span className="mk-island-calendar-month-label">
                    <CalendarIcon
                        color="var(--mk-island-icon-color)"
                        className="mk-island-calendar-month-icon"
                        size={16}
                        strokeWidth={2.4}
                    />
                    {t.monthAndYear(viewMonth.year(), viewMonth.month())}
                </span>
                <div className="mk-island-calendar-header-group">
                    <button type="button" className="mk-island-calendar-today-btn" onClick={() => selectDate(today)}>
                        {t.today}
                    </button>
                    <button type="button" className="mk-island-calendar-nav-btn" aria-label={t.nextMonth} onClick={() => shiftMonth(1)}>
                        <ChevronRightIcon
                            color="var(--mk-island-icon-color)"
                            className="mk-island-calendar-nav-icon"
                            size={16}
                            strokeWidth={2.6}
                        />
                    </button>
                    <button type="button" className="mk-island-calendar-nav-btn" aria-label={t.nextYear} onClick={() => shiftYear(1)}>
                        <ChevronRightIcon
                            color="var(--mk-island-icon-color)"
                            className="mk-island-calendar-nav-icon"
                            size={14}
                            strokeWidth={2.6}
                        />
                    </button>
                </div>
            </div>
            <div className="mk-island-calendar-body" onKeyDown={handleKeyDown} onMouseLeave={onMouseLeave}>
                {' '}
                <table role="grid" aria-label={ariaLabel} aria-labelledby={ariaLabelledBy} className="mk-island-calendar-table">
                    <thead>
                        <tr role="row">
                            {t.weekdays.map((weekday) => (
                                <th key={weekday} role="columnheader" scope="col" className="mk-island-calendar-week-cell">
                                    {weekday}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {gridRows.map((row, rowIndex) => (
                            <tr role="row" key={`${monthKey}-row-${rowIndex}`}>
                                {row.map((cell, colIndex) => renderCell(cell, rowIndex * COLS + colIndex))}
                            </tr>
                        ))}
                    </tbody>
                </table>
                {overlaySegments.length > 0 && (
                    <div className="mk-island-calendar-events-layer" aria-hidden>
                        {overlaySegments.map((segment) => {
                            const content = eventLabel(segment.event, !segment.continuation, showEventTime);
                            const col = (segment.index % COLS) + 1;
                            const colSpan = segment.span;
                            const palette = segment.event.color ?? 'teal';
                            return (
                                <div
                                    // Start cell + event row is already unique; including the array index would shift keys of later items when prepending an event.
                                    key={`${monthKey}-evt-${segment.index}-${segment.row}`}
                                    data-color={palette}
                                    data-span={segment.span > 1 ? 'true' : undefined}
                                    data-start={segment.index % COLS === 0 ? 'true' : undefined}
                                    data-end={segment.endIndex % COLS === COLS - 1 ? 'true' : undefined}
                                    data-preview={segment.event === previewEvent ? 'true' : undefined}
                                    className="mk-island-calendar-event"
                                    style={{
                                        // Absolutely position event bars below their week's day numbers, sharing the horizontal content track with the day circles.
                                        // Vertical offset = header + week index * cell height + day-number band + event row index * row height,
                                        // then center the bar within the row via CSS translateY(-50%).
                                        ['--mk-island-calendar-bar-top' as string]: `${
                                            metrics.header +
                                            Math.floor(segment.index / COLS) * metrics.cellHeight +
                                            metrics.numberBand +
                                            (segment.row + 0.5) * metrics.eventRow
                                        }px`,
                                        ['--mk-island-calendar-bar-left' as string]: `calc((100% / 7) * ${col - 1} + 5px)`,
                                        ['--mk-island-calendar-bar-width' as string]: `calc((100% / 7) * ${colSpan} - 10px)`,
                                    }}
                                >
                                    {content}
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

Calendar.displayName = 'Calendar';
