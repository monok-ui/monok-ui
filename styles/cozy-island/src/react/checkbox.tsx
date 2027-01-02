'use client';

import React, { useState, useCallback, useId } from 'react';
import { CheckIcon } from 'lucide-react';
import { classNames } from './internal/class-names.js';

export type CheckboxSize = 'small' | 'middle' | 'large';

export interface CheckboxOption {
    /** Option label. */
    label: React.ReactNode;
    /** Option value. */
    value: string | number;
    /** Whether this option is disabled. */
    disabled?: boolean;
}

export interface CheckboxProps {
    /** Selected values (controlled). */
    value?: Array<string | number>;
    /** Initially selected values. */
    defaultValue?: Array<string | number>;
    /** Option list. */
    options: CheckboxOption[];
    /** Checkbox size. */
    size?: CheckboxSize;
    /** Whether all options are disabled. */
    disabled?: boolean;
    /** Layout direction. */
    direction?: 'horizontal' | 'vertical';
    /** Called with the new selected values. */
    onChange?: (values: Array<string | number>) => void;
    /** Custom class name. */
    className?: string;
    /** Custom inline styles. */
    style?: React.CSSProperties;
    /** Names the group for screen readers. */
    'aria-label'?: string;
    /** Id of the element that names the group. */
    'aria-labelledby'?: string;
}

export const Checkbox: React.FC<CheckboxProps> = ({
    value,
    defaultValue = [],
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
    const [innerValue, setInnerValue] = useState<Array<string | number>>(defaultValue);
    const isControlled = value !== undefined;
    const checkedValues = isControlled ? value! : innerValue;
    const reactId = useId();
    const idBase = `mk-island-cbx-${reactId.replace(/:/g, '')}`;

    const handleChange = useCallback(
        (optValue: string | number, optDisabled?: boolean) => {
            if (disabled || optDisabled) return;
            const next = checkedValues.includes(optValue)
                ? checkedValues.filter((v) => v !== optValue)
                : [...checkedValues, optValue];
            if (!isControlled) setInnerValue(next);
            onChange?.(next);
        },
        [disabled, checkedValues, isControlled, onChange]
    );

    return (
        <div
            role="group"
            aria-label={ariaLabel}
            aria-labelledby={ariaLabelledBy}
            className={classNames(
                'mk-island mk-island-checkbox-group',
                `mk-island-checkbox-${direction}`,
                { 'mk-island-checkbox-group-disabled': disabled },
                className
            )}
            style={style}
        >
            {options.map((opt, idx) => {
                const isChecked = checkedValues.includes(opt.value);
                const isDisabled = disabled || opt.disabled;
                const inputId = `${idBase}-${idx}`;
                return (
                    <label
                        key={String(opt.value)}
                        className={classNames('mk-island-checkbox-item', `mk-island-checkbox-${size}`, {
                            'mk-island-checkbox-checked': isChecked,
                            'mk-island-checkbox-disabled': isDisabled,
                        })}
                    >
                        <span className="mk-island-checkbox-cbx">
                            <input
                                id={inputId}
                                type="checkbox"
                                checked={isChecked}
                                disabled={isDisabled}
                                onChange={() => handleChange(opt.value, opt.disabled)}
                            />
                            <span className="mk-island-checkbox-splash" aria-hidden="true" />
                            <CheckIcon className="mk-island-checkbox-check" aria-hidden />
                        </span>
                        <span className="mk-island-checkbox-label">{opt.label}</span>
                    </label>
                );
            })}
        </div>
    );
};

Checkbox.displayName = 'Checkbox';
