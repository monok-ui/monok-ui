'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { classNames } from './internal/class-names.js';
import { Wave } from './internal/wave.js';
import { ProgressSize, ProgressProps, ProgressTone, ProgressVariant } from './internal/progress-types.js';
import { coffeeBreak, forestGrove, starryCamp, sweetCorner } from './internal/scenes.js';

const VARIANT_BG: Record<ProgressVariant, string> = {
    'sweet-corner': sweetCorner,
    'forest-grove': forestGrove,
    'starry-camp': starryCamp,
    'coffee-break': coffeeBreak,
};

const SIZE_CLASS: Record<ProgressSize, string> = {
    small: 'mk-island-progress-size-small',
    middle: 'mk-island-progress-size-middle',
    large: 'mk-island-progress-size-large',
};

const TONE_CLASS: Partial<Record<ProgressTone, string>> = {
    yellow: 'mk-island-progress-tone-yellow',
    green: 'mk-island-progress-tone-green',
    brown: 'mk-island-progress-tone-brown',
    pink: 'mk-island-progress-tone-pink',
};

export const Progress: React.FC<ProgressProps> = ({
    percent,
    size = 'middle',
    variant,
    tone = 'mint',
    color,
    wave = false,
    animated = true,
    showInfo = true,
    infoFormat,
    duration = 0.6,
    className,
    style,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledBy,
}) => {
    const safePercent = useMemo(() => {
        if (typeof percent !== 'number' || Number.isNaN(percent)) return 0;
        return Math.max(0, Math.min(100, percent));
    }, [percent]);

    const renderedInfo = useMemo(() => {
        if (infoFormat) return infoFormat(safePercent);
        return `${Math.round(safePercent)}%`;
    }, [infoFormat, safePercent]);

    // Track width (px): the image fills the full track width (top portion), and fill shows only the left progress-width part = revealed from the left
    const trackRef = useRef<HTMLDivElement | null>(null);
    const [trackW, setTrackW] = useState(0);
    useEffect(() => {
        const el = trackRef.current;
        if (!el) return;
        if (typeof ResizeObserver === 'undefined') {
            setTrackW(el.clientWidth);
            return;
        }
        const ro = new ResizeObserver((entries) => {
            setTrackW(entries[0]?.contentRect?.width ?? el.clientWidth);
        });
        ro.observe(el);
        setTrackW(el.clientWidth);
        return () => ro.disconnect();
    }, []);

    const inlineFillStyle: React.CSSProperties = {
        width: `${safePercent}%`,
        transitionDuration: `${duration}s`,
        // Scene image takes priority; custom colors use a transparent highlight overlay so the default mint gradient does not cover them.
        ...(variant
            ? {
                  backgroundImage: `url(${VARIANT_BG[variant]})`,
                  backgroundRepeat: 'no-repeat',
                  backgroundPosition: 'left top',
                  backgroundSize: trackW > 0 ? `${trackW}px auto` : '100% auto',
              }
            : color
              ? {
                    backgroundColor: color,
                    backgroundImage:
                        'linear-gradient(180deg, rgba(255,255,255,0.24), transparent 60%, rgba(61,52,40,0.08))',
                }
              : {}),
    };

    // Percentage text is fixed to the right of the progress bar
    const cls = classNames('mk-island mk-island-progress', className);
    const trackCls = classNames('mk-island-progress-track', SIZE_CLASS[size]);
    const fillCls = classNames('mk-island-progress-fill', duration === 0 && 'mk-island-progress-no-transition', tone !== 'mint' && TONE_CLASS[tone]);

    const ariaValueText = typeof renderedInfo === 'string' ? renderedInfo : undefined;

    return (
        <div
            className={cls}
            style={style}
            role="progressbar"
            aria-label={ariaLabel}
            aria-labelledby={ariaLabelledBy}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(safePercent)}
            aria-valuetext={ariaValueText}
        >
            <div className="mk-island-progress-row">
                <div className={trackCls} ref={trackRef}>
                    <div className={fillCls} style={inlineFillStyle}>
                        {wave && <Wave animated={animated && safePercent > 0 && safePercent < 100} />}
                    </div>
                </div>
                {showInfo && <div className={classNames('mk-island-progress-info', 'mk-island-progress-right')}>{renderedInfo}</div>}
            </div>
        </div>
    );
};

Progress.displayName = 'Progress';

export type { ProgressProps, ProgressSize, ProgressTone } from './internal/progress-types.js';
