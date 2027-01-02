'use client';

import React, { useEffect, useRef, useState } from 'react';
import { classNames } from './internal/class-names.js';
import { Wave } from './internal/wave.js';

export type DividerType = 'dashed-brown' | 'thin' | 'hairline' | 'wave-yellow' | 'squiggle' | 'ocean-wave';

export interface DividerProps {
    /** Divider style (`type` and `icon` are mutually exclusive; `icon` takes priority). */
    type?: DividerType;
    /** Whether to play the wave animation. Applies only when `type="ocean-wave"`. Defaults to true. */
    animated?: boolean;
    /** Any node, such as an icon (for example, `<FishIcon size={24} />`). Renders a repeating icon-and-connector divider across the full row. */
    icon?: React.ReactNode;
    /** Icon size in px. Defaults to 24, matching Icon. */
    iconSize?: number;
    /** Gap between icons in px (the length of the connecting line). Defaults to 8. */
    iconGap?: number;
    /** Custom CSS class name. */
    className?: string;
    /** Custom inline styles. */
    style?: React.CSSProperties;
}

export const Divider: React.FC<DividerProps> = ({
    type = 'dashed-brown',
    animated = true,
    icon,
    iconSize = 24,
    iconGap = 8,
    className,
    style,
}) => {
    const ref = useRef<HTMLDivElement>(null);
    const [cycles, setCycles] = useState<number>(1);
    // One cycle = icon width + connector width; repeat to fill the container width.
    const cycleWidth = iconSize + iconGap;

    useEffect(() => {
        if (!icon) return undefined;
        const el = ref.current;
        if (!el) return undefined;
        const update = () => {
            setCycles(Math.max(1, Math.floor(el.clientWidth / cycleWidth)));
        };
        update();
        if (typeof ResizeObserver !== 'undefined') {
            const ro = new ResizeObserver(update);
            ro.observe(el);
            return () => ro.disconnect();
        }
        return undefined;
    }, [icon, cycleWidth]);

    if (icon) {
        return (
            <div ref={ref} className={classNames('mk-island-divider-icon-divider', className)} style={style} aria-hidden="true">
                {Array.from({ length: cycles }).map((_, c) => (
                    <div key={c} className="mk-island-divider-icon-cycle" {...(c > 0 ? { 'aria-hidden': true } : {})}>
                        {icon}
                        {c < cycles - 1 && (
                            <span className="mk-island-divider-icon-gap" style={{ width: iconGap }}>
                                <span className="mk-island-divider-icon-line" />
                            </span>
                        )}
                    </div>
                ))}
            </div>
        );
    }

    const cls = ['mk-island mk-island-divider', `mk-island-divider-${type}`, className].filter(Boolean).join(' ');
    return (
        <div className={cls} style={style}>
            {type === 'ocean-wave' && <Wave animated={animated} />}
        </div>
    );
};

Divider.displayName = 'Divider';
