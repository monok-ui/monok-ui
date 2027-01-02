'use client';

import React, { useId } from 'react';

/**
 * Sailboat icon from naive-icons (MIT), copied path-by-path rather than using `SailboatIcon` directly:
 * the bottom wave line needs its own layer for horizontal scrolling, and the icon component does not expose internal paths.
 */
const WAVE_PATH =
    'M4.85 43.15 C 8.68 41.24 10.59 45.07 14.42 43.15 C 18.25 41.24 20.17 45.07 24 43.15 C 27.83 41.24 29.75 45.07 33.58 43.15 C 37.41 41.24 39.32 45.07 43.15 43.15';

/**
 * The wave path spans 4.85 → 43.15 across 4 equal segments (9.575 each), giving a wave period of 9.575
 * and a full tile width of 38.3. Because the path starts at x=4.85, shift it by -4.85 so tile 0 starts
 * at the canvas origin, then repeat every 38.3 units.
 */
const WAVE_TILE = 38.3;
const WAVE_ORIGIN = -4.85;
const WAVE_OFFSETS = [-2, -1, 0, 1].map((k) => WAVE_ORIGIN + k * WAVE_TILE);

/**
 * Only the middle 3 wave periods (28.74 units) are visible, slightly narrower than the hull.
 * The window is hard-clipped with `clipPath` without fading edges.
 *
 * Stroke width is narrowed to 1.9 — keeping the original 2.5 on a shorter wave would look like a thick band rather than a ripple.
 */
const WAVE_WIN_X = 9.63;
const WAVE_WIN_W = 28.74;
const WAVE_STROKE = 1.9;
/** Scrolls by one window width every 2s. */
const WAVE_SCROLL = WAVE_WIN_W;
/** Shifts the wave down slightly to leave a gap between hull and water (hull bottom at y=39.32, wave crest at 41.24). */
const WAVE_DROP = 1.2;
/**
 * Scales down the boat independently around the bottom center of the hull (24, 39.32) so the hull stays in place
 * relative to the water while the wave remains unaffected.
 */
const BOAT_SCALE = 0.8;
const BOAT_PIVOT_X = 24;
const BOAT_PIVOT_Y = 39.32;

export const Sailboat: React.FC = () => {
    // Multiple sailboats may render on the same page, so `<use>` and `clipPath` IDs must be unique per instance.
    const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
    const waveId = `mk-island-loading-wave-${uid}`;
    const clipId = `mk-island-loading-wave-clip-${uid}`;

    return (
        // monok-graphic: the little boat that sails across
        <svg
            viewBox="0 0 48 48"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            stroke="var(--mk-island-icon-color)"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="mk-island-loading-svg"
            role="presentation"
        >
            <defs>
                <path id={waveId} d={WAVE_PATH} stroke="#2A9D8F" strokeWidth={WAVE_STROKE} fill="none" />
                <clipPath id={clipId}>
                    <rect x={WAVE_WIN_X} y="0" width={WAVE_WIN_W} height="48" />
                </clipPath>
            </defs>

            <g
                transform={`translate(${BOAT_PIVOT_X} ${BOAT_PIVOT_Y}) scale(${BOAT_SCALE}) translate(${-BOAT_PIVOT_X} ${-BOAT_PIVOT_Y})`}
            >
                <g className="mk-island-loading-boat">
                    <path d="M22.08 9.64 L 22.08 27.83 L 9.64 27.83 Z" fill="#E76F51" />
                    <path d="M25.92 6.76 L 25.92 27.83 L 39.32 27.83 Z" fill="#FAEDCD" />
                    <path d="M24 4.85 L 24 29.75" strokeWidth="3" />
                    <path d="M7.72 31.66 L 40.28 31.66 L 35.49 39.32 L 12.51 39.32 Z" fill="#8B5E3C" />
                    <circle cx="29.75" cy="17.3" r="1.53" fill="#E76F51" stroke="none" />
                </g>
            </g>

            <g clipPath={`url(#${clipId})`}>
                <g transform={`translate(0 ${WAVE_DROP})`}>
                    <g
                        className="mk-island-loading-wave-track"
                        // Scroll distance is driven from the TS constant so LESS only reads it and the two cannot drift out of sync.
                        style={{ '--mk-island-sailboat-wave-scroll': `${WAVE_SCROLL}px` } as React.CSSProperties}
                    >
                        {WAVE_OFFSETS.map((offset) => (
                            <use key={offset} href={`#${waveId}`} transform={`translate(${offset} 0)`} />
                        ))}
                    </g>
                </g>
            </g>
        </svg>
    );
};

Sailboat.displayName = 'Sailboat';
