'use client';

import React from 'react';
import { sweetCorner, coffeeBreak } from './internal/scenes.js';

/**
 * Background pattern type (dots-* wallpaper base colors match the Card pattern-* series):
 * - default: cream polka dots (default)
 * - grid: 24px grid with thin border-colored lines
 * - dots-dark-green: dark green polka dots
 * - sprinkles: colorful cylindrical sugar sprinkles scattered randomly
 * - sweet-corner / coffee-break: scene background images (same as Progress scene images, filled with cover)
 * - remaining 12 dots-* colors: pastel polka-dot wallpapers matching the Card pattern-* series
 */
export type BackgroundType =
    | 'default'
    | 'grid'
    | 'dots-dark-green'
    | 'sprinkles'
    | 'sweet-corner'
    | 'coffee-break'
    | 'dots-pink'
    | 'dots-purple'
    | 'dots-blue'
    | 'dots-yellow'
    | 'dots-orange'
    | 'dots-teal'
    | 'dots-green'
    | 'dots-red'
    | 'dots-lime-green'
    | 'dots-yellow-green'
    | 'dots-brown'
    | 'dots-warm-peach-pink'
    | 'dots-gray';

const BG_IMAGE: Partial<Record<BackgroundType, string>> = {
    'sweet-corner': sweetCorner,
    'coffee-break': coffeeBreak,
};

export interface BackgroundProps extends React.HTMLAttributes<HTMLDivElement> {
    /** Background pattern type (dots-* base colors match the Card pattern-* series). Defaults to cream polka dots. */
    type?: BackgroundType;
    /** Content rendered on top of the patterned background. */
    children?: React.ReactNode;
}

export const Background: React.FC<BackgroundProps> = ({ type = 'default', className, children, style, ...rest }) => {
    const cls = ['mk-island mk-island-background', `mk-island-background-bg-${type}`, className].filter(Boolean).join(' ');
    const bgImage = BG_IMAGE[type];
    return (
        <div
            className={cls}
            style={{ ...(bgImage ? { backgroundImage: `url(${bgImage})` } : null), ...style }}
            {...rest}
        >
            {children}
        </div>
    );
};

Background.displayName = 'Background';
