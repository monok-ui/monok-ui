'use client';

import { useMessages } from './internal/messages.js';
import type { Messages } from '../shared/messages.js';
import { isImeComposing } from '@monok-ui/dom/normalize';
import React, { useCallback } from 'react';
import { XIcon } from 'lucide-react';
import { classNames } from './internal/class-names.js';

export type TagSize = 'small' | 'medium' | 'large';

export type TagVariant = 'solid' | 'outlined' | 'dashed' | 'soft';

export type TagColor =
    | 'default'
    | 'app-pink'
    | 'purple'
    | 'app-blue'
    | 'app-yellow'
    | 'app-orange'
    | 'app-teal'
    | 'app-green'
    | 'app-red'
    | 'lime-green'
    | 'yellow-green'
    | 'brown'
    | 'warm-peach-pink';

export interface TagProps {
    /** Replaces built-in text of this component. */
    messages?: Partial<Messages>;
    /** Tag content. */
    children?: React.ReactNode;
    /** Size. */
    size?: TagSize;
    /** Style variant: solid fill, outlined border, dashed border. */
    variant?: TagVariant;
    /** Color. */
    color?: TagColor;
    /** Whether it is closable. */
    closable?: boolean;
    /** Called when closed. */
    onClose?: (e: React.MouseEvent<HTMLElement>) => void;
    /** Click callback; providing it makes the tag clickable. */
    onClick?: (e: React.MouseEvent<HTMLElement>) => void;
    /** Disabled state. */
    disabled?: boolean;
    /** Custom class name. */
    className?: string;
    /** Custom inline style. */
    style?: React.CSSProperties;
}

const SIZE_CLASS: Record<TagSize, string> = {
    small: 'mk-island-tag-size-small',
    medium: 'mk-island-tag-size-medium',
    large: 'mk-island-tag-size-large',
};

const VARIANT_CLASS: Record<TagVariant, string> = {
    solid: 'mk-island-tag-variant-solid',
    outlined: 'mk-island-tag-variant-outlined',
    dashed: 'mk-island-tag-variant-dashed',
    soft: 'mk-island-tag-variant-soft',
};

const COLOR_CLASS = (color: TagColor, variant: TagVariant): string => {
    if (color === 'default') return '';
    if (variant === 'solid') return `mk-island-tag-color-${color}-solid`;
    return `mk-island-tag-color-${color}-${variant}`;
};

export const Tag: React.FC<TagProps> = ({
    messages,
    children,
    size = 'medium',
    variant = 'soft',
    color = 'default',
    closable = false,
    onClose,
    onClick,
    disabled = false,
    className,
    style,
}) => {
    const t = useMessages(messages);
    const handleClose = useCallback(
        (e: React.MouseEvent<HTMLElement>) => {
            e.stopPropagation();
            if (disabled) return;
            onClose?.(e);
        },
        [disabled, onClose]
    );

    const handleClick = useCallback(
        (e: React.MouseEvent<HTMLElement>) => {
            if (disabled) return;
            onClick?.(e);
        },
        [disabled, onClick]
    );

    const isInteractive = !!onClick && !disabled;

    const cls = classNames(
        'mk-island mk-island-tag',
        SIZE_CLASS[size],
        VARIANT_CLASS[variant],
        COLOR_CLASS(color, variant),
        disabled && 'mk-island-tag-is-disabled',
        isInteractive && 'mk-island-tag-is-clickable',
        className
    );

    const TagBody = (
        <>
            <span className="mk-island-tag-text">{children}</span>
            {closable && (
                <button
                    type="button"
                    className="mk-island-tag-close"
                    aria-label={t.close}
                    onClick={handleClose}
                    disabled={disabled}
                >
                    <XIcon size={16} strokeWidth={2.5} aria-hidden />
                </button>
            )}
        </>
    );

    if (isInteractive) {
        return (
            <span
                className={cls}
                style={style}
                onClick={handleClick}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                    if (!isImeComposing(e) && (e.key === 'Enter' || e.key === ' ')) {
                        e.preventDefault();
                        handleClick(e as unknown as React.MouseEvent<HTMLElement>);
                    }
                }}
            >
                {TagBody}
            </span>
        );
    }

    return (
        <span className={cls} style={style}>
            {TagBody}
        </span>
    );
};

Tag.displayName = 'Tag';
