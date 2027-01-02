'use client';

import React from 'react';
import { classNames } from './internal/class-names.js';

export type BadgeSize = 'small' | 'medium';

export type BadgeColor =
    | 'app-red'
    | 'app-pink'
    | 'app-orange'
    | 'app-yellow'
    | 'app-teal'
    | 'app-green'
    | 'app-blue'
    | 'purple'
    | 'lime-green'
    | 'yellow-green'
    | 'brown'
    | 'warm-peach-pink';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
    /** Content to display: a number, string, or any ReactNode, such as an icon. */
    count?: React.ReactNode;
    /** Maximum number to display; larger values show as `${overflowCount}+`. */
    overflowCount?: number;
    /** Whether to show the badge when the count is 0. */
    showZero?: boolean;
    /** Whether to display a small dot instead of the count. */
    dot?: boolean;
    /** Size of numeric badges only (dot size is fixed). */
    size?: BadgeSize;
    /** Badge color, matching the Card / Tag palette. */
    color?: BadgeColor;
    /** Element wrapped by the badge. Omit to render standalone. */
    children?: React.ReactNode;
}

const SIZE_CLASS: Record<BadgeSize, string> = {
    small: 'mk-island-badge-size-small',
    medium: 'mk-island-badge-size-medium',
};

/** Only numbers and numeric strings participate in overflow capping; other ReactNode content renders as-is. */
const toNumeric = (value: React.ReactNode): number | null => {
    if (typeof value === 'number') return value;
    if (typeof value === 'string' && value.trim() !== '' && !Number.isNaN(Number(value))) return Number(value);
    return null;
};

/** Fullwidth and CJK characters overflow a circle's diameter: CJK radicals and ideographs, compatibility ideographs, and halfwidth/fullwidth forms. */
const FULLWIDTH = /[\u2E80-\u9FFF\uF900-\uFAFF\uFF00-\uFFEF]/;

/** Lock 1-2 character values such as 1 to 99 into a circle; 3+ characters such as "100" or "99+" and two fullwidth characters fall back to a pill. */
const CIRCLE_MAX_LENGTH = 2;

const fitsCircle = (value: React.ReactNode): boolean => {
    // Measure numbers by their display text length so 100 / 1000 fall back to a pill using the same rule as strings.
    const text = typeof value === 'number' ? String(value) : typeof value === 'string' ? value.trim() : null;
    if (text === null || text.length === 0 || text.length > CIRCLE_MAX_LENGTH) return false;
    return !(text.length === CIRCLE_MAX_LENGTH && FULLWIDTH.test(text));
};

export const Badge: React.FC<BadgeProps> = ({
    count = null,
    overflowCount = 99,
    showZero = false,
    dot = false,
    size = 'medium',
    color = 'app-red',
    className,
    children,
    title,
    ...rest
}) => {
    const numeric = toNumeric(count);
    // Cap numeric values only, e.g. 100 -> "99+".
    const isCapped = numeric !== null && numeric > overflowCount;
    const displayCount = isCapped ? `${overflowCount}+` : count;
    const isZero = displayCount === 0 || displayCount === '0';
    const showAsDot = dot && !isZero;
    // Treat empty or whitespace-only strings the same as null / undefined so no empty pill is rendered.
    const isEmpty = count === null || count === undefined || (typeof count === 'string' && count.trim() === '');
    // Hide the badge when empty, or when count is 0 without showZero, unless shown as a dot.
    const isHidden = !showAsDot && (isEmpty || (isZero && !showZero));
    // Render standalone when children is omitted instead of positioning relative to another element.
    const isStandalone = children === undefined || children === null;

    // Native tooltip: use the uncapped count when title is not explicitly passed.
    const indicatorTitle =
        title ?? (!showAsDot && (typeof count === 'number' || typeof count === 'string') ? String(count) : undefined);

    const indicatorCls = classNames(
        'mk-island-badge-indicator',
        SIZE_CLASS[size],
        // Circle shape only applies to short text/numbers; dot has no content, and callers control the box shape for ReactNode content such as icons.
        fitsCircle(displayCount) && 'mk-island-badge-circle',
        showAsDot && 'mk-island-badge-dot',
        `mk-island-badge-color-${color}`
    );

    return (
        <span className={classNames('mk-island mk-island-badge', isStandalone && 'mk-island-badge-standalone', className)} {...rest}>
            {children}
            {!isHidden && (
                <sup className={indicatorCls} title={indicatorTitle}>
                    {showAsDot ? null : isCapped ? <bdi dir="ltr">{displayCount}</bdi> : displayCount}
                </sup>
            )}
        </span>
    );
};

Badge.displayName = 'Badge';
