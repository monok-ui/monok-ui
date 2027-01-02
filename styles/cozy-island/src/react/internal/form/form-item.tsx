'use client';

import React, { useContext, useState, useCallback, useEffect, useMemo, useRef } from 'react';
import { XIcon } from 'lucide-react';
import { classNames } from '../class-names.js';
import { FormContext } from './context.js';
import { stringifyNamePath } from './types.js';
import type { FormItemProps, StoreValue } from './types.js';
import { getFormStore } from './use-form.js';
import { useIsomorphicLayoutEffect } from '../layout-effect.js';

/**
 * Extracts the target value from a native event object. Covers typical controls:
 *  - input / textarea: `event.target.value`
 *  - checkbox: `event.target.checked` (when `target.type` is `'checkbox'` or `'radio'`)
 *  - custom components: returns `event` directly
 */
function defaultGetValueFromEvent(event: unknown): StoreValue {
    if (event === null || event === undefined) return event;
    if (typeof event !== 'object') return event;
    const target = (event as { target?: { value?: unknown; checked?: unknown; type?: string } }).target;
    if (target && typeof target === 'object') {
        // Use `checked` for checkbox and radio inputs.
        if (target.type === 'checkbox' || target.type === 'radio') {
            if ('checked' in target) return target.checked;
        }
        // Regular input/textarea: prefer `value` (DOM nodes often have a `checked` property even when unset, so do not test with `in`).
        if ('value' in target && target.value !== undefined) return target.value;
    }
    // Custom components may pass an object with a `value` property directly.
    if ('value' in (event as Record<string, unknown>)) {
        return (event as { value: unknown }).value;
    }
    return event;
}


