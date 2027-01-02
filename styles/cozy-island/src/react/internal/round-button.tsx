'use client';

import React from 'react';
import { classNames } from './class-names.js';

export interface RoundButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    icon: React.ReactNode;
    /** Its name, for screen readers. */
    label: string;
}

/** A small round button with an icon, for what stands next to text. */
export const RoundButton = React.forwardRef<HTMLButtonElement, RoundButtonProps>(({ icon, label, className, ...rest }, ref) => (
    <button ref={ref} type="button" aria-label={label} className={classNames('mk-island-round-button', className)} {...rest}>
        {icon}
    </button>
));

RoundButton.displayName = 'RoundButton';
