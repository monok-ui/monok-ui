'use client';

import React from 'react';
import { classNames } from './internal/class-names.js';

export type ScrollbarDirection = 'vertical' | 'horizontal' | 'both';

export interface ScrollbarProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> {
    /** Container height; numbers are treated as px. Most commonly used for vertical scrolling. */
    height?: number | string;
    /** Maximum container height. */
    maxHeight?: number | string;
    /** Container width; numbers are treated as px. Most commonly used for horizontal scrolling. */
    width?: number | string;
    /** Maximum container width. */
    maxWidth?: number | string;
    /** Scroll direction, default vertical; the other axis is clipped rather than keeping a second scrollbar. */
    direction?: ScrollbarDirection;
    /** Thumb color, defaulting to the secondary text color; pass a CSS variable to follow theme changes. */
    thumbColor?: string;
    /** Thumb thickness (px), default 8 — thinner than classic system scrollbars; 0 hides the scrollbar (content still scrolls), negative values are treated as 0. */
    thumbSize?: number;
    /** Whether to show the track background color, default false (only the thumb is visible). */
    showTrack?: boolean;
    /** Content of the scroll area. */
    children?: React.ReactNode;
}

const DEFAULT_THUMB_SIZE = 8;

/** Constrain thumbSize to the valid range. Negative values would invalidate the whole width declaration and fall back to a 15px system scrollbar (wider than default), so they are treated as 0. */
const normalizeThumbSize = (thumbSize: number) =>
    Number.isFinite(thumbSize) ? Math.max(0, thumbSize) : DEFAULT_THUMB_SIZE;

export const Scrollbar = React.forwardRef<HTMLDivElement, ScrollbarProps>(
    (
        {
            height,
            maxHeight,
            width,
            maxWidth,
            direction = 'vertical',
            thumbColor,
            thumbSize = DEFAULT_THUMB_SIZE,
            showTrack = false,
            className,
            style,
            children,
            ...rest
        },
        ref
    ) => {
        const thumbSizePx = normalizeThumbSize(thumbSize);
        const rootClassName = classNames(
            'mk-island mk-island-scrollbar',
            `mk-island-scrollbar-${direction}`,
            showTrack && 'mk-island-scrollbar-show-track',
            thumbSizePx === 0 && 'mk-island-scrollbar-hidden',
            className
        );

        return (
            <div
                ref={ref}
                className={rootClassName}
                style={
                    {
                        height,
                        maxHeight,
                        width,
                        maxWidth,
                        '--mk-island-scrollbar-thumb': thumbColor,
                        '--mk-island-scrollbar-size': `${thumbSizePx}px`,
                        ...style,
                    } as React.CSSProperties
                }
                // The scroll area must be keyboard-focusable, otherwise arrow-key scrolling fails in older Chrome / Safari
                tabIndex={0}
                {...rest}
            >
                {children}
            </div>
        );
    }
);

Scrollbar.displayName = 'Scrollbar';
