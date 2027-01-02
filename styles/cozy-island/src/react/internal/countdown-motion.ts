/** Threshold, timing, and amplitude for shake reminders. Times are in ms, distances in px, and angles in degrees. */
export interface CountdownShakeOptions {
    /** Remaining seconds at which shaking starts. Defaults to 5; non-positive values disable shaking. */
    seconds?: number;
    /** Remaining seconds for the urgent stage. Defaults to 3; 0 disables it. */
    urgentSeconds?: number;
    /** Normal stage cycle duration. Defaults to 1000ms (minimum 16ms). */
    duration?: number;
    /** Urgent stage cycle duration. Defaults to 650ms (minimum 16ms). */
    urgentDuration?: number;
    /** Normal stage horizontal displacement. Defaults to 1.5px. */
    distance?: number;
    /** Urgent stage horizontal displacement. Defaults to 2.5px. */
    urgentDistance?: number;
    /** Normal stage rotation angle. Defaults to 0.6 degrees. */
    rotation?: number;
    /** Urgent stage rotation angle. Defaults to 0.9 degrees. */
    urgentRotation?: number;
    /** CSS easing function. Defaults to the library motion token. */
    easing?: string;
}

/** Default to the library easing token; callers may override per use case. */
const DEFAULT_EASING = 'var(--mk-island-motion-ease, cubic-bezier(0.4, 0, 0.2, 1))';

/** Normalize numeric options: ignore non-finite values and clamp out-of-range values into drawable bounds. */
function numberOption(value: number | undefined, fallback: number, min = 0, max = 60_000): number {
    // Sanitize NaN/Infinity before external values reach CSS or timers so invalid motion is not generated.
    return typeof value === 'number' && Number.isFinite(value) ? Math.max(min, Math.min(max, value)) : fallback;
}

/** Merge shake options while keeping compatibility with boolean and numeric-seconds shorthand. */
export function resolveShake(value: boolean | number | CountdownShakeOptions) {
    const options: CountdownShakeOptions = value && typeof value === 'object' ? value : {};
    // Keep prior behavior for non-finite numeric shorthand: disable shaking instead of falling back to the default threshold.
    const seconds =
        typeof value === 'number'
            ? Number.isFinite(value)
                ? Math.max(0, value)
                : 0
            : value
              ? numberOption(options.seconds, 5)
              : 0;
    return {
        seconds,
        urgentSeconds: numberOption(options.urgentSeconds, 3),
        duration: numberOption(options.duration, 1000, 16),
        urgentDuration: numberOption(options.urgentDuration, 650, 16),
        distance: numberOption(options.distance, 1.5),
        urgentDistance: numberOption(options.urgentDistance, 2.5),
        rotation: numberOption(options.rotation, 0.6, 0, 360),
        urgentRotation: numberOption(options.urgentRotation, 0.9, 0, 360),
        easing: options.easing?.trim() || DEFAULT_EASING,
    };
}
