'use client';

import { useMessages } from '../messages.js';
import React, { useMemo, useRef } from 'react';
import { classNames } from '../class-names.js';
import { FormContext, type FormContextValue } from './context.js';
import { useIsomorphicLayoutEffect } from '../layout-effect.js';
import { type FormCallbacks, getFormStore, sameFormValues, snapshotValue, useForm } from './use-form.js';
import { FormItem } from './form-item.js';
import type { FormInstance, FormProps, ValidateInfo } from './types.js';


/**
 * Form container component.
 *
 * - Listens to native `onSubmit`: prevents default submission, validates fields, and calls `onFinish` / `onFinishFailed`.
 * - Provides the form instance and layout config to `Form.Item` through `FormContext`.
 */
function FormInner<T extends Record<string, unknown>>(
    props: FormProps<T>,
    ref: React.Ref<HTMLFormElement>
): React.ReactElement {
    const {
        form: formProp,
        initialValues,
        layout = 'horizontal',
        labelAlign = layout === 'horizontal' ? 'right' : 'left',
        labelCol,
        wrapperCol,
        size = 'middle',
        disabled = false,
        colon = true,
        requiredMark = false,
        onFinish,
        onFinishFailed,
        onValuesChange,
        onReset,
        className,
        children,
        messages,
        ...rest
    } = props;
    const t = useMessages(messages);

    const [defaultForm] = useForm<T>();
    const formInstance = formProp ?? defaultForm;
    const store = getFormStore(formInstance);
    // Use a separate callbacks object per binding so earlier submissions cannot fire again even after switching back to the same instance.
    const callbacksRef = useRef<FormCallbacks<T>>({});
    useIsomorphicLayoutEffect(() => store?.setMessages(t), [store, t]);
    useIsomorphicLayoutEffect(() => {
        const unbind = store?.bindCallbacks(callbacksRef.current);
        return () => {
            callbacksRef.current = {};
            unbind?.();
        };
    }, [formInstance, store]);
    useIsomorphicLayoutEffect(() => {
        const callbacks = callbacksRef.current;
        callbacks.onFinish = onFinish;
        callbacks.onFinishFailed = onFinishFailed;
        callbacks.onValuesChange = onValuesChange;
    });

    // Parents often pass `initialValues` inline; a new reference with the same contents must not overwrite values being edited.
    const lastInitial = useRef<{ form: FormInstance<T>; values: unknown } | null>(null);
    useIsomorphicLayoutEffect(() => {
        if (lastInitial.current?.form === formInstance && sameFormValues(lastInitial.current.values, initialValues))
            return;
        lastInitial.current = { form: formInstance, values: snapshotValue(initialValues) };
        if (store) store.setInitialValues(initialValues ?? {});
        else if (initialValues) formInstance.setFieldsValue(initialValues);
    });

    const ctxValue = useMemo<FormContextValue>(
        () => ({
            form: formInstance as unknown as FormContextValue['form'],
            layout,
            labelAlign,
            labelCol,
            wrapperCol,
            size,
            disabled,
            colon,
            requiredMark,
        }),
        [formInstance, layout, labelAlign, labelCol, wrapperCol, size, disabled, colon, requiredMark]
    );

    const handleSubmit: React.FormEventHandler<HTMLFormElement> = (e) => {
        e.preventDefault();
        e.stopPropagation();
        const callbacks = callbacksRef.current;
        formInstance.validateFields().then(
            (values) => {
                if (callbacksRef.current === callbacks) callbacks.onFinish?.(values);
            },
            (err: Partial<ValidateInfo>) => {
                if (callbacksRef.current === callbacks && Array.isArray(err?.errorFields)) {
                    callbacks.onFinishFailed?.({
                        values: err.values ?? {},
                        errorFields: err.errorFields,
                        outOfDate: err.outOfDate ?? false,
                    });
                }
            }
        );
    };

    const handleReset: React.FormEventHandler<HTMLFormElement> = (e) => {
        // Triggered by native `<button type="reset">`; `e.preventDefault()` stops it from clearing registered initial values.
        e.preventDefault();
        formInstance.resetFields();
        onReset?.(e);
    };

    const cls = classNames(
        'mk-island',
        'mk-island-form',
        `mk-island-form-${layout}`,
        `mk-island-form-${size}`,
        {
            'mk-island-form-disabled': disabled,
        },
        className
    );

    return (
        <FormContext.Provider value={ctxValue}>
            <form ref={ref} className={cls} onSubmit={handleSubmit} onReset={handleReset} {...rest}>
                {children}
            </form>
        </FormContext.Provider>
    );
}

type FormComponent = ((
    props: FormProps<Record<string, unknown>> & { ref?: React.Ref<HTMLFormElement> }
) => React.ReactElement) & {
    Item: typeof FormItem;
    useForm: typeof useForm;
    Provider: typeof FormProvider;
    displayName?: string;
};

/** Main component that forwards ref to `<form>`. */
export const Form = React.forwardRef(FormInner) as unknown as FormComponent;
Form.displayName = 'Form';

// ============================================
// Static methods
// ============================================

/** Creates a form instance (same as `Form.useForm()`). */
Form.useForm = useForm;

// ============================================
// Form.Provider: provides a form instance outside a form tree so nested components can read values
// ============================================

export interface FormProviderProps {
    form: FormInstance;
    children: React.ReactNode;
}

function FormProviderInner({ form, children }: FormProviderProps): React.ReactElement {
    const ctxValue = useMemo<FormContextValue>(
        () => ({
            form,
            layout: 'vertical',
            labelAlign: 'left',
            size: 'middle',
            disabled: false,
            colon: true,
            requiredMark: false,
        }),
        [form]
    );
    return <FormContext.Provider value={ctxValue}>{children}</FormContext.Provider>;
}

const FormProvider = FormProviderInner as unknown as React.FC<FormProviderProps>;
FormProvider.displayName = 'FormProvider';

// Attach Form.Item and Form.Provider.
Form.Item = FormItem;
Form.Provider = FormProvider;

// Default export so callers can use Form.Item after `import Form from './form.js'`.
export default Form;
