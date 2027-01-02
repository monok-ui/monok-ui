'use client';

import React from 'react';
import { classNames } from './class-names.js';

/** What opens and closes below its heading. Closed, it is out of reach for Tab and screen readers too. */
export const Fold: React.FC<React.HTMLAttributes<HTMLDivElement> & { open: boolean }> = ({ open, className, children, ...rest }) => (
    <div className={classNames('mk-island-fold', className)} data-open={open ? '' : undefined} {...rest}>
        <div>{children}</div>
    </div>
);
