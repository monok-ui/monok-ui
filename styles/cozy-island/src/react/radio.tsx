'use client';

import { logicalKey } from './internal/logical-key.js';
import React, { useState, useCallback, useRef, useMemo, useId } from 'react';
import { CheckIcon } from 'lucide-react';
import { classNames } from './internal/class-names.js';

export type RadioSize = 'small' | 'middle' | 'large';

export interface RadioOption {
    /** Option label. */
    label: React.ReactNode;
    /** Option value. */
    value: string | number;
    /** Whether this option is disabled. */
    disabled?: boolean;
}

export interface RadioProps {
    /** Selected value (controlled). */
    value?: string | number;
    /** Default selected value. */
    defaultValue?: string | number;
    /** List of options. */
    options: RadioOption[];
    /** Size. */
    size?: RadioSize;
    /** Disables all options. */
    disabled?: boolean;
    /** Layout direction. */
    direction?: 'horizontal' | 'vertical';
    /** Called when the value changes. */
    onChange?: (value: string | number) => void;
    /** Custom class name. */
    className?: string;
    /** Custom inline style. */
    style?: React.CSSProperties;
    /** Names the group for screen readers. */
    'aria-label'?: string;
    /** Id of the element that names the group. */
    'aria-labelledby'?: string;
}

export const Radio: React.FC<RadioProps> = ({
    value,
    defaultValue,
    options,
    size = 'middle',
    disabled = false,
    direction = 'horizontal',
    onChange,
    className,
    style,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledBy,
}) => {
    const [innerValue, setInnerValue] = useState<string | number | undefined>(defaultValue);
    const isControlled = value !== undefined;
    const checkedValue = isControlled ? value : innerValue;

    const reactId = useId();
    const idBase = `mk-island-radio-${reactId.replace(/:/g, '')}`;
    const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

    // Get the indices of all available (non-disabled) options
    const enabledIndices = useMemo(() => {
        return options
            .map((opt, idx) => ({ opt, idx }))
            .filter(({ opt }) => !disabled && !opt.disabled)
            .map(({ idx }) => idx);
    }, [options, disabled]);

    const tabStopIndex = enabledIndices.find((index) => options[index]!.value === checkedValue) ?? enabledIndices[0];

    const handleChange = useCallback(
        (optValue: string | number, optDisabled?: boolean) => {
            if (disabled || optDisabled) return;
            if (!isControlled) setInnerValue(optValue);
            onChange?.(optValue);
        },
        [disabled, isControlled, onChange]
    );

    const handleKeyDown = useCallback(
        (e: React.KeyboardEvent<HTMLDivElement>) => {
            if (enabledIndices.length === 0) return;

            const currentEnabledPos = enabledIndices.findIndex((index) => inputRefs.current[index] === e.target);
            if (currentEnabledPos < 0) return;
            let nextPos = -1;

            switch (logicalKey(e)) {
                case 'ArrowRight':
                case 'ArrowDown':
                    e.preventDefault();
                    nextPos = (currentEnabledPos + 1) % enabledIndices.length;
                    break;
                case 'ArrowLeft':
                case 'ArrowUp':
                    e.preventDefault();
                    nextPos = (currentEnabledPos - 1 + enabledIndices.length) % enabledIndices.length;
                    break;
                case 'Home':
                    e.preventDefault();
                    nextPos = 0;
                    break;
                case 'End':
                    e.preventDefault();
                    nextPos = enabledIndices.length - 1;
                    break;
                default:
                    return;
            }

            if (nextPos >= 0) {
                const nextIdx = enabledIndices[nextPos]!;
                handleChange(options[nextIdx]!.value, options[nextIdx]!.disabled);
                inputRefs.current[nextIdx]?.focus();
            }
        },
        [enabledIndices, options, handleChange]
    );

    return (
        <div
            className={classNames(
                'mk-island mk-island-radio-group',
                `mk-island-radio-${direction}`,
                { 'mk-island-radio-group-disabled': disabled },
                className
            )}
            style={style}
            role="radiogroup"
            aria-label={ariaLabel}
            aria-labelledby={ariaLabelledBy}
            onKeyDown={handleKeyDown}
        >
            {options.map((opt, idx) => {
                const isChecked = checkedValue === opt.value;
                const isDisabled = disabled || opt.disabled;
                const isFocusable = idx === tabStopIndex;
                const inputId = `${idBase}-${idx}`;

                return (
                    <label
                        key={String(opt.value)}
                        className={classNames('mk-island-radio-item', `mk-island-radio-${size}`, {
                            'mk-island-radio-checked': isChecked,
                            'mk-island-radio-disabled': isDisabled,
                        })}
                    >
                        <span className="mk-island-radio-cbx">
                            <input
                                id={inputId}
                                ref={(el) => {
                                    inputRefs.current[idx] = el;
                                }}
                                type="radio"
                                name={idBase}
                                checked={isChecked}
                                disabled={isDisabled}
                                tabIndex={isFocusable ? 0 : -1}
                                onChange={() => handleChange(opt.value, opt.disabled)}
                            />
                            <span className="mk-island-radio-splash" aria-hidden="true" />
                            <CheckIcon className="mk-island-radio-check" aria-hidden />
                        </span>
                        <span className="mk-island-radio-label">{opt.label}</span>
                    </label>
                );
            })}
        </div>
    );
};

Radio.displayName = 'Radio';
