'use client';

import { logicalKey } from './internal/logical-key.js';
import { useLayer } from './internal/use-layer.js';
import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import { useMessages } from './internal/messages.js';
import type { Messages } from '../shared/messages.js';
import { classNames } from './internal/class-names.js';
import { useIsomorphicLayoutEffect } from './internal/layout-effect.js';

/** Status of a single time slot. */
export type UptimeBarStatus = 'operational' | 'degraded' | 'outage' | 'maintenance' | 'unknown';

/** Height size of the status bar. */
export type UptimeBarSize = 'small' | 'middle' | 'large';

/** A single historical status point. */
export interface UptimeBarItem {
    /** Stable key used to track highlight and keyboard focus during scrolling updates; falls back to the index when omitted. */
    key?: string | number;
    /** Current status of the time slot. */
    status: UptimeBarStatus;
    /** Time or category label (e.g. "2026-03-01", "14:20"). */
    label?: React.ReactNode;
    /** Extra description (e.g. "38ms latency · 0% packet loss"). */
    description?: React.ReactNode;
    /** Custom color for this point, overriding the status default color. */
    color?: string;
    /** Custom tooltip content for this time slot, taking priority over tooltipRender and the default display. */
    tooltip?: React.ReactNode;
    /** Screen-reader label; when omitted, composed automatically from label, status, and description. */
    ariaLabel?: string;
}

export interface UptimeBarProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> {
    /** Replaces built-in text of this component. */
    messages?: Partial<Messages>;
    /** List of historical status points (ordered left to right chronologically). */
    items: readonly UptimeBarItem[];
    /** Bar height size, default middle. */
    size?: UptimeBarSize;
    /** Whether to show the hover/focus tooltip, default true. */
    tooltip?: boolean;
    /** Custom tooltip content renderer; returning null/undefined/false or an empty string hides the tooltip. */
    tooltipRender?: (item: UptimeBarItem, index: number) => React.ReactNode;
    /** Bottom-left start label (e.g. "90 days ago"). */
    startLabel?: React.ReactNode;
    /** Bottom-center summary text (e.g. "99.92% uptime"). */
    summary?: React.ReactNode;
    /** Bottom-right end label (e.g. "today"). */
    endLabel?: React.ReactNode;
    /** Overrides for default status text, applied to the default tooltip and accessibility labels. */
    statusLabels?: Partial<Record<UptimeBarStatus, string>>;
    /** Called when a status bar is clicked or activated via keyboard (Enter / Space). */
    onItemClick?: (item: UptimeBarItem, index: number) => void;
    /** Called when the highlighted time slot or its index changes; passes (null, null) when nothing is highlighted. */
    onActiveChange?: (item: UptimeBarItem | null, index: number | null) => void;
    /** Content shown when data is empty. */
    emptyText?: React.ReactNode;
    /** Whether to enable the entrance micro-animation, default true; turns off automatically when the system enables reduced motion. */
    animated?: boolean;
}

const SIZE_CLASS: Record<UptimeBarSize, string> = {
    small: 'mk-island-uptime-bar-size-small',
    middle: 'mk-island-uptime-bar-size-middle',
    large: 'mk-island-uptime-bar-size-large',
};

const STATUS_CLASS: Record<UptimeBarStatus, string> = {
    operational: 'mk-island-uptime-bar-status-operational',
    degraded: 'mk-island-uptime-bar-status-degraded',
    outage: 'mk-island-uptime-bar-status-outage',
    maintenance: 'mk-island-uptime-bar-status-maintenance',
    unknown: 'mk-island-uptime-bar-status-unknown',
};

const MAX_STAGGER_MS = 240;
const ARROW_EDGE_INSET = 14;
const TOOLTIP_GAP = 12;

function itemKey(item: UptimeBarItem, index: number): string {
    return item.key === undefined ? `index:${index}` : `${typeof item.key}:${item.key}`;
}

