'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import dayjs from 'dayjs';
import { resolveShake, type CountdownShakeOptions } from './internal/countdown-motion.js';

export type CountdownSize = 'small' | 'middle' | 'large';
export type CountdownVariant = 'default' | 'island';

/** Countdown reminder rule matched against the displayed remaining seconds. */
export interface CountdownReminderRule {
    /** Applies when remaining seconds are <= this non-negative finite number; the smallest matching threshold wins. */
    seconds: number;
    /** Color for digits, separators, and enabled borders; accepts CSS colors or variables. */
    color: string;
}

export interface CountdownProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange' | 'prefix'> {
    /** End time as a timestamp or Date. */
    value: number | Date;
    /** Output format supporting DD, HH, mm, and ss. Defaults to HH:mm:ss. */
    format?: string;
    /** Content rendered before the countdown. */
    prefix?: React.ReactNode;
    /** Component size. */
    size?: CountdownSize;
    /** Visual style variant. */
    variant?: CountdownVariant;
    /** Whether digit blocks have a border. Defaults to false. */
    bordered?: boolean;
    /** Reminder configuration. Defaults to false; true uses orange at 60s and red at 10s, and an array replaces the defaults completely. */
    reminder?: boolean | readonly CountdownReminderRule[];
    /** Shake reminder. Defaults to false; accepts true / seconds shorthand, or an object customizing threshold, timing, offset, rotation, and easing. */
    shake?: boolean | number | CountdownShakeOptions;
    /** Called when remaining milliseconds change. */
    onChange?: (remaining: number) => void;
    /** Called when the countdown reaches zero. */
    onFinish?: () => void;
}

const toTimestamp = (value: number | Date) => (value instanceof Date ? value.getTime() : value);

const pad = (value: number) => String(value).padStart(2, '0');

/** Default reminder palette when enabled: orange stays warm, and red reuses the error token. */
const DEFAULT_REMINDERS: readonly CountdownReminderRule[] = [
    { seconds: 60, color: 'var(--mk-island-text-alert)' },
    { seconds: 10, color: 'var(--mk-island-error-color, #e05a5a)' },
];

/** Return the smallest matching threshold from rules in any order without sorting or mutating the caller's array. */
const getReminderColor = (seconds: number, rules: readonly CountdownReminderRule[]): string | undefined => {
    let matched: CountdownReminderRule | undefined;
    for (const rule of rules) {
        // Skip invalid rules; keep the first match on ties so duplicate thresholds have deterministic priority.
        if (!Number.isFinite(rule.seconds) || rule.seconds < 0 || !rule.color.trim()) continue;
        if (seconds <= rule.seconds && (!matched || rule.seconds < matched.seconds)) matched = rule;
    }
    return matched?.color;
};

type TimePart = { kind: 'token'; token: 'DD' | 'HH' | 'mm' | 'ss' } | { kind: 'literal'; text: string };

/** Parse the format template into tokens and literals; literals (such as ":" or "d") render verbatim as separators. */
const parseFormat = (format: string): TimePart[] => {
    const parts: TimePart[] = [];
    const re = /DD|HH|mm|ss/g;
    let last = 0;
    let m: RegExpExecArray | null;
    while ((m = re.exec(format)) !== null) {
        if (m.index > last) parts.push({ kind: 'literal', text: format.slice(last, m.index) });
        parts.push({ kind: 'token', token: m[0] as 'DD' | 'HH' | 'mm' | 'ss' });
        last = m.index + m[0].length;
    }
    if (last < format.length) parts.push({ kind: 'literal', text: format.slice(last) });
    return parts;
};

/** Split rounded-up remaining seconds into days/hours/minutes/seconds; hours do not roll into days when format includes DD. */
const splitSeconds = (totalSeconds: number, format: string) => {
    const days = Math.floor(totalSeconds / 86_400);
    const hasDays = format.includes('DD');
    const hours = hasDays ? Math.floor((totalSeconds % 86_400) / 3_600) : Math.floor(totalSeconds / 3_600);
    const minutes = Math.floor((totalSeconds % 3_600) / 60);
    const seconds = totalSeconds % 60;
    return { DD: pad(days), HH: pad(hours), mm: pad(minutes), ss: pad(seconds) } as const;
};

const DIGIT_FACES = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'] as const;

