'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';

export type CountUpSize = 'small' | 'middle' | 'large';
export type CountUpVariant = 'default' | 'island';

/** Built-in easing curve names. */
export type CountUpEasingName = 'linear' | 'easeInCubic' | 'easeOutCubic' | 'easeInOutCubic' | 'easeOutExpo';
/** Custom easing function taking linear progress (0 to 1) and returning eased progress (0 to 1). */
export type CountUpEasingFunction = (progress: number) => number;
export type CountUpEasing = CountUpEasingName | CountUpEasingFunction;

/** Return value of onComplete: return { shouldRepeat: true } to replay after delay seconds. */
export interface CountUpCompleteResult {
    /** Whether to replay the animation. */
    shouldRepeat?: boolean;
    /** Wait time (seconds) before replaying. Defaults to 0. */
    delay?: number;
    /** Starting value used when replaying. Defaults to start. */
    newStartAt?: number;
}

export interface CountUpCelebrateOptions {
    /** Sticker text or any ReactNode; omit to hide the sticker. */
    text?: React.ReactNode;
}

export interface CountUpRenderState {
    /** Current displayed value. */
    value: number;
    /** Reset to the starting value and replay. */
    reset: (newStartAt?: number) => void;
}

export interface CountUpProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'prefix' | 'children'> {
    /** Starting value. Defaults to 0. */
    start?: number;
    /** Target value (for example, a total score). */
    end: number;
    /** Animation duration (seconds). Defaults to 2; pass 0 to show the target immediately. */
    duration?: number;
    /** Whether counting is active. Defaults to false; switching to false pauses at the current value, and switching back to true resumes from there. */
    isCounting?: boolean;
    /** Decimal places. Defaults to the larger decimal count of start and end. */
    decimalPlaces?: number;
    /** Decimal separator. Defaults to '.'. */
    decimalSeparator?: string;
    /** Thousands separator. Defaults to '' (no grouping). */
    thousandsSeparator?: string;
    /** Easing curve. Defaults to 'easeOutCubic'. */
    easing?: CountUpEasing;
    /** Custom number formatter; takes precedence over decimalPlaces, decimalSeparator, and thousandsSeparator. */
    formatter?: (value: number) => React.ReactNode;
    /** Display update interval (seconds). 0 updates every frame. Defaults to 0. */
    updateInterval?: number;
    /** Prefix rendered before the number, e.g. '¥'. */
    prefix?: React.ReactNode;
    /** Suffix rendered after the number, e.g. 'pts'. */
    suffix?: React.ReactNode;
    /** Component size. */
    size?: CountUpSize;
    /** Visual style variant. */
    variant?: CountUpVariant;
    /** Whether the number plate has a border. Defaults to false. */
    bordered?: boolean;
    /** Celebration effect after counting finishes (bounce, rings, and sparkles); passing text also pops a sticker. Disabled by default. */
    celebrate?: boolean | CountUpCelebrateOptions;
    /** Called with the displayed value on each frame, regardless of updateInterval. */
    onUpdate?: (value: number) => void;
    /** Called when counting finishes; may return CountUpCompleteResult to replay. */
    onComplete?: (elapsedTime: number) => void | CountUpCompleteResult;
    /**
     * Render function receiving { value, reset } to fully customize number rendering.
     * Note: the number plate is hidden from assistive technologies (aria-hidden), so render only presentational content here and place focusable elements outside.
     */
    children?: (state: CountUpRenderState) => React.ReactNode;
}

const EASINGS: Record<CountUpEasingName, CountUpEasingFunction> = {
    linear: (progress) => progress,
    easeInCubic: (progress) => progress * progress * progress,
    easeOutCubic: (progress) => 1 - (1 - progress) ** 3,
    easeInOutCubic: (progress) =>
        progress < 0.5 ? 4 * progress * progress * progress : 1 - (-2 * progress + 2) ** 3 / 2,
    easeOutExpo: (progress) => (progress >= 1 ? 1 : 1 - 2 ** (-10 * progress)),
};

/** Fall back to easeOutCubic for unknown easing names so invalid JS values do not break the animation. */
const resolveEasing = (easing: CountUpEasing): CountUpEasingFunction => {
    if (typeof easing === 'function') return easing;
    const named = (EASINGS as Record<string, CountUpEasingFunction>)[easing];
    return named ?? EASINGS.easeOutCubic;
};

/** Number of decimal places in a value (used to infer the default decimalPlaces). */
const decimalCount = (value: number): number => {
    const text = String(value);
    const dot = text.indexOf('.');
    return dot === -1 ? 0 : text.length - dot - 1;
};

/** Insert thousands separators; returns the text unchanged when separator is empty. */
const groupThousands = (text: string, separator: string): string =>
    separator === '' ? text : text.replace(/\B(?=(\d{3})+(?!\d))/g, separator);

