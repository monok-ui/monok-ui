'use client';

import React from 'react';
import { classNames } from './internal/class-names.js';

export type TitleSize = 'small' | 'middle' | 'large';

export type TitleColor =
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

export type TitleVariant = 'ribbon' | 'layer' | 'tab';

export interface TitleProps {
    /** Title content. */
    children: React.ReactNode;
    /** Size. */
    size?: TitleSize;
    /** Color scheme, sharing the same named palette as Card. */
    color?: TitleColor;
    /** Title style: ribbon streamer (default) / layer double-layer paper / tab folded-corner note. */
    variant?: TitleVariant;
    /** Custom class name. */
    className?: string;
    /** Custom inline style. */
    style?: React.CSSProperties;
}

const SIZE_MAP: Record<TitleSize, number> = {
    small: 14,
    middle: 20,
    large: 28,
};

const Ribbon: React.FC<{ children: React.ReactNode; fontSize: number; color?: TitleColor }> = ({
    children,
    fontSize,
    color,
}) => (
    <span
        className={classNames('mk-island-title-ribbon', color && color !== 'default' && `mk-island-title-color-${color}`)}
        style={{ fontSize: `${fontSize}px` }}
    >
        <span className={classNames('mk-island-title-ribbon-back', 'mk-island-title-ribbon-back-left')} aria-hidden />
        <span className={classNames('mk-island-title-ribbon-back', 'mk-island-title-ribbon-back-right')} aria-hidden />
        <span className={classNames('mk-island-title-ribbon-fold', 'mk-island-title-ribbon-fold-left')} aria-hidden />
        <span className={classNames('mk-island-title-ribbon-fold', 'mk-island-title-ribbon-fold-right')} aria-hidden />
        <span className="mk-island-title-ribbon-front" aria-hidden />
        <span className="mk-island-title-ribbon-text">{children}</span>
    </span>
);

const Layer: React.FC<{ children: React.ReactNode; fontSize: number; color?: TitleColor }> = ({
    children,
    fontSize,
    color,
}) => (
    <span
        className={classNames('mk-island-title-layer', color && color !== 'default' && `mk-island-title-color-${color}`)}
        style={{ fontSize: `${fontSize}px` }}
    >
        <span className="mk-island-title-layer-front">{children}</span>
    </span>
);

const Tab: React.FC<{ children: React.ReactNode; fontSize: number; color?: TitleColor }> = ({
    children,
    fontSize,
    color,
}) => (
    <span
        className={classNames('mk-island-title-tab', color && color !== 'default' && `mk-island-title-color-${color}`)}
        style={{ fontSize: `${fontSize}px` }}
    >
        <span className="mk-island-title-tab-text">{children}</span>
    </span>
);

const VARIANT_MAP: Record<
    TitleVariant,
    React.FC<{ children: React.ReactNode; fontSize: number; color?: TitleColor }>
> = {
    ribbon: Ribbon,
    layer: Layer,
    tab: Tab,
};

export const Title: React.FC<TitleProps> = ({
    children,
    size = 'middle',
    color = 'default',
    variant = 'ribbon',
    className,
    style,
}) => {
    const Body = VARIANT_MAP[variant];
    return (
        <span className={classNames('mk-island mk-island-title', className)} style={style}>
            <Body fontSize={SIZE_MAP[size]} color={color}>
                {children}
            </Body>
        </span>
    );
};

Title.displayName = 'Title';