/**
 * Single digit slot: vertical strip with two 0-9 cycles (20 faces), scrolled with translateY to the current digit.
 * Every change scrolls downward (new digits enter from the top). When wrapping past 0, jump instantaneously to the
 * same digit in the next cycle and continue scrolling downward so the direction stays consistent (odometer-style).
 */
const DigitRoll = ({ digit }: { digit: string }) => {
    const stripRef = useRef<HTMLSpanElement>(null);
    // pos is the index on the 20-face strip; pos % 10 is the displayed digit.
    const posRef = useRef(Number(digit));
    const prevDigit = useRef(digit);

    useEffect(() => {
        const el = stripRef.current;
        if (!el) return;
        const prev = Number(prevDigit.current);
        const next = Number(digit);
        prevDigit.current = digit;
        if (prev === next) return;

        // Steps to scroll downward: decrementing takes 1 step, and wrapping 0 -> 9 also takes 1 step.
        const delta = (prev - next + 10) % 10;
        let from = posRef.current;
        let target = from - delta;

        if (target < 0) {
            // Cross-cycle wrap: disable transition, jump to the same digit in the next cycle (no visual change), then scroll down.
            from += 10;
            target = from - delta;
            el.style.transition = 'none';
            el.style.transform = `translateY(-${from * 5}%)`;
            void el.offsetHeight; // Force reflow so the jump takes effect first.
            el.style.transition = '';
        }

        posRef.current = target;
        el.style.transform = `translateY(-${target * 5}%)`;
    }, [digit]);

    return (
        <span className="mk-island-countdown-digit-cell">
            <span
                ref={stripRef}
                className="mk-island-countdown-digit-strip"
                style={{ transform: `translateY(-${posRef.current * 5}%)` }}
            >
                {[...DIGIT_FACES, ...DIGIT_FACES].map((face, i) => (
                    <span key={i} className="mk-island-countdown-digit-face">
                        {face}
                    </span>
                ))}
            </span>
        </span>
    );
};

