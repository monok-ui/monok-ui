'use client';

import React from 'react';
import { classNames } from './internal/class-names.js';

export interface FooterProps {
    /** Copyright text. Defaults to `All Rights Reserved.`. */
    text?: string;
    /** Year to display. Defaults to the current year. */
    year?: number;
    /** Custom CSS class name. */
    className?: string;
    /** Custom inline styles. */
    style?: React.CSSProperties;
}

export const Footer: React.FC<FooterProps> = ({ text = 'All Rights Reserved.', year, className, style }) => {
    const displayYear = year ?? new Date().getFullYear();
    return (
        <footer className={classNames('mk-island mk-island-footer', className)} style={style}>
            © {displayYear} {text}
        </footer>
    );
};

Footer.displayName = 'Footer';
