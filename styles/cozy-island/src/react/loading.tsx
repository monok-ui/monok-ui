'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useMessages } from './internal/messages.js';
import { LoadingProps } from './internal/loading-types.js';
import { Sailboat } from './internal/loading-sailboat.js';

const FLAKE_COUNT = 50;

/** The mask radius is computed in JS and written to a CSS variable; custom properties must be registered for transition interpolation. */
type MaskStyle = React.CSSProperties & {
    '--mk-island-loading-mask-duration'?: string;
    '--mk-island-loading-mask-r'?: string;
};

/** Static top offset of each flake, used only under reduced motion; see loading.module.less. */
type FlakeStyle = React.CSSProperties & {
    '--mk-island-loading-flake-top': string;
};

export const Loading: React.FC<LoadingProps> = ({
    messages,
    type = 'snow',
    showBoat = true,
    active = true,
    tip,
    delay = 0,
    fadeDuration = 0.6,
    zIndex = 100,
    className,
    style,
    ...rest
}) => {
    const t = useMessages(messages);
    const isCircle = type === 'circle';
    // `shown`: the overlay is mounted (including during fade-out); `exiting`: fading out.
    // Derive the initial value directly from props: starting from false would wait until the effect runs,
    // revealing content behind the overlay on the first frame (causing a flash on page-level loaders that mount active).
    const [shown, setShown] = useState(active && delay === 0);
    const [exiting, setExiting] = useState(false);
    const [maskRadius, setMaskRadius] = useState(0);
    // Mirror `shown` in a ref so the effect can read it without adding it to dependencies.
    const shownRef = useRef(false);
    const showTimerRef = useRef<number>(undefined);
    const hideTimerRef = useRef<number>(undefined);
    const rootRef = useRef<HTMLDivElement>(null);

    // Generate 50 snowflakes with random sizes (1–6px), horizontal positions (0–100%), and fall durations (6–12s).
    // Negative delays start each flake mid-cycle so the screen is populated immediately on first paint.
    // Static vertical positions are scattered the same way so flakes still cover the viewport when animations are disabled.
    const flakes = useMemo<FlakeStyle[]>(
        () =>
            Array.from({ length: FLAKE_COUNT }, () => {
                const size = Math.random() * 5 + 1;
                const duration = Math.random() * 6 + 6;
                return {
                    width: size,
                    height: size,
                    left: `${Math.random() * 100}%`,
                    animationDuration: `${duration}s`,
                    animationDelay: `${-Math.random() * duration}s`,
                    '--mk-island-loading-flake-top': `${Math.random() * 100}%`,
                };
            }),
        []
    );

    useEffect(() => {
        window.clearTimeout(showTimerRef.current);

        if (active) {
            // Re-activated mid-fade: cancel the unmount timer and return to opaque immediately.
            window.clearTimeout(hideTimerRef.current);
            setExiting(false);
            if (delay === 0) {
                shownRef.current = true;
                setShown(true);
            } else {
                showTimerRef.current = window.setTimeout(() => {
                    shownRef.current = true;
                    setShown(true);
                }, delay);
            }
            return () => window.clearTimeout(showTimerRef.current);
        }

        // active=false: fade out only if the loader has been shown.
        if (shownRef.current) {
            setExiting(true);
            hideTimerRef.current = window.setTimeout(() => {
                shownRef.current = false;
                setShown(false);
                setExiting(false);
            }, fadeDuration * 1000);
        }
    }, [active, delay, fadeDuration]);

    // Expanding circle radius: must cover the container diagonal so no ring remains at the corners.
    // Kept in a separate effect rather than inside the exit branch above so the radius is written after `.masking`
    // is applied, ensuring the custom property transitions from 0 to the target value.
    useEffect(() => {
        if (!exiting || !isCircle) {
            setMaskRadius(0);
            return;
        }
        const rect = rootRef.current?.getBoundingClientRect();
        const width = rect?.width || window.innerWidth;
        const height = rect?.height || window.innerHeight;
        setMaskRadius(Math.ceil(Math.hypot(width, height) / 2) + 50);
    }, [exiting, isCircle]);

    // Clean up timers on unmount.
    useEffect(
        () => () => {
            window.clearTimeout(showTimerRef.current);
            window.clearTimeout(hideTimerRef.current);
        },
        []
    );

    if (!shown) return null;

    const rootCls = [
        'mk-island mk-island-loading',
        isCircle && 'mk-island-loading-circle',
        exiting && (isCircle ? 'mk-island-loading-masking' : 'mk-island-loading-exiting'),
        className,
    ]
        .filter(Boolean)
        .join(' ');

    const rootStyle: MaskStyle = {
        zIndex,
        ...(isCircle ? { '--mk-island-loading-mask-duration': `${fadeDuration}s` } : {}),
        ...(isCircle ? { '--mk-island-loading-mask-r': `${maskRadius}px` } : {}),
        ...(exiting && !isCircle ? { transitionDuration: `${fadeDuration}s` } : {}),
        ...style,
    };

    const caption = tip ? <div className="mk-island-loading-tip">{tip}</div> : <span className="mk-island-loading-sr-only">{t.loading}</span>;

    return (
        <div ref={rootRef} className={rootCls} style={rootStyle} role="status" {...rest}>
            {isCircle ? (
                <>
                    {showBoat && (
                        <div className="mk-island-loading-sailboat-scene" aria-hidden="true">
                            <Sailboat />
                        </div>
                    )}
                    {caption}
                </>
            ) : (
                <>
                    <div className="mk-island-loading-snow" aria-hidden="true">
                        {flakes.map((flakeStyle, i) => (
                            <span key={i} className="mk-island-loading-flake" style={flakeStyle} />
                        ))}
                    </div>
                    <span className="mk-island-loading-vignette" aria-hidden="true" />
                    {caption}
                </>
            )}
        </div>
    );
};

Loading.displayName = 'Loading';

export type { LoadingProps, LoadingType } from './internal/loading-types.js';
