'use client';

import React, { useEffect, useState } from 'react';
import dayjs from 'dayjs';
import type { Dayjs } from 'dayjs';

/** A locale of dayjs: `import fr from 'dayjs/locale/fr'`. It is used here only, not set for the page. */
export type TimeLocale = Parameters<Dayjs['locale']>[0];

/** A card with the time over a pill with the date, or all of it in one column. */
export type TimeVariant = 'default' | 'stacked';

export interface TimeProps extends React.HTMLAttributes<HTMLDivElement> {
    /** How it is laid out. Defaults to `default`. */
    variant?: TimeVariant;
    /** Weekday format, supporting dayjs core tokens (dddd / ddd / dd etc.), default dddd. */
    weekdayFormat?: string;
    /** Format of month and day, in tokens of dayjs (YYYY / MMM / M / D / dddd etc.), default MMM D. */
    dateFormat?: string;
    /** Language of the names of days and months. English by default. */
    locale?: TimeLocale;
}

const pad = (value: number) => String(value).padStart(2, '0');

/**
 * Live clock card:
 * The HH:MM clock above refreshes every second, with the colon blinking per second;
 * the primary-colored pill below shows the weekday and month-day, fading in on mount. Weekday and month-day can each be customized with a dayjs format.
 */
export const Time: React.FC<TimeProps> = ({
    variant = 'default',
    weekdayFormat = 'dddd',
    dateFormat = 'MMM D',
    locale = 'en',
    className,
    ...rest
}) => {
    // Initially null: both server and client first render "--:--", writing the real time after mount.
    // Reading new Date() in useState initialization would cause text mismatch on hydrate across a minute boundary.
    const [now, setNow] = useState<Date | null>(null);

    useEffect(() => {
        const tick = () => setNow(new Date());
        tick();
        const timer = window.setInterval(tick, 1_000);
        return () => window.clearInterval(timer);
    }, []);

    const classNames = ['mk-island mk-island-time', variant === 'stacked' && 'mk-island-time-stacked', className].filter(Boolean).join(' ');
    const local = now ? dayjs(now).locale(locale) : null;
    const weekday = local ? local.format(weekdayFormat) : '';
    const monthDay = local ? local.format(dateFormat) : '';
    const hour = now ? pad(now.getHours()) : '--';
    const minute = now ? pad(now.getMinutes()) : '--';

    // In one column: the time, a line, the date and the weekday.
    if (variant === 'stacked') {
        return (
            <div className={classNames} role="timer" aria-live="off" {...rest}>
                <div className="mk-island-time-clock">
                    {hour}
                    <span className="mk-island-time-colon">:</span>
                    {minute}
                </div>
                <div className="mk-island-time-divider" aria-hidden="true" />
                <div className="mk-island-time-stacked-date">
                    <span className="mk-island-time-stacked-month-day">{monthDay}</span>
                    <span className="mk-island-time-stacked-weekday">{weekday}</span>
                </div>
            </div>
        );
    }

    return (
        <div className={classNames} role="timer" aria-live="off" {...rest}>
            <div className="mk-island-time-clock">
                {hour}
                <span className="mk-island-time-colon">:</span>
                {minute}
            </div>
            <div className="mk-island-time-date">
                <span className="mk-island-time-weekday">{weekday}</span>
                <span className="mk-island-time-dot" aria-hidden="true">
                    ·
                </span>
                <span className="mk-island-time-month-day">{monthDay}</span>
            </div>
        </div>
    );
};

Time.displayName = 'Time';