function readableText(node: React.ReactNode): string | null {
    if (typeof node === 'string') {
        const trimmed = node.trim();
        return trimmed.length > 0 ? trimmed : null;
    }
    if (typeof node === 'number') return String(node);
    return null;
}

function buildAriaLabel(item: UptimeBarItem, index: number, statusText: string, t: Messages): string {
    if (item.ariaLabel) return item.ariaLabel;
    const parts = [readableText(item.label) ?? t.statusItem(index + 1), statusText, readableText(item.description)];
    return parts.filter(Boolean).join(', ');
}

interface TipCoords {
    left: number;
    arrowLeft: number;
    below: boolean;
}

function createScrollInsetResolver(view: Window) {
    const cache = new Map<string, number>();
    return (value: string, height: number): number => {
        if (!value || value === 'auto') return 0;
        if (value.endsWith('px')) return parseFloat(value);
        if (value.endsWith('%')) return (parseFloat(value) * height) / 100;

        // calc() with mixed units is kept in computed styles. Let the browser evaluate it against the scroll area's height and reuse the result while scrolling.
        const key = `${height}:${value}`;
        const cached = cache.get(key);
        if (cached !== undefined) return cached;
        const box = view.document.createElement('div');
        box.style.cssText = `all:initial;position:fixed;top:0;left:0;visibility:hidden;contain:strict;width:0;height:${height}px`;
        const probe = view.document.createElement('div');
        probe.style.cssText = 'all:initial;display:block';
        probe.style.height = value;
        box.appendChild(probe);
        view.document.body.appendChild(box);
        try {
            const inset = parseFloat(view.getComputedStyle(probe).height) || 0;
            cache.set(key, inset);
            return inset;
        } finally {
            box.remove();
        }
    };
}

function createPlacement(wrap: HTMLElement, tip: HTMLElement, view: Window, observer?: ResizeObserver) {
    const { documentElement: root, body } = wrap.ownerDocument;
    const scrollInset = createScrollInsetResolver(view);
    const observed = new Set<HTMLElement>();
    return (rect: DOMRect): boolean => {
        const rootStyle = view.getComputedStyle(root);
        const height = root.clientHeight || view.innerHeight;
        const viewport = view.visualViewport;
        const viewportTop = viewport?.offsetTop ?? 0;
        // Root-element scroll-padding applies to the viewport and cannot be skipped even when overflow is visible.
        let top = Math.max(viewportTop, scrollInset(rootStyle.scrollPaddingTop, height));
        let bottom = Math.min(
            viewportTop + (viewport?.height ?? height),
            height - scrollInset(rootStyle.scrollPaddingBottom, height)
        );
        for (let parent = wrap.parentElement; parent && parent !== root; parent = parent.parentElement) {
            // Here the viewport takes over body's overflow, and body itself may be only one track high.
            if (parent === body && rootStyle.overflowY === 'visible') continue;
            const style = view.getComputedStyle(parent);
            if (!style.overflowY || style.overflowY === 'visible') continue;
            if (observer && !observed.has(parent)) {
                observer.observe(parent);
                observed.add(parent);
            }
            if (!parent.offsetHeight) continue;
            const bounds = parent.getBoundingClientRect();
            const scale = bounds.height / parent.offsetHeight;
            const start = bounds.top + parent.clientTop * scale;
            const size = parent.clientHeight;
            top = Math.max(top, start + scrollInset(style.scrollPaddingTop, size) * scale);
            bottom = Math.min(bottom, start + (size - scrollInset(style.scrollPaddingBottom, size)) * scale);
        }
        const scale = wrap.offsetHeight ? rect.height / wrap.offsetHeight : 1;
        const above = rect.top - top;
        return above < (tip.offsetHeight + TOOLTIP_GAP) * scale && bottom - rect.bottom > above;
    };
}