export const Countdown: React.FC<CountdownProps> = ({
    value,
    format = 'HH:mm:ss',
    prefix,
    size = 'middle',
    variant = 'default',
    bordered = false,
    reminder = false,
    shake = false,
    onChange,
    onFinish,
    className,
    style,
    ...rest
}) => {
    // Rebuilding a Date object for the same deadline must not re-trigger completion feedback for this round.
    const deadline = toTimestamp(value);
    // Remaining milliseconds until the deadline; dayjs diff handles timezone and DST boundaries accurately.
    const getRemaining = useCallback(() => Math.max(0, dayjs(deadline).diff(dayjs())), [deadline]);
    const [remaining, setRemaining] = useState(0);
    // Render a placeholder on both SSR and the initial client frame, then write the real remaining time after mount;
    // otherwise a few hundred milliseconds difference in `Date.now()` would cause a hydration mismatch.
    const [mounted, setMounted] = useState(false);
    const timerRef = useRef<HTMLDivElement>(null);
    const [motionVisible, setMotionVisible] = useState(false);
    const shakeOptions = resolveShake(shake);
    const finishedRef = useRef(false);
    const onChangeRef = useRef(onChange);
    const onFinishRef = useRef(onFinish);

    onChangeRef.current = onChange;
    onFinishRef.current = onFinish;

    useEffect(() => {
        setMounted(true);
        finishedRef.current = false;
        let timer: number | undefined;

        const update = () => {
            const next = getRemaining();
            setRemaining(next);
            onChangeRef.current?.(next);

            if (next === 0) {
                if (!finishedRef.current) {
                    finishedRef.current = true;
                    onFinishRef.current?.();
                }
                // Clear the timer after reaching zero so setInterval does not keep firing.
                if (timer !== undefined) {
                    window.clearInterval(timer);
                    timer = undefined;
                }
            }
            return next;
        };

        if (update() > 0) {
            timer = window.setInterval(update, 250);
        }

        return () => {
            if (timer !== undefined) {
                window.clearInterval(timer);
            }
        };
    }, [getRemaining, deadline]);

    // Use the same rounded-up seconds as the display so a 10s reminder does not start while 11s is still shown.
    // Stay null before mount so reminder/shake colors do not apply to the placeholder.
    const remainingSeconds = mounted ? Math.ceil(remaining / 1_000) : null;
    const reminderColor =
        remainingSeconds === null
            ? undefined
            : getReminderColor(remainingSeconds, reminder === true ? DEFAULT_REMINDERS : reminder || []);
    // Share the threshold with displayed seconds; zero or non-positive configs never shake, and resetting the deadline re-arms reminders.
    const shaking = remainingSeconds !== null && remainingSeconds > 0 && remainingSeconds <= shakeOptions.seconds;
    const urgent = remainingSeconds !== null && shaking && remainingSeconds <= shakeOptions.urgentSeconds;
    useEffect(() => {
        const element = timerRef.current;
        if (!element || !shaking) return;
        let visible = typeof IntersectionObserver === 'undefined';
        /** Combine viewport and page visibility so shaking pauses when offscreen or in the background. */
        const update = () => {
            // Still respect viewport intersection when the tab becomes visible so scrolled-away timers stay paused.
            setMotionVisible(visible && !document.hidden);
        };
        const observer =
            typeof IntersectionObserver === 'undefined'
                ? undefined
                : new IntersectionObserver(([entry]) => {
                      visible = entry?.isIntersecting ?? false;
                      update();
                  });
        observer?.observe(element);
        document.addEventListener('visibilitychange', update);
        update();
        return () => {
            observer?.disconnect();
            document.removeEventListener('visibilitychange', update);
        };
    }, [shaking]);
    const classNames = [
        'mk-island mk-island-countdown',
        `mk-island-countdown-${size}`,
        `mk-island-countdown-${variant}`,
        bordered && 'mk-island-countdown-bordered',
        reminderColor && 'mk-island-countdown-reminding',
        shaking && 'mk-island-countdown-shaking',
        urgent && 'mk-island-countdown-urgent',
        className,
    ]
        .filter(Boolean)
        .join(' ');
    const parts = parseFormat(format);
    const digits = splitSeconds(remainingSeconds ?? 0, format);
    // Screen-reader text: rolling digit strips are hidden from assistive tech and replaced with the full formatted string.
    const readable = parts.map((part) => (part.kind === 'token' ? digits[part.token] : part.text)).join('');
    // Before mount, render a placeholder matching the format width so SSR and the initial client frame match identically.
    const placeholder = format.replace(/DD|HH|mm|ss/g, '--');

    return (
        <div
            ref={timerRef}
            className={classNames}
            style={
                {
                    ...style,
                    '--mk-island-countdown-reminder-color': reminderColor,
                    '--mk-island-countdown-shake-duration': `${shakeOptions.duration}ms`,
                    '--mk-island-countdown-shake-distance': `${shakeOptions.distance}px`,
                    '--mk-island-countdown-shake-angle': `${shakeOptions.rotation}deg`,
                    '--mk-island-countdown-urgent-duration': `${shakeOptions.urgentDuration}ms`,
                    '--mk-island-countdown-urgent-distance': `${shakeOptions.urgentDistance}px`,
                    '--mk-island-countdown-urgent-angle': `${shakeOptions.urgentRotation}deg`,
                    '--mk-island-countdown-shake-easing': shakeOptions.easing,
                } as React.CSSProperties
            }
            role="timer"
            aria-live="off"
            {...rest}
        >
            {prefix !== undefined && <span className="mk-island-countdown-prefix">{prefix}</span>}
            {mounted ? (
                <span
                    aria-hidden="true"
                    className="mk-island-countdown-group"
                    style={shaking ? { animationPlayState: motionVisible ? 'running' : 'paused' } : undefined}
                >
                    {parts.map((part, i) =>
                        part.kind === 'token' ? (
                            <span key={`${part.token}-${i}`} className="mk-island-countdown-unit">
                                {digits[part.token].split('').map((d, j) => (
                                    <DigitRoll key={`${part.token}-${j}`} digit={d} />
                                ))}
                            </span>
                        ) : (
                            <span key={`sep-${i}`} className={/[:\uFF1A]/.test(part.text) ? 'mk-island-countdown-colon' : 'mk-island-countdown-sep'}>
                                {part.text}
                            </span>
                        )
                    )}
                </span>
            ) : (
                <span aria-hidden="true" className="mk-island-countdown-group">
                    {placeholder}
                </span>
            )}
            <span className="mk-island-countdown-sr-only">{mounted ? readable : placeholder}</span>
        </div>
    );
};

Countdown.displayName = 'Countdown';

export type { CountdownShakeOptions } from './internal/countdown-motion.js';
