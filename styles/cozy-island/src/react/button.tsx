'use client';

import React from 'react';
import { DonutIcon } from 'lucide-react';

export type ButtonType = 'primary' | 'default' | 'dashed' | 'text' | 'link';
export type ButtonSize = 'small' | 'middle' | 'large';
export type ButtonHTMLType = 'submit' | 'reset' | 'button';

export interface ButtonProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'type'> {
    /** Button visual type. */
    type?: ButtonType;
    /** Button size. */
    size?: ButtonSize;
    /** Whether to style the button as dangerous. */
    danger?: boolean;
    /** Whether to use a transparent ghost background. */
    ghost?: boolean;
    /** Whether the button spans the full width of its container. */
    block?: boolean;
    /** Whether the button is in a loading state. */
    loading?: boolean;
    /** Whether the button is disabled. */
    disabled?: boolean;
    /** Icon element displayed before the label. */
    icon?: React.ReactNode;
    /** Native button type attribute. */
    htmlType?: ButtonHTMLType;
    /** Label of the button. */
    children?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
    type = 'default',
    size = 'middle',
    danger = false,
    ghost = false,
    block = false,
    loading = false,
    disabled = false,
    icon,
    htmlType = 'button',
    children,
    className,
    ...rest
}) => {
    const classNames = [
        'mk-island mk-island-button',
        `mk-island-button-${type}`,
        `mk-island-button-${size}`,
        danger && 'mk-island-button-danger',
        ghost && 'mk-island-button-ghost',
        block && 'mk-island-button-block',
        loading && 'mk-island-button-loading',
        className,
    ]
        .filter(Boolean)
        .join(' ');

    return (
        <button
            type={htmlType}
            className={classNames}
            disabled={disabled || loading}
            aria-busy={loading || undefined}
            {...rest}
        >
            {loading ? (
                <span className="mk-island-button-icon" aria-hidden>
                    <DonutIcon color="var(--mk-island-icon-color)" size={28} className="mk-island-button-loading-icon" />
                </span>
            ) : (
                icon && <span className="mk-island-button-icon">{icon}</span>
            )}
            {children && <span>{children}</span>}
        </button>
    );
};

Button.displayName = 'Button';
