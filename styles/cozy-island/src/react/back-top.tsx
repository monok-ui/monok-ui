'use client';

import { isImeComposing } from '@monok-ui/dom/normalize';
import React, { useState, useEffect, useCallback } from 'react';
import { useMessages } from './internal/messages.js';
import type { Messages } from '../shared/messages.js';
import { RocketIcon } from 'lucide-react';
import { classNames } from './internal/class-names.js';

export interface BackTopProps {
    /** Replaces built-in text of this component. */
    messages?: Partial<Messages>;
    /** Scroll container. Defaults to window. */
    target?: () => HTMLElement | Window;
    /** Scroll offset (px) after which the button appears. Defaults to 400. */
    visibilityHeight?: number;
    /** Called when the back-to-top button is clicked. */
    onClick?: React.MouseEventHandler<HTMLDivElement>;
    /** Custom class name. */
    className?: string;
    /** Custom inline styles. */
    style?: React.CSSProperties;
    /** Scroll animation duration (ms). Defaults to 300. */
    duration?: number;
}

export const BackTop: React.FC<BackTopProps> = ({
    messages,
    target,
    visibilityHeight = 400,
    onClick,
    className,
    style,
    duration = 300,
}) => {
    const t = useMessages(messages);
    const [visible, setVisible] = useState(false);

    const getTarget = useCallback(() => {
        return target ? target() : window;
    }, [target]);

    const handleScroll = useCallback(() => {
        const el = getTarget();
        const scrollTop = el === window ? window.scrollY : (el as HTMLElement).scrollTop;
        setVisible(scrollTop > visibilityHeight);
    }, [getTarget, visibilityHeight]);

    useEffect(() => {
        const el = getTarget();
        el.addEventListener('scroll', handleScroll, { passive: true });
        handleScroll();
        return () => el.removeEventListener('scroll', handleScroll);
    }, [getTarget, handleScroll]);

    const scrollToTop = useCallback(
        (e: React.MouseEvent<HTMLDivElement>) => {
            const el = getTarget();
            const start = el === window ? window.scrollY : (el as HTMLElement).scrollTop;
            const startTime = performance.now();

            const animate = (now: number) => {
                const elapsed = now - startTime;
                const progress = Math.min(elapsed / duration, 1);
                const eased = progress < 0.5 ? 2 * progress * progress : 1 - (-2 * progress + 2) ** 2 / 2;
                const current = start * (1 - eased);

                if (el === window) {
                    window.scrollTo(0, current);
                } else {
                    (el as HTMLElement).scrollTop = current;
                }

                if (progress < 1) {
                    requestAnimationFrame(animate);
                }
            };

            requestAnimationFrame(animate);
            onClick?.(e);
        },
        [getTarget, duration, onClick]
    );

    return (
        <div
            className={classNames('mk-island mk-island-back-top-backtop', visible && 'mk-island-back-top-visible', className)}
            style={style}
            onClick={scrollToTop}
            role="button"
            tabIndex={0}
            aria-label={t.backToTop}
            onKeyDown={(e) => {
                if (!isImeComposing(e) && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault();
                    scrollToTop(e as unknown as React.MouseEvent<HTMLDivElement>);
                }
            }}
        >
            <RocketIcon color="var(--mk-island-icon-color)" size={64} className="mk-island-back-top-img" />
        </div>
    );
};

BackTop.displayName = 'BackTop';
