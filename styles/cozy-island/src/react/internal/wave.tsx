'use client';

import React, { useEffect, useRef, useState } from 'react';

/** Decorative wave layer shared by Divider, Progress, and Upload; color inherits currentColor. */
interface WaveProps {
    /** Whether to animate the waves; when off, the static wave shape remains. */
    animated: boolean;
}

/** Double-layer seamless wave, playing only when in the viewport and the page is visible, excluded from accessibility content. */
export const Wave: React.FC<WaveProps> = ({ animated }) => {
    const ref = useRef<HTMLSpanElement>(null);
    const [playing, setPlaying] = useState(false);

    useEffect(() => {
        const element = ref.current;
        if (!element || !animated) return;
        let visible = typeof IntersectionObserver === 'undefined';
        /** Combine viewport and page visibility to keep background or offscreen decorations from running continuously. */
        const update = () => {
            // When the page becomes visible again, the latest viewport observation must still be respected.
            setPlaying(visible && !document.hidden);
        };
        const observer =
            typeof IntersectionObserver === 'undefined'
                ? undefined
                : new IntersectionObserver(([entry]) => {
                      visible = entry?.isIntersecting ?? false;
                      update();
                  });
        observer?.observe(element);
        document.addEventListener('visibilitychange', update);
        update();
        return () => {
            observer?.disconnect();
            document.removeEventListener('visibilitychange', update);
        };
    }, [animated]);

    return (
        <span
            ref={ref}
            aria-hidden="true"
            className="mk-island-wave"
            style={{ '--mk-island-wave-play-state': animated && playing ? 'running' : 'paused' } as React.CSSProperties}
        />
    );
};

Wave.displayName = 'Wave';
