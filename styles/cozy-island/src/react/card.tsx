'use client';

import React from 'react';

export type CardType = 'default' | 'dashed';

export type CardColor =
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

export type CardPattern =
    | 'none'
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

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
    /** Card type. */
    type?: CardType;
    /** Background color type. */
    color?: CardColor;
    /** Background pattern type. */
    pattern?: CardPattern;
    /**
     * Whether to enable the hover effect (pointer cursor + translateY -2px).
     * Defaults to `false` (read-only card): no hover effect and no cursor change.
     * Set to `true` for interactive cards such as clickable cards or list items.
     * @default false
     */
    hoverable?: boolean;
    /** Custom card content. */
    children?: React.ReactNode;
}

export const Card: React.FC<CardProps> = ({
    type = 'default',
    color = 'default',
    pattern = 'none',
    hoverable = false,
    children,
    className,
    style,
    ...rest
}) => {
    const cls = [
        'mk-island mk-island-card',
        type === 'dashed' && 'mk-island-card-dashed',
        color !== 'default' && `mk-island-card-${color}`,
        pattern !== 'none' && `mk-island-card-pattern-${pattern}`,
        hoverable && 'mk-island-card-hoverable',
        className,
    ]
        .filter(Boolean)
        .join(' ');

    return (
        <div className={cls} style={style} {...rest}>
            {children}
        </div>
    );
};

Card.displayName = 'Card';
