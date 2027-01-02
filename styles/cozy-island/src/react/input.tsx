'use client';

import React, { useState, useCallback, useRef } from 'react';
import { useMessages } from './internal/messages.js';
import type { Messages } from '../shared/messages.js';
import { XIcon } from 'lucide-react';

export type InputSize = 'small' | 'middle' | 'large';

export interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size' | 'prefix'> {
    /** Replaces built-in text of this component. */
    messages?: Partial<Messages>;
    /** Input size. */
    size?: InputSize;
    /** Prefix node, such as an icon. */
    prefix?: React.ReactNode;
    /** Suffix node, such as an icon. */
    suffix?: React.ReactNode;
    /** Whether to show a clear button. */
    allowClear?: boolean;
    /** Validation status. */
    status?: 'error' | 'warning';
    /** Whether to display a shadow. */
    shadow?: boolean;
    /** Called when the value changes. */
    onChange?: React.ChangeEventHandler<HTMLInputElement>;
    /** Called when the clear button is clicked. */
    onClear?: () => void;
    /** Accessible label for the clear button. Defaults to the built-in clear label. */
    clearAriaLabel?: string;
}

export const Input: React.FC<InputProps> = ({
    messages,
    size = 'middle',
    prefix,
    suffix,
    allowClear = false,
    status,
    shadow = false,
    disabled = false,
    className,
    value,
    defaultValue,
    onChange,
    onClear,
    clearAriaLabel,
    ...rest
}) => {
    const t = useMessages(messages);
    const [innerValue, setInnerValue] = useState(defaultValue ?? '');
    const isControlled = value !== undefined;
    const currentValue = isControlled ? value : innerValue;
    const inputRef = useRef<HTMLInputElement>(null);

    const handleChange: React.ChangeEventHandler<HTMLInputElement> = useCallback(
        (e) => {
            if (!isControlled) setInnerValue(e.target.value);
            onChange?.(e);
        },
        [isControlled, onChange]
    );

    const handleClear = useCallback(() => {
        if (!isControlled) setInnerValue('');
        onClear?.();
        // Dispatch a real input event so React produces a genuine SyntheticEvent,
        // avoiding missing preventDefault/stopPropagation and incomplete target properties from a fake event.
        const input = inputRef.current;
        if (input) {
            const nativeInputValueSetter = Object.getOwnPropertyDescriptor(
                window.HTMLInputElement.prototype,
                'value'
            )?.set;
            nativeInputValueSetter?.call(input, '');
            const event = new Event('input', { bubbles: true });
            input.dispatchEvent(event);
        }
    }, [isControlled, onClear]);

    const wrapperCls = [
        'mk-island-input-wrapper',
        `mk-island-input-wrapper-${size}`,
        status && `mk-island-input-wrapper-${status}`,
        disabled && 'mk-island-input-wrapper-disabled',
        !shadow && 'mk-island-input-wrapper-no-shadow',
        className,
    ]
        .filter(Boolean)
        .join(' ');

    return (
        <span className={wrapperCls}>
            {prefix && <span className="mk-island-input-prefix">{prefix}</span>}
            <input
                ref={inputRef}
                className="mk-island mk-island-input"
                disabled={disabled}
                value={currentValue}
                onChange={handleChange}
                aria-invalid={status === 'error' ? 'true' : undefined}
                {...rest}
            />
            {allowClear && currentValue && !disabled && (
                <button type="button" className="mk-island-input-clear" onClick={handleClear} aria-label={clearAriaLabel ?? t.clear}>
                    <XIcon size={16} strokeWidth={2.5} aria-hidden />
                </button>
            )}
            {suffix && <span className="mk-island-input-suffix">{suffix}</span>}
        </span>
    );
};

Input.displayName = 'Input';
