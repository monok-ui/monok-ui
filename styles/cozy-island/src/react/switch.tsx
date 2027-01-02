'use client';

import { isImeComposing } from '@monok-ui/dom/normalize';
import React, { useState, useCallback } from 'react';

export type SwitchSize = 'small' | 'default';

export interface SwitchProps {
    /** Whether it is checked (controlled). */
    checked?: boolean;
    /** Default checked state. */
    defaultChecked?: boolean;
    /** Size. */
    size?: SwitchSize;
    /** Whether it is disabled. */
    disabled?: boolean;
    /** Loading state. */
    loading?: boolean;
    /** Text shown when checked. */
    checkedChildren?: React.ReactNode;
    /** Text shown when unchecked. */
    unCheckedChildren?: React.ReactNode;
    /** Called when the checked state changes. */
    onChange?: (checked: boolean) => void;
    /** Custom class name. */
    className?: string;
    /** Accessible label (used when there is no visible label). */
    'aria-label'?: string;
    /** Id of an external visible label to associate with. */
    'aria-labelledby'?: string;
}

export const Switch: React.FC<SwitchProps> = ({
    checked,
    defaultChecked = false,
    size = 'default',
    disabled = false,
    loading = false,
    checkedChildren,
    unCheckedChildren,
    onChange,
    className,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledBy,
}) => {
    const [innerChecked, setInnerChecked] = useState(defaultChecked);
    const isControlled = checked !== undefined;
    const isChecked = isControlled ? checked : innerChecked;

    const handleClick = useCallback(() => {
        if (disabled || loading) return;
        const next = !isChecked;
        if (!isControlled) setInnerChecked(next);
        onChange?.(next);
    }, [disabled, loading, isChecked, isControlled, onChange]);

    const handleKeyDown = useCallback(
        (e: React.KeyboardEvent<HTMLButtonElement>) => {
            if (!isImeComposing(e) && (e.key === ' ' || e.key === 'Enter')) {
                e.preventDefault();
                handleClick();
            }
        },
        [handleClick]
    );

    const cls = [
        'mk-island mk-island-switch',
        `mk-island-switch-${size}`,
        isChecked && 'mk-island-switch-checked',
        disabled && 'mk-island-switch-disabled',
        loading && 'mk-island-switch-loading',
        className,
    ]
        .filter(Boolean)
        .join(' ');

    return (
        <button
            type="button"
            role="switch"
            aria-checked={isChecked}
            aria-label={ariaLabel}
            aria-labelledby={ariaLabelledBy}
            aria-busy={loading || undefined}
            className={cls}
            onClick={handleClick}
            onKeyDown={handleKeyDown}
            disabled={disabled}
        >
            <span className="mk-island-switch-handle">{loading && <span className="mk-island-switch-spinner" />}</span>
            <span className="mk-island-switch-inner">{isChecked ? checkedChildren : unCheckedChildren}</span>
        </button>
    );
};

Switch.displayName = 'Switch';