export const UptimeBar: React.FC<UptimeBarProps> = ({
    messages,
    items,
    size = 'middle',
    tooltip = true,
    tooltipRender,
    startLabel,
    summary,
    endLabel,
    statusLabels,
    onItemClick,
    onActiveChange,
    emptyText,
    animated = true,
    className,
    style,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledby,
    ...rest
}) => {
    const t = useMessages(messages);
    const [activeKey, setActiveKey] = useState<string | null>(null);
    const [rovingKey, setRovingKey] = useState<string | null>(null);
    const focusDismissed = useRef(false);
    const lastActive = useRef<{ key: string; index: number } | null>(null);
    const [tipCoords, setTipCoords] = useState<TipCoords | null>(null);

    const wrapRef = useRef<HTMLDivElement>(null);
    const tooltipRef = useRef<HTMLDivElement>(null);
    const barRefs = useRef<(HTMLButtonElement | null)[]>([]);
    const tooltipId = `mk-island-uptime-tip-${useId().replace(/:/g, '')}`;

    const keys = items.map(itemKey);
    const activeIndex = activeKey === null ? -1 : keys.indexOf(activeKey);
    const rovingIndex = rovingKey === null ? 0 : keys.indexOf(rovingKey);

    useIsomorphicLayoutEffect(() => {
        barRefs.current.length = items.length;
        if (rovingIndex < 0) setRovingKey(null);
        if (activeKey === null || activeIndex < 0) {
            if (activeKey !== null) setActiveKey(null);
            if (lastActive.current) {
                lastActive.current = null;
                onActiveChange?.(null, null);
            }
            return;
        }

        // Scrolling the window changes the index of the same time slot, whereas merely rebuilding the array should not notify again.
        if (lastActive.current?.key === activeKey && lastActive.current.index === activeIndex) return;
        lastActive.current = { key: activeKey, index: activeIndex };
        onActiveChange?.(items[activeIndex]!, activeIndex);
    }, [activeKey, activeIndex, rovingIndex, items, onActiveChange]);

    const resolveStatusText = useCallback(
        (status: UptimeBarStatus) => statusLabels?.[status] ?? t[status],
        [statusLabels, t]
    );

    const activeItem = items[activeIndex];
    let tooltipContent: React.ReactNode = null;
    if (tooltip && activeItem) {
        if (activeItem.tooltip !== undefined) {
            tooltipContent = activeItem.tooltip;
        } else if (tooltipRender) {
            tooltipContent = tooltipRender(activeItem, activeIndex);
        } else {
            const statusText = resolveStatusText(activeItem.status);
            const dotStyle = activeItem.color
                ? ({ '--mk-island-uptime-bar-color': activeItem.color } as React.CSSProperties)
                : undefined;
            tooltipContent = (
                <div className="mk-island-uptime-bar-tooltip-default">
                    {activeItem.label !== undefined && activeItem.label !== null && (
                        <div className="mk-island-uptime-bar-tooltip-label">{activeItem.label}</div>
                    )}
                    <div className="mk-island-uptime-bar-tooltip-status-row">
                        <span
                            className={classNames(
                                'mk-island-uptime-bar-tooltip-dot',
                                !activeItem.color && STATUS_CLASS[activeItem.status]
                            )}
                            style={dotStyle}
                            aria-hidden
                        />
                        <span>{statusText}</span>
                    </div>
                    {activeItem.description !== undefined && activeItem.description !== null && (
                        <div className="mk-island-uptime-bar-tooltip-desc">{activeItem.description}</div>
                    )}
                </div>
            );
        }
    }

    const showTooltip =
        tooltip &&
        activeIndex >= 0 &&
        tooltipContent !== null &&
        tooltipContent !== undefined &&
        tooltipContent !== false &&
        tooltipContent !== '';

    useLayer(showTooltip, tooltipRef, wrapRef, () => setActiveKey(null));

    useIsomorphicLayoutEffect(() => {
        if (!showTooltip) {
            setTipCoords((prev) => (prev === null ? prev : null));
            return;
        }
        const wrap = wrapRef.current;
        const bar = barRefs.current[activeIndex];
        const tip = tooltipRef.current;
        const view = wrap?.ownerDocument.defaultView;
        if (!wrap || !bar || !tip || !view) return;

        let previous: DOMRect;
        const measure = (rect: DOMRect) => {
            previous = rect;
            // Absolute positioning uses track-local coordinates and must not mix in viewport widths scaled by an ancestor's transform.
            const width = wrap.clientWidth;
            const tipWidth = tip.offsetWidth;
            if (width <= 0 || tipWidth <= 0) return;

            const center = bar.offsetLeft + bar.offsetWidth / 2;
            const maxLeft = Math.max(0, width - tipWidth);
            const left = Math.min(Math.max(center - tipWidth / 2, 0), maxLeft);
            const arrowMin = Math.min(ARROW_EDGE_INSET, tipWidth / 2);
            const arrowMax = Math.max(arrowMin, tipWidth - ARROW_EDGE_INSET);
            const arrowLeft = Math.min(Math.max(center - left, arrowMin), arrowMax);
            const below = placeBelow(rect);

            setTipCoords((prev) =>
                prev && prev.left === left && prev.arrowLeft === arrowLeft && prev.below === below
                    ? prev
                    : { left, arrowLeft, below }
            );
        };
        const update = () => measure(wrap.getBoundingClientRect());
        const observer = view.ResizeObserver ? new view.ResizeObserver(update) : undefined;
        const placeBelow = createPlacement(wrap, tip, view, observer);
        // Content collapsing above only moves the track, and ResizeObserver will not fire.
        const track = () => {
            const rect = wrap.getBoundingClientRect();
            if (rect.top !== previous.top || rect.bottom !== previous.bottom) measure(rect);
            frame = view.requestAnimationFrame(track);
        };
        update();
        let frame = view.requestAnimationFrame(track);
        observer?.observe(wrap);
        observer?.observe(tip);
        view.addEventListener('scroll', update, true);
        view.addEventListener('resize', update);
        view.visualViewport?.addEventListener('resize', update);
        view.visualViewport?.addEventListener('scroll', update);
        return () => {
            view.cancelAnimationFrame(frame);
            observer?.disconnect();
            view.removeEventListener('scroll', update, true);
            view.removeEventListener('resize', update);
            view.visualViewport?.removeEventListener('resize', update);
            view.visualViewport?.removeEventListener('scroll', update);
        };
    }, [showTooltip, activeIndex, items.length, activeItem, size]);

    const moveFocus = (targetIndex: number) => {
        const clamped = Math.min(Math.max(targetIndex, 0), items.length - 1);
        focusDismissed.current = false;
        barRefs.current[clamped]?.focus();
        setActiveKey(keys[clamped]!);
    };

    const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
        switch (logicalKey(event)) {
            case 'ArrowRight':
                event.preventDefault();
                moveFocus(index + 1);
                break;
            case 'ArrowLeft':
                event.preventDefault();
                moveFocus(index - 1);
                break;
            case 'Home':
                event.preventDefault();
                moveFocus(0);
                break;
            case 'End':
                event.preventDefault();
                moveFocus(items.length - 1);
                break;
            case 'Escape':
                if (activeIndex >= 0) {
                    event.preventDefault();
                    focusDismissed.current = true;
                    setActiveKey(null);
                }
                break;
            default:
                break;
        }
    };

    const handleWrapBlur = (event: React.FocusEvent<HTMLDivElement>) => {
        if (!wrapRef.current?.contains(event.relatedTarget as Node | null)) {
            setActiveKey(null);
        }
    };

    const hasStart = startLabel !== undefined && startLabel !== null;
    const hasSummary = summary !== undefined && summary !== null;
    const hasEnd = endLabel !== undefined && endLabel !== null;
    const hasFooter = hasStart || hasSummary || hasEnd;

    const tipStyle = {
        [tipCoords?.below ? 'top' : 'bottom']: `calc(100% + ${TOOLTIP_GAP}px)`,
        left: tipCoords ? tipCoords.left : '50%',
        transform: tipCoords ? undefined : 'translateX(-50%)',
        '--mk-island-uptime-arrow-left': tipCoords ? `${tipCoords.arrowLeft}px` : undefined,
    } as React.CSSProperties;

    return (
        <div
            className={classNames('mk-island mk-island-uptime-bar', className)}
            style={style}
            role="group"
            aria-label={ariaLabelledby ? ariaLabel : (ariaLabel ?? t.statusHistory)}
            aria-labelledby={ariaLabelledby}
            {...rest}
        >
            {items.length === 0 ? (
                <div className="mk-island-uptime-bar-empty">{emptyText ?? t.noStatus}</div>
            ) : (
                <div
                    ref={wrapRef}
                    className="mk-island-uptime-bar-track-wrap"
                    onMouseLeave={({ currentTarget }) => {
                        const hasFocus = currentTarget.contains(currentTarget.ownerDocument.activeElement);
                        setActiveKey(hasFocus && !focusDismissed.current ? rovingKey : null);
                    }}
                    onBlur={handleWrapBlur}
                >
                    {showTooltip && (
                        <div
                            ref={tooltipRef}
                            id={tooltipId}
                            role="tooltip"
                            className="mk-island-uptime-bar-tooltip"
                            data-placement={tipCoords?.below ? 'bottom' : 'top'}
                            style={tipStyle}
                        >
                            {tooltipContent}
                        </div>
                    )}
                    <div
                        className={classNames('mk-island-uptime-bar-track', SIZE_CLASS[size])}
                        style={{ '--mk-island-uptime-count': items.length } as React.CSSProperties}
                    >
                        {items.map((item, index) => {
                            const statusText = resolveStatusText(item.status);
                            const isActive = activeIndex === index;
                            const key = keys[index]!;
                            const delayMs =
                                animated && items.length > 1
                                    ? Math.round((MAX_STAGGER_MS * index) / (items.length - 1))
                                    : 0;
                            const barStyle: React.CSSProperties = {
                                ...(item.color ? { '--mk-island-uptime-bar-color': item.color } : undefined),
                                ...(animated ? { '--mk-island-uptime-delay': `${delayMs}ms` } : undefined),
                            } as React.CSSProperties;

                            return (
                                <button
                                    key={key}
                                    ref={(node) => {
                                        barRefs.current[index] = node;
                                    }}
                                    type="button"
                                    tabIndex={index === Math.max(0, rovingIndex) ? 0 : -1}
                                    className={classNames(
                                        'mk-island-uptime-bar-bar',
                                        !item.color && STATUS_CLASS[item.status],
                                        isActive && 'mk-island-uptime-bar-bar-active',
                                        onItemClick && 'mk-island-uptime-bar-clickable',
                                        animated && 'mk-island-uptime-bar-animated'
                                    )}
                                    style={barStyle}
                                    aria-label={buildAriaLabel(item, index, statusText, t)}
                                    aria-describedby={isActive && showTooltip ? tooltipId : undefined}
                                    onMouseEnter={() => setActiveKey(key)}
                                    onFocus={() => {
                                        focusDismissed.current = false;
                                        setRovingKey(key);
                                        setActiveKey(key);
                                    }}
                                    onKeyDown={(event) => handleKeyDown(event, index)}
                                    onClick={() => onItemClick?.(item, index)}
                                />
                            );
                        })}
                    </div>
                </div>
            )}

            {hasFooter && (
                <div className="mk-island-uptime-bar-footer">
                    {hasStart && <span className="mk-island-uptime-bar-footer-label">{startLabel}</span>}
                    {hasStart && (hasSummary || hasEnd) && <span className="mk-island-uptime-bar-footer-rule" aria-hidden />}
                    {hasSummary && <span className="mk-island-uptime-bar-footer-summary">{summary}</span>}
                    {hasSummary && hasEnd && <span className="mk-island-uptime-bar-footer-rule" aria-hidden />}
                    {hasEnd && <span className="mk-island-uptime-bar-footer-label">{endLabel}</span>}
                </div>
            )}
        </div>
    );
};

UptimeBar.displayName = 'UptimeBar';