export const FormItem: React.FC<FormItemProps> = (props) => {
    const {
        name,
        initialValue,
        label,
        rules = [],
        required = false,
        valuePropName = 'value',
        trigger = 'onChange',
        getValueFromEvent = defaultGetValueFromEvent,
        normalize,
        hidden = false,
        hasFeedback = false,
        validateStatus,
        help,
        noStyle = false,
        labelCol,
        wrapperCol,
        colon,
        requiredMark,
        layout: itemLayout,
        className,
        children,
    } = props;

    const ctx = useContext(FormContext);
    if (!ctx) {
        throw new Error('Form.Item must be used inside <Form> or <Form.Provider>');
    }

    const {
        form,
        layout: ctxLayout,
        labelAlign,
        labelCol: ctxLabelCol,
        wrapperCol: ctxWrapperCol,
        size,
        disabled: ctxDisabled,
        colon: ctxColon,
        requiredMark: ctxRequiredMark,
    } = ctx;

    // String key of the field in the form store.
    const fieldKey = useMemo(() => (name !== undefined ? stringifyNamePath(name) : null), [name]);

    const store = getFormStore(form);
    const [, setTick] = useState(0);
    const notify = useCallback(() => setTick((t) => t + 1), []);
    const value = fieldKey ? form.getFieldValue(fieldKey) : undefined;
    const empty = value === undefined;
    const [control, setControl] = useState({ form, fieldKey, empty, key: 0 });
    const rebound = control.form !== form || control.fieldKey !== fieldKey;
    if (rebound || control.empty !== empty) {
        // When falling back to uncontrolled mode, do not reuse the cached first input; when receiving a value for the first time, preserve focus.
        setControl({ form, fieldKey, empty, key: rebound || empty ? control.key + 1 : control.key });
    }

    // The parent form syncs initial values in the layout phase. Suspense cleans up layout effects when hidden, yet fields must stay registered for validation.
    const registration = useRef<{ store: typeof store; key: string; unregister: () => void } | null>(null);
    useIsomorphicLayoutEffect(() => {
        const current = registration.current;
        if (current && current.store === store && current.key === fieldKey) return;
        current?.unregister();
        registration.current =
            store && fieldKey
                ? { store, key: fieldKey, unregister: store.registerField(fieldKey, { rules, initialValue, notify }) }
                : null;
    }, [store, fieldKey, notify]);

    useEffect(
        () => () => {
            registration.current?.unregister();
            registration.current = null;
        },
        []
    );

    useIsomorphicLayoutEffect(() => {
        if (fieldKey) store?.updateRules(fieldKey, rules);
    }, [rules, fieldKey, store]);

    if (hidden) return null;

    // Errors for the current field.
    const errors = fieldKey ? form.getFieldError(fieldKey) : undefined;
    const isValidating = fieldKey ? form.isFieldValidating(fieldKey) : false;
    const touched = fieldKey ? form.isFieldTouched(fieldKey) : false;

    // Derive validateStatus.
    const computedStatus = validateStatus ?? (isValidating ? 'validating' : errors?.[0] ? 'error' : '');
    // Error message to display (the first error of a touched field, otherwise `help`).
    const displayError = touched && errors?.[0] ? errors[0] : undefined;
    const showHelp = displayError ?? help;

    // Determine whether to show the required mark.
    const mergedRequiredMark = requiredMark ?? ctxRequiredMark;
    const isRequired = required || rules.some((r) => (typeof r === 'object' ? r.required : false));
    const showRequiredMark = isRequired && mergedRequiredMark !== false;

    // Clone the child element and inject value / onChange handlers.
    const childIsElement = React.isValidElement(children);
    const childProps: Record<string, unknown> = childIsElement ? { ...(children.props as object) } : {};
    if (fieldKey && childIsElement) {
        const { type } = children;
        if (valuePropName === 'checked') childProps.checked = value ?? false;
        else if (valuePropName === 'value' && (type === 'input' || type === 'select' || type === 'textarea')) {
            childProps.value = value ?? (type === 'select' && childProps.multiple ? [] : '');
        } else childProps[valuePropName] = value;
        const userTrigger = childProps[trigger];
        childProps[trigger] = (event: unknown) => {
            // Call the user's trigger first to preserve chained callbacks.
            if (typeof userTrigger === 'function') {
                (userTrigger as (e: unknown) => void)(event);
            }
            // Read value.
            const rawValue = getValueFromEvent(event);
            const prevValue = form.getFieldValue(fieldKey);
            const finalValue = normalize ? normalize(rawValue, prevValue, form.getFieldsValue(true)) : rawValue;
            form.setFieldValue(fieldKey, finalValue);
        };
        // Use the form field key as the input `id` to pair with `label.htmlFor={fieldKey}` above.
        // Do not override an explicit `id` passed by the user (matches the forwarding policy for disabled/size/status).
        if (childProps.id === undefined) {
            childProps.id = fieldKey;
        }
    }

    // Accessibility contract: link the child input to its error message via `aria-errormessage` in the error state
    // so screen readers announce it automatically (only forwarded when not explicitly overridden, matching id/disabled).
    const helpId = fieldKey ? `${fieldKey}_help` : undefined;
    if (helpId && childIsElement && childProps['aria-errormessage'] === undefined) {
        childProps['aria-errormessage'] = computedStatus === 'error' ? helpId : undefined;
    }

    // Forward disabled.
    if (ctxDisabled && childProps.disabled === undefined) {
        childProps.disabled = true;
    }
    // Forward size (if the child supports it).
    if (childProps.size === undefined) {
        childProps.size = size;
    }
    // Forward status.
    if (childProps.status === undefined && computedStatus === 'error') {
        childProps.status = 'error';
    }

    let renderChildren = children;
    if (fieldKey && childIsElement) {
        renderChildren = React.cloneElement(children, childProps);
        if (typeof children.type !== 'string' && valuePropName !== 'checked') {
            renderChildren = <React.Fragment key={control.key}>{renderChildren}</React.Fragment>;
        }
    }

    // Layout: inline mode collapses FormItem to vertical (one item per row).
    const itemLayoutTyped = (itemLayout ?? ctxLayout) as 'horizontal' | 'vertical' | 'inline';
    const layout: 'horizontal' | 'vertical' | 'inline' = itemLayoutTyped === 'inline' ? 'vertical' : itemLayoutTyped;
    const mergedLabelCol = labelCol ?? ctxLabelCol;
    const mergedWrapperCol = wrapperCol ?? ctxWrapperCol;
    const showColon = colon ?? ctxColon;

    // CSS Grid template: form-item uses a 24-column grid; label takes `labelCol.span` and wrapper follows after it.
    const buildGridStyle = (col: { span?: number; offset?: number } | undefined, startCol = 1): React.CSSProperties => {
        if (!col) return {};
        const span = col.span ?? 24;
        const offset = col.offset ?? 0;
        return {
            gridColumn: `${startCol + offset} / span ${span}`,
        };
    };

    // Wrapper start column = label end column + 1 (that is, `labelCol.span + labelCol.offset + 1`).
    const labelEndCol = (mergedLabelCol?.span ?? 0) + (mergedLabelCol?.offset ?? 0);
    const labelColStyle = buildGridStyle(mergedLabelCol, 1);
    const wrapperColStyle = buildGridStyle(mergedWrapperCol, labelEndCol + 1);

    const rootCls = classNames(
        'mk-island mk-island-form-item',
        `mk-island-form-item-${layout}`,
        `mk-island-form-item-${size}`,
        {
            [`mk-island-form-item-has-error`]: computedStatus === 'error',
            [`mk-island-form-item-has-warning`]: computedStatus === 'warning',
            [`mk-island-form-item-has-success`]: computedStatus === 'success',
            [`mk-island-form-item-is-validating`]: computedStatus === 'validating',
            [`mk-island-form-item-required`]: showRequiredMark,
        },
        className
    );

    const labelNode =
        label !== undefined ? (
            <label
                htmlFor={fieldKey ?? undefined}
                className={classNames(`mk-island-form-item-label`, {
                    [`mk-island-form-item-label-required`]: showRequiredMark,
                    [`mk-island-form-item-label-colon`]: showColon && label !== '',
                })}
                style={{ ...labelColStyle, textAlign: labelAlign === 'right' ? 'end' : 'start' }}
            >
                {label}
            </label>
        ) : null;

    const helpNode =
        showHelp !== undefined ? (
            <div
                id={helpId}
                className={classNames(`mk-island-form-item-explain`, {
                    [`mk-island-form-item-explain-error`]: computedStatus === 'error',
                })}
            >
                {hasFeedback && computedStatus === 'error' ? (
                    <span className={`mk-island-form-item-feedback-icon`}>
                        <XIcon color="var(--mk-island-icon-color)" size={12} />
                    </span>
                ) : null}
                {showHelp}
            </div>
        ) : null;

    if (noStyle) {
        return (
            <>
                {renderChildren}
                {helpNode}
            </>
        );
    }

    // `layout` here can only be `'horizontal' | 'vertical'` (`'inline'` was already folded into `'vertical'` above).
    return (
        <div className={rootCls} data-field-name={fieldKey ?? undefined}>
            {labelNode}
            <div className={`mk-island-form-item-control`} style={wrapperColStyle}>
                <div className={`mk-island-form-item-control-input`}>{renderChildren}</div>
                {helpNode}
            </div>
        </div>
    );
};
