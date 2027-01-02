'use client';

import React from 'react';

export type CursorType = 'default' | 'raindrop';

export interface CursorProps {
    /** Child elements. */
    children?: React.ReactNode;
    /** Custom class name. */
    className?: string;
    /** Custom inline styles. */
    style?: React.CSSProperties;
    /**
     * Cursor style. Defaults to `'default'`.
     * - `default`: pointing hand arrow
     * - `raindrop`: blue raindrop
     */
    type?: CursorType;
    /**
     * Whether to force the custom cursor on all descendants. Defaults to `true`.
     * - `true`: overrides all descendants, including interactive elements such as a and button
     * - `false`: applies only to the container itself; interactive elements keep `pointer`, text inputs keep `text`, and disabled states keep `not-allowed`
     */
    forceAll?: boolean;
}

export const Cursor: React.FC<CursorProps> = ({ type = 'default', children, className, style, forceAll = true }) => {
    const cls = [
        'mk-island mk-island-cursor',
        forceAll ? 'mk-island-cursor--force' : 'mk-island-cursor--scoped',
        type === 'raindrop' && 'mk-island-cursor--raindrop',
        className,
    ]
        .filter(Boolean)
        .join(' ');
    return (
        <div className={cls} style={style}>
            {children}
        </div>
    );
};

Cursor.displayName = 'Cursor';