/** Default formatting: round to decimalPlaces, then apply thousands and decimal separators. */
const formatNumber = (value: number, decimalPlaces: number, decimalSeparator: string, thousandsSeparator: string) => {
    if (decimalPlaces <= 0) {
        return groupThousands(String(Math.round(value)), thousandsSeparator);
    }
    const [integer, fraction] = value.toFixed(decimalPlaces).split('.');
    return `${groupThousands(integer!, thousandsSeparator)}${decimalSeparator}${fraction}`;
};

/** Total duration (ms) of the celebration effect; slightly longer than the CSS animation so the class is cleared automatically for future replays. */
const CELEBRATE_DURATION = 900;

export const CountUp: React.FC<CountUpProps> = ({
    start = 0,
    end,
    duration = 2,
    isCounting = false,
    decimalPlaces,
    decimalSeparator = '.',
    thousandsSeparator = '',
    easing = 'easeOutCubic',
    formatter,
    updateInterval = 0,
    prefix,
    suffix,
    size = 'middle',
    variant = 'default',
    bordered = false,
    celebrate = false,
    onUpdate,
    onComplete,
    children,
    className,
    ...rest
}) => {
    const places = decimalPlaces ?? Math.max(decimalCount(start), decimalCount(end));

    const [display, setDisplay] = useState(start);
    const [counting, setCounting] = useState(false);
    const [celebrating, setCelebrating] = useState(false);
    /** Increment to restart the animation; both reset and onComplete replay trigger the main effect via this token. */
    const [runToken, setRunToken] = useState(0);

    const frameRef = useRef<number | null>(null);
    const repeatTimerRef = useRef<number | null>(null);
    const celebrateTimerRef = useRef<number | null>(null);
    const elapsedRef = useRef(0);
    const lastTimestampRef = useRef<number | null>(null);
    const completedRef = useRef(false);
    const pendingStartRef = useRef<number | undefined>(undefined);
    /** Previously rendered text, used to skip frames whose formatted output did not change. */
    const formattedRef = useRef<string | null>(null);
    /** Active start|end|duration combination; changes restart the animation. */
    const targetRef = useRef(`${start}|${end}|${duration}`);
    const tokenRef = useRef(0);

    // Store latest callbacks/options in refs so changing references do not restart the animation loop.
    const formatRef = useRef<(value: number) => React.ReactNode>(() => null);
    const easingRef = useRef(easing);
    const updateIntervalRef = useRef(updateInterval);
    const onUpdateRef = useRef(onUpdate);
    const onCompleteRef = useRef(onComplete);
    const celebrateRef = useRef(celebrate);

    formatRef.current = (value) =>
        formatter ? formatter(value) : formatNumber(value, places, decimalSeparator, thousandsSeparator);
    easingRef.current = easing;
    updateIntervalRef.current = updateInterval;
    onUpdateRef.current = onUpdate;
    onCompleteRef.current = onComplete;
    celebrateRef.current = celebrate;

    useEffect(() => {
        const clearFrame = () => {
            if (frameRef.current !== null) {
                cancelAnimationFrame(frameRef.current);
                frameRef.current = null;
            }
        };
        const clearRepeat = () => {
            if (repeatTimerRef.current !== null) {
                window.clearTimeout(repeatTimerRef.current);
                repeatTimerRef.current = null;
            }
        };
        /** Only call setState when the formatted output changes so long animations do not recreate DOM every frame. */
        const commit = (next: number, force = false) => {
            const rendered = formatRef.current(next);
            const key = typeof rendered === 'string' || typeof rendered === 'number' ? String(rendered) : null;
            if (!force && key !== null && key === formattedRef.current) return;
            formattedRef.current = key;
            setDisplay(next);
        };

        const finish = (elapsedMs: number) => {
            completedRef.current = true;
            lastTimestampRef.current = null;
            setCounting(false);
            commit(end, true);

            if (celebrateRef.current) {
                setCelebrating(true);
                if (celebrateTimerRef.current !== null) {
                    window.clearTimeout(celebrateTimerRef.current);
                }
                celebrateTimerRef.current = window.setTimeout(() => {
                    celebrateTimerRef.current = null;
                    setCelebrating(false);
                }, CELEBRATE_DURATION);
            }

            const result = onCompleteRef.current?.(elapsedMs / 1_000);
            if (result && result.shouldRepeat) {
                clearRepeat();
                repeatTimerRef.current = window.setTimeout(
                    () => {
                        repeatTimerRef.current = null;
                        pendingStartRef.current = result.newStartAt;
                        setRunToken((token) => token + 1);
                    },
                    Math.max(0, result.delay ?? 0) * 1_000
                );
            }
        };

        const totalMs = Math.max(0, duration) * 1_000;

        const step = (timestamp: number): void => {
            frameRef.current = null;
            // Only record the timestamp baseline on the first frame so elapsed starts at 0.
            if (lastTimestampRef.current === null) {
                lastTimestampRef.current = timestamp;
                frameRef.current = requestAnimationFrame(step);
                return;
            }

            elapsedRef.current += timestamp - lastTimestampRef.current;
            lastTimestampRef.current = timestamp;

            const elapsed = elapsedRef.current;
            const intervalMs = Math.max(0, updateIntervalRef.current) * 1_000;
            // When updateInterval > 0, quantize elapsed time to the interval, matching use-count-up.
            const quantized = intervalMs > 0 ? Math.floor(elapsed / intervalMs) * intervalMs : elapsed;
            const done = elapsed >= totalMs;
            const progress = done ? 1 : Math.min(1, Math.max(0, quantized / totalMs));
            const next = done ? end : start + (end - start) * resolveEasing(easingRef.current)(progress);

            onUpdateRef.current?.(next);

            if (done) {
                finish(elapsed);
                return;
            }

            commit(next);
            frameRef.current = requestAnimationFrame(step);
        };

        // Restart when start / end / duration change; reset and onComplete replay trigger via runToken.
        const target = `${start}|${end}|${duration}`;
        const restart = target !== targetRef.current || runToken !== tokenRef.current;
        const pendingStart = pendingStartRef.current;
        targetRef.current = target;
        tokenRef.current = runToken;

        if (restart) {
            elapsedRef.current = 0;
            lastTimestampRef.current = null;
            completedRef.current = false;
            setCelebrating(false);
            commit(typeof pendingStart === 'number' ? pendingStart : start, true);
        }
        pendingStartRef.current = undefined;

        if (!isCounting || completedRef.current) {
            setCounting(false);
            return undefined;
        }

        // When rAF is unavailable (legacy browsers or non-visual environments), fall back to showing the start value statically without throwing.
        if (typeof requestAnimationFrame !== 'function' || typeof cancelAnimationFrame !== 'function') {
            setCounting(false);
            return undefined;
        }

        // With duration = 0, finish immediately without waiting a frame; return cleanup because onComplete may still schedule a replay timer.
        if (totalMs === 0) {
            finish(0);
            return () => {
                clearFrame();
                clearRepeat();
            };
        }

        lastTimestampRef.current = null;
        setCounting(true);
        frameRef.current = requestAnimationFrame(step);

        return () => {
            clearFrame();
            clearRepeat();
        };
    }, [isCounting, start, end, duration, runToken]);

    // Clear the celebration timer on unmount to avoid setState on an unmounted component.
    useEffect(
        () => () => {
            if (celebrateTimerRef.current !== null) {
                window.clearTimeout(celebrateTimerRef.current);
            }
        },
        []
    );

    const reset = useCallback((newStartAt?: number) => {
        pendingStartRef.current = newStartAt;
        setRunToken((token) => token + 1);
    }, []);

    const content = typeof children === 'function' ? children({ value: display, reset }) : formatRef.current(display);
    // Avoid noisy screen-reader updates while counting; announce the final value once settled (using default formatting, not formatter).
    const readable = counting ? '' : formatNumber(display, places, decimalSeparator, thousandsSeparator);
    const celebrateText = typeof celebrate === 'object' ? celebrate.text : undefined;
    const classNames = [
        'mk-island mk-island-count-up',
        `mk-island-count-up-${size}`,
        `mk-island-count-up-${variant}`,
        bordered && 'mk-island-count-up-bordered',
        celebrating && 'mk-island-count-up-celebrating',
        className,
    ]
        .filter(Boolean)
        .join(' ');

    return (
        <div className={classNames} role="status" {...rest}>
            <span className="mk-island-count-up-plate-wrap">
                {celebrating && (
                    <span className="mk-island-count-up-effects" aria-hidden="true">
                        <span className="mk-island-count-up-ring" />
                        <span className="mk-island-count-up-ring" />
                        <span className="mk-island-count-up-sparkles">
                            <span className="mk-island-count-up-sparkle" />
                            <span className="mk-island-count-up-sparkle" />
                            <span className="mk-island-count-up-sparkle" />
                            <span className="mk-island-count-up-sparkle" />
                        </span>
                        {celebrateText !== undefined && (
                            <span className="mk-island-count-up-badge-wrap">
                                <span className="mk-island-count-up-badge">{celebrateText}</span>
                            </span>
                        )}
                    </span>
                )}
                <span className="mk-island-count-up-plate" aria-hidden="true">
                    {prefix !== undefined && <span className="mk-island-count-up-affix">{prefix}</span>}
                    <span className="mk-island-count-up-number">{content}</span>
                    {suffix !== undefined && <span className="mk-island-count-up-affix">{suffix}</span>}
                </span>
            </span>
            <span className="mk-island-count-up-sr-only">{readable}</span>
        </div>
    );
};

CountUp.displayName = 'CountUp';
