'use client';

import React, { useEffect, useState, useRef, useMemo } from 'react';

export interface TypewriterProps {
    /** Content to display character by character; supports ReactNode and preserves the original element structure, line breaks, and styles. */
    children?: React.ReactNode;
    /** Interval per character (ms), default 90. */
    speed?: number;
    /**
     * Externally triggers replay. Changing the value restarts the animation.
     * A common usage is to pass the number of times a modal has opened or an incrementing key.
     */
    trigger?: unknown;
    /** Whether to start playing from the beginning automatically, default true; set to false to show everything immediately. */
    autoPlay?: boolean;
    /** Callback when playback finishes. */
    onDone?: () => void;
}

/**
 * Recursively compute the total plain-text length in a ReactNode (used to drive typewriter progress).
 */
const countText = (node: React.ReactNode): number => {
    if (node === null || node === undefined || typeof node === 'boolean') return 0;
    if (typeof node === 'string' || typeof node === 'number') return String(node).length;
    if (Array.isArray(node)) return node.reduce<number>((s, n) => s + countText(n), 0);
    if (React.isValidElement(node)) {
        return countText((node.props as { children?: React.ReactNode }).children);
    }
    return 0;
};

interface RenderState {
    remaining: number;
    stopped: boolean;
}

/**
 * Trim a ReactNode by the number of remaining characters allowed to display, preserving the original element structure / line breaks / styles.
 */
const renderTruncated = (node: React.ReactNode, state: RenderState, keyPrefix = 'tw'): React.ReactNode => {
    if (state.stopped) return null;
    if (node === null || node === undefined || typeof node === 'boolean') return null;

    if (typeof node === 'string' || typeof node === 'number') {
        const text = String(node);
        if (state.remaining >= text.length) {
            state.remaining -= text.length;
            return text;
        }
        const shown = text.slice(0, state.remaining);
        state.remaining = 0;
        state.stopped = true;
        return shown;
    }

    if (Array.isArray(node)) {
        return node.map((child, i) => (
            <React.Fragment key={`${keyPrefix}-${i}`}>
                {renderTruncated(child, state, `${keyPrefix}-${i}`)}
            </React.Fragment>
        ));
    }

    if (React.isValidElement(node)) {
        const props = node.props as { children?: React.ReactNode };
        const childContent = renderTruncated(props.children, state, keyPrefix);
        return React.cloneElement(node, undefined, childContent);
    }

    return null;
};

/**
 * Typewriter component.
 * - Shows one character at a time, preserving the element structure, line breaks, and styles of the original children
 * - Introduces no outer wrapper element, with zero impact on layout / font size / color / font
 */
export const Typewriter: React.FC<TypewriterProps> = ({ children, speed = 90, trigger, autoPlay = true, onDone }) => {
    const total = useMemo(() => countText(children), [children]);
    const [count, setCount] = useState(autoPlay ? 0 : total);
    const timerRef = useRef<number | null>(null);

    useEffect(() => {
        if (timerRef.current) window.clearInterval(timerRef.current);
        if (!autoPlay) {
            setCount(total);
            return;
        }
        setCount(0);
        if (total === 0) return;
        timerRef.current = window.setInterval(() => {
            setCount((c) => {
                if (c >= total) {
                    if (timerRef.current) window.clearInterval(timerRef.current);
                    return c;
                }
                return c + 1;
            });
        }, speed);
        return () => {
            if (timerRef.current) window.clearInterval(timerRef.current);
        };
    }, [total, speed, trigger, autoPlay]);

    useEffect(() => {
        if (total > 0 && count >= total) onDone?.();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [count, total]);

    const state: RenderState = { remaining: count, stopped: false };
    return <>{renderTruncated(children, state)}</>;
};

Typewriter.displayName = 'Typewriter';
