import type { Messages } from '../../shared/messages.js';
import React from 'react';

/** Loading overlay mode: `'snow'` for full-screen snowfall, `'circle'` for a circular reveal. */
export type LoadingType = 'snow' | 'circle';

export interface LoadingProps extends React.HTMLAttributes<HTMLDivElement> {
    /** Replaces built-in text of this component. */
    messages?: Partial<Messages>;
    /** Loading overlay mode. Defaults to `'snow'` (full-screen snowfall); `'circle'` shows a circular reveal overlay. */
    type?: LoadingType;
    /** Whether to show the sailboat in `'circle'` mode. Defaults to true; when false, only the mask background is shown. */
    showBoat?: boolean;
    /** Whether the loading overlay is active; fades out when set to false. */
    active?: boolean;
    /** Centered message text in the loading overlay. */
    tip?: React.ReactNode;
    /** Delay in milliseconds before showing, to avoid flashing on fast loads. `0` shows immediately. */
    delay?: number;
    /** Fade-out duration in seconds; in `'circle'` mode, controls the circular reveal duration. */
    fadeDuration?: number;
    /** Overlay stacking level. Defaults to 100, over dialogs and notifications. */
    zIndex?: number;
}
