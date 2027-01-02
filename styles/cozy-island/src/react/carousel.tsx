'use client';

import { logicalKey } from './internal/logical-key.js';
import React, { Children, useCallback, useEffect, useMemo, useState } from 'react';
import { useMessages } from './internal/messages.js';
import type { Messages } from '../shared/messages.js';

export interface CarouselProps extends Omit<React.HTMLAttributes<HTMLElement>, 'onChange'> {
    /** Replaces built-in text of this component. */
    messages?: Partial<Messages>;
    /** Carousel slides; each direct child is one slide. */
    children: React.ReactNode;
    /** Current slide index (controlled). */
    activeIndex?: number;
    /** Initial slide index (uncontrolled). */
    defaultActiveIndex?: number;
    /** Called with the new slide index after switching. */
    onChange?: (index: number) => void;
    /** Whether to advance slides automatically. */
    autoplay?: boolean;
    /** Autoplay interval in milliseconds. */
    interval?: number;
    /** Whether navigation wraps around from the last slide to the first and vice versa. */
    loop?: boolean;
    /** Whether to show previous/next arrow buttons. */
    showArrows?: boolean;
    /** Whether to show dot indicators. */
    showDots?: boolean;
    /** Whether hovering pauses autoplay. Keyboard focus inside always pauses autoplay. */
    pauseOnHover?: boolean;
}

const clamp = (value: number, max: number) => Math.min(Math.max(value, 0), Math.max(max, 0));

export const Carousel: React.FC<CarouselProps> = ({
    messages,
    children,
    activeIndex,
    defaultActiveIndex = 0,
    onChange,
    autoplay = false,
    interval = 3_000,
    loop = true,
    showArrows = true,
    showDots = true,
    pauseOnHover = true,
    className,
    onKeyDown,
    onMouseEnter,
    onMouseLeave,
    onFocus,
    onBlur,
    'aria-label': ariaLabel,
    ...rest
}) => {
    const t = useMessages(messages);
    const slides = useMemo(() => Children.toArray(children), [children]);
    const lastIndex = slides.length - 1;
    const [internalIndex, setInternalIndex] = useState(() => clamp(defaultActiveIndex, lastIndex));
    const [hoverPaused, setHoverPaused] = useState(false);
    const [focusPaused, setFocusPaused] = useState(false);
    const [rotationPaused, setRotationPaused] = useState(false);
    const currentIndex = clamp(activeIndex ?? internalIndex, lastIndex);
    const effectivePaused = hoverPaused || focusPaused || rotationPaused;

    const goTo = useCallback(
        (nextIndex: number) => {
            if (slides.length === 0) return;
            let normalized = nextIndex;
            if (loop) normalized = (nextIndex + slides.length) % slides.length;
            else normalized = clamp(nextIndex, lastIndex);
            if (normalized === currentIndex) return;
            if (activeIndex === undefined) setInternalIndex(normalized);
            onChange?.(normalized);
        },
        [activeIndex, currentIndex, lastIndex, loop, onChange, slides.length]
    );

    useEffect(() => {
        if (!autoplay || effectivePaused || slides.length < 2) return;
        const timer = window.setInterval(() => goTo(currentIndex + 1), Math.max(interval, 1_000));
        return () => window.clearInterval(timer);
    }, [autoplay, currentIndex, effectivePaused, goTo, interval, slides.length]);

    const handleKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
        onKeyDown?.(event);
        if (event.defaultPrevented) return;
        const key = logicalKey(event);
        if (key === 'ArrowLeft') goTo(currentIndex - 1);
        else if (key === 'ArrowRight') goTo(currentIndex + 1);
        else if (key === 'Home') goTo(0);
        else if (key === 'End') goTo(lastIndex);
        else return;
        event.preventDefault();
    };

    const classNames = ['mk-island mk-island-carousel', className].filter(Boolean).join(' ');
    const hasControls = slides.length > 1;

    return (
        <section
            className={classNames}
            role="region"
            aria-roledescription="carousel"
            aria-label={ariaLabel ?? t.carousel}
            tabIndex={0}
            onKeyDown={handleKeyDown}
            onMouseEnter={(event) => {
                if (pauseOnHover) setHoverPaused(true);
                onMouseEnter?.(event);
            }}
            onMouseLeave={(event) => {
                setHoverPaused(false);
                onMouseLeave?.(event);
            }}
            onFocus={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) setFocusPaused(true);
                onFocus?.(event);
            }}
            onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) setFocusPaused(false);
                onBlur?.(event);
            }}
            {...rest}
        >
            {hasControls && autoplay && (
                <button
                    type="button"
                    className="mk-island-carousel-rotation-control"
                    aria-label={effectivePaused ? t.resumeSlides : t.pauseSlides}
                    onClick={() => {
                        if (effectivePaused) {
                            setHoverPaused(false);
                            setFocusPaused(false);
                            setRotationPaused(false);
                        } else {
                            setRotationPaused(true);
                        }
                    }}
                >
                    {effectivePaused ? t.play : t.pause}
                </button>
            )}
            <div className="mk-island-carousel-viewport">
                {slides.map((slide, index) => {
                    const active = index === currentIndex;
                    return (
                        <div
                            key={index}
                            className={['mk-island-carousel-slide', active && 'mk-island-carousel-active'].filter(Boolean).join(' ')}
                            role="group"
                            aria-roledescription="slide"
                            aria-label={t.slide(index + 1, slides.length)}
                            aria-hidden={!active}
                        >
                            {slide}
                        </div>
                    );
                })}
            </div>

            {hasControls && showArrows && (
                <>
                    <button
                        type="button"
                        className={['mk-island-carousel-arrow', 'mk-island-carousel-previous'].join(' ')}
                        aria-label={t.previousSlide}
                        disabled={!loop && currentIndex === 0}
                        onClick={() => goTo(currentIndex - 1)}
                    />
                    <button
                        type="button"
                        className={['mk-island-carousel-arrow', 'mk-island-carousel-next'].join(' ')}
                        aria-label={t.nextSlide}
                        disabled={!loop && currentIndex === lastIndex}
                        onClick={() => goTo(currentIndex + 1)}
                    />
                </>
            )}

            {hasControls && showDots && (
                <div className="mk-island-carousel-dots" role="group" aria-label={t.chooseSlide}>
                    {slides.map((_, index) => (
                        <button
                            key={index}
                            type="button"
                            className={['mk-island-carousel-dot', index === currentIndex && 'mk-island-carousel-dot-active']
                                .filter(Boolean)
                                .join(' ')}
                            aria-label={t.goToSlide(index + 1)}
                            aria-current={index === currentIndex ? 'true' : undefined}
                            onClick={() => goTo(index)}
                        />
                    ))}
                </div>
            )}
        </section>
    );
};

Carousel.displayName = 'Carousel';
