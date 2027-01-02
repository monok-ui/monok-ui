import React from 'react';

/**
 * Sizes supported by the Progress component
 *  - small:  14px height
 *  - middle: 24px height (default)
 *  - large:  32px height
 */
export type ProgressSize = 'small' | 'middle' | 'large';

/**
 * Background scene image for the progress bar fill
 *  - sweet-corner: sweet shop corner (default)
 *  - forest-grove: forest grove
 *  - starry-camp:  starry camping
 *  - coffee-break: coffee break
 */
export type ProgressVariant = 'sweet-corner' | 'forest-grove' | 'starry-camp' | 'coffee-break';

/**
 * Preset progress bar colors
 *  - mint:   default mint gradient
 *  - yellow: exact yellow #fdca49
 *  - green:  exact green #87bf43
 *  - brown:  exact brown #9a835a
 *  - pink:   exact pink #f8a6b2
 */
export type ProgressTone = 'mint' | 'yellow' | 'green' | 'brown' | 'pink';

export interface ProgressProps {
    /** Current percentage, 0-100 */
    percent: number;
    /** Size. */
    size?: ProgressSize;
    /** Whether to show percentage text (shown on the right of the progress bar). */
    showInfo?: boolean;
    /** Scene image for the fill background, taking priority over color / tone; falls back to color, tone, or the mint gradient when unset. */
    variant?: ProgressVariant;
    /** Preset color; defaults to mint. Explicit color / variant take priority over tone. */
    tone?: ProgressTone;
    /** Custom fill color, supporting CSS colors and variables; keeps the highlight and does not revert to mint on completion. */
    color?: string;
    /** Whether to overlay a double-layer wave, default false; can combine with tone / color / variant. */
    wave?: boolean;
    /** Whether to play the wave animation, default true; stops automatically at 0% / 100%. */
    animated?: boolean;
    /** Custom text formatter (default `${percent}%`). */
    infoFormat?: (percent: number) => React.ReactNode;
    /** Duration of the fill width animation in seconds, 0 = no animation; wave playback is controlled by animated. */
    duration?: number;
    /** Custom class name. */
    className?: string;
    /** Custom inline style. */
    style?: React.CSSProperties;
    /** Accessible label for the progressbar when there is no visible title (required by WCAG aria-progressbar-name). */
    'aria-label'?: string;
    /** Id of an external visible title to associate with. */
    'aria-labelledby'?: string;
}
