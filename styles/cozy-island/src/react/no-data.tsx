'use client';

import React from 'react';
import { useMessages } from './internal/messages.js';
import type { Messages } from '../shared/messages.js';
import { InboxIcon, SearchIcon } from 'lucide-react';

/** Empty-state size for table cells, cards, and full content areas. */
export type NoDataSize = 'small' | 'medium' | 'large';
/** Default empty state, no search results, and simple empty state. */
export type NoDataVariant = 'default' | 'search' | 'simple';

/** Island-style empty state; reuses caller-provided action buttons with no built-in request or loading logic. */
export interface NoDataProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
    /** Replaces built-in text of this component. */
    messages?: Partial<Messages>;
    /** Visual variant. Defaults to `default`. */
    variant?: NoDataVariant;
    /** Size. Defaults to `medium`. */
    size?: NoDataSize;
    /** Heading text. Defaults to the built-in empty message (or the no-results message for `search`); pass `null` to hide. */
    title?: React.ReactNode;
    /** Supporting description. Hidden by default. */
    description?: React.ReactNode;
    /** Custom decorative icon; pass `null` or `false` to hide it. */
    icon?: React.ReactNode;
    /** Action area (typically a Button). Takes precedence over `children`. */
    extra?: React.ReactNode;
    /** Shorthand for the action area. */
    children?: React.ReactNode;
    /** Whether to show a cream background and sand-colored dashed border. Defaults to false. */
    bordered?: boolean;
}

const NoDataArtwork: React.FC<{ variant: NoDataVariant }> = ({ variant }) => {
    const Artwork = variant === 'search' ? SearchIcon : InboxIcon;
    return <Artwork color="var(--mk-island-icon-color)" className="mk-island-no-data-scene-icon" />;
};

NoDataArtwork.displayName = 'NoDataArtwork';

/** Island-style empty state separating decorative artwork from readable text while supporting custom icons and actions. */
export const NoData: React.FC<NoDataProps> = ({
    messages,
    variant = 'default',
    size = 'medium',
    title,
    description,
    icon,
    extra,
    children,
    bordered = false,
    className,
    ...rest
}) => {
    const t = useMessages(messages);
    // Only `undefined` uses the default content; `null` and `false` preserve the caller's intent to hide it.
    const heading = title === undefined ? (variant === 'search' ? t.noResults : t.noData) : title;
    const graphic = icon === undefined ? <NoDataArtwork variant={variant} /> : icon;
    const actions = extra === undefined ? children : extra;
    return (
        <div
            className={['mk-island mk-island-no-data', `mk-island-no-data-${size}`, `mk-island-no-data-${variant}`, bordered && 'mk-island-no-data-bordered', className]
                .filter(Boolean)
                .join(' ')}
            {...rest}
        >
            {graphic !== null && graphic !== false && (
                <div
                    className={['mk-island-no-data-artwork', icon !== undefined && 'mk-island-no-data-custom-artwork'].filter(Boolean).join(' ')}
                    aria-hidden="true"
                >
                    {icon === undefined ? graphic : <span className="mk-island-no-data-symbol">{graphic}</span>}
                </div>
            )}
            {heading !== null && heading !== false && <div className="mk-island-no-data-title">{heading}</div>}
            {description !== null && description !== undefined && description !== false && (
                <div className="mk-island-no-data-description">{description}</div>
            )}
            {actions !== null && actions !== undefined && actions !== false && (
                <div className="mk-island-no-data-actions">{actions}</div>
            )}
        </div>
    );
};

NoData.displayName = 'NoData';
