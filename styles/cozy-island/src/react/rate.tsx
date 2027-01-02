'use client';

import { logicalKey } from './internal/logical-key.js';
import React, { useCallback, useId, useRef, useState } from 'react';
import { useMessages } from './internal/messages.js';
import type { Messages } from '../shared/messages.js';
import { StarIcon } from 'lucide-react';
import { classNames } from './internal/class-names.js';

export type RateSize = 'small' | 'middle' | 'large';

export interface RateProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
    /** Replaces built-in text of this component. */
    messages?: Partial<Messages>;
    /** Current rating (controlled). */
    value?: number;
    /** Default rating (uncontrolled). */
    defaultValue?: number;
    /** Total number of stars. */
    count?: number;
    /** Size. */
    size?: RateSize;
    /** Read-only: display only, not interactive. */
    readonly?: boolean;
    /** Clear the rating when clicking the same star again; enabled by default. */
    allowClear?: boolean;
    /** Called when the rating changes; passes 0 when cleared. */
    onChange?: (value: number) => void;
}

/** Start and end values of a rating; seq increments on each commit and is used to replay the star animation. */
interface RateBurst {
    from: number;
    to: number;
    seq: number;
}

const BURST_STEP_MS = 60;

/** Clamp any rating to an integer in [0, count]: round decimals to the nearest integer and clamp out-of-range values. */
const toStarCount = (value: number, count: number) => Math.min(count, Math.max(0, Math.round(value)));

export const Rate: React.FC<RateProps> = ({
    messages,
    value,
    defaultValue = 0,
    count = 5,
    size = 'middle',
    readonly = false,
    allowClear = true,
    onChange,
    className,
    style,
    onKeyDown,
    onMouseLeave,
    ...rest
}) => {
    const t = useMessages(messages);
    const [innerValue, setInnerValue] = useState(defaultValue);
    const [hoverValue, setHoverValue] = useState(0);
    const [burst, setBurst] = useState<RateBurst>({ from: 0, to: 0, seq: 0 });

    const isControlled = value !== undefined;
    const rateValue = isControlled ? value! : innerValue;
    // Hover preview: always show the actual rating when read-only
    const displayValue = !readonly && hoverValue > 0 ? hoverValue : rateValue;
    // The controlled value may be fractional or out of range (showing an average score, or an old value higher after count is reduced),
    // so clamp it to an integer for the lit count and selected state — this ensures a star is always reachable via Tab
    const filledCount = toStarCount(displayValue, count);
    const checkedValue = toStarCount(rateValue, count);

    const reactId = useId();
    const groupName = `mk-island-rate-${reactId.replace(/:/g, '')}`;
    const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

    const commit = useCallback(
        (next: number) => {
            if (readonly || next === rateValue) return;
            if (!isControlled) setInnerValue(next);
            // After clearing, the mouse still stays where it was, so reset the preview to immediately show the cleared state
            if (next === 0) setHoverValue(0);
            setBurst((prev) => ({ from: checkedValue, to: next, seq: prev.seq + 1 }));
            onChange?.(next);
        },
        [readonly, rateValue, checkedValue, isControlled, onChange]
    );

    const handleKeyDown = useCallback(
        (e: React.KeyboardEvent<HTMLDivElement>) => {
            onKeyDown?.(e);
            if (readonly) return;

            let next = 0;
            switch (logicalKey(e)) {
                case 'ArrowRight':
                case 'ArrowUp':
                    // Start from the clamped integer value: the controlled value may be fractional or exceed count
                    next = Math.min(count, checkedValue + 1);
                    break;
                case 'ArrowLeft':
                case 'ArrowDown':
                    next = Math.max(1, checkedValue - 1);
                    break;
                case 'Home':
                    next = 1;
                    break;
                case 'End':
                    next = count;
                    break;
                default:
                    return;
            }

            e.preventDefault();
            // Keyboard selection must also dismiss the hover preview, otherwise the mouse resting on an old star would mask the new rating
            setHoverValue(0);
            inputRefs.current[next - 1]?.focus();
            commit(next);
        },
        [onKeyDown, readonly, checkedValue, count, commit]
    );

    const handleMouseLeave = useCallback(
        (e: React.MouseEvent<HTMLDivElement>) => {
            setHoverValue(0);
            onMouseLeave?.(e);
        },
        [onMouseLeave]
    );

    return (
        <div
            role="radiogroup"
            aria-label={t.rating}
            aria-readonly={readonly || undefined}
            className={classNames('mk-island mk-island-rate', `mk-island-rate-${size}`, { 'mk-island-rate-readonly': readonly }, className)}
            style={style}
            onKeyDown={handleKeyDown}
            onMouseLeave={handleMouseLeave}
            {...rest}
        >
            {Array.from({ length: count }, (_, index) => {
                const starValue = index + 1;
                const isActive = index < filledCount;
                const isChecked = checkedValue === starValue;
                const isTabStop = checkedValue > 0 ? isChecked : index === 0;
                // Only play the animation when increasing the rating: stars newly lit between from and to (including the clicked one) pop in sequence
                const isBursting = burst.to > burst.from && index >= burst.from && index < burst.to;
                const isSplash = burst.to > burst.from && index === burst.to - 1;

                return (
                    <label
                        key={starValue}
                        className={classNames('mk-island-rate-item', { 'mk-island-rate-active': isActive })}
                        onMouseEnter={readonly ? undefined : () => setHoverValue(starValue)}
                    >
                        <input
                            ref={(el) => {
                                inputRefs.current[index] = el;
                            }}
                            className="mk-island-rate-input"
                            type="radio"
                            name={groupName}
                            checked={isChecked}
                            disabled={readonly}
                            tabIndex={!readonly && isTabStop ? 0 : -1}
                            aria-label={t.stars(starValue)}
                            onChange={() => commit(starValue)}
                            onClick={() => {
                                if (allowClear && checkedValue === starValue) commit(0);
                            }}
                        />
                        {isSplash && <span key={`splash-${burst.seq}`} className="mk-island-rate-splash" aria-hidden="true" />}
                        <span
                            key={isBursting ? `star-${burst.seq}` : 'star'}
                            className={classNames('mk-island-rate-star', { 'mk-island-rate-pop': isBursting })}
                            style={
                                isBursting
                                    ? ({
                                          '--mk-island-rate-pop-delay': `${(index - burst.from) * BURST_STEP_MS}ms`,
                                      } as React.CSSProperties)
                                    : undefined
                            }
                        >
                            <StarIcon className="mk-island-rate-icon" aria-hidden="true" />
                        </span>
                    </label>
                );
            })}
        </div>
    );
};

Rate.displayName = 'Rate';
