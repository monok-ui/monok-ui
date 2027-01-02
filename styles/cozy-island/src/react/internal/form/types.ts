import type { Messages } from '../../../shared/messages.js';
import type React from 'react';

// ============================================
// Field name path
// ============================================

/** Field name path: supports dot-separated nested names (`"user.name"`) or arrays. */
export type NamePath = string | number | (string | number)[];

/** Field value of any type. */
export type StoreValue = unknown;

/** Converts a name path to a string key for Map storage. */
export function stringifyNamePath(name: NamePath): string {
    if (typeof name === 'string') return name;
    if (typeof name === 'number') return String(name);
    return name.map((n) => String(n)).join('.');
}

// ============================================
// Validation rules
// ============================================

export type RuleType =
    'string' | 'number' | 'boolean' | 'integer' | 'float' | 'array' | 'object' | 'email' | 'url' | 'date';

export interface RuleObject {
    /** Whether the field is required. */
    required?: boolean;
    /** Message shown when validation fails. */
    message?: string;
    /** Minimum length for strings/arrays or minimum value for numbers. */
    min?: number;
    /** Maximum length for strings/arrays or maximum value for numbers. */
    max?: number;
    /** Exact length for strings/arrays. */
    len?: number;
    /** Regular expression to match. */
    pattern?: RegExp;
    /** Whether whitespace-only strings fail validation (used with `required`). */
    whitespace?: boolean;
    /** Expected value type. */
    type?: RuleType;
    /** Custom validator; may return a Promise for async validation. */
    validator?: (rule: RuleObject, value: unknown) => Promise<void | string> | void | string;
}

export type RuleRender = RuleObject | ((form: FormInstance) => RuleObject);
export type Rules = RuleRender[];

// ============================================
// Validation errors
// ============================================

export interface ValidateError {
    name: NamePath;
    errors: string[];
}

export interface ValidateInfo {
    values: Record<string, unknown>;
    errorFields: ValidateError[];
    /** True if values or rules changed, fields were added/removed, the form reset, or a newer validation superseded this run; `values` keeps this run's snapshot and `errorFields` is empty. */
    outOfDate: boolean;
}

// ============================================
// Field metadata
// ============================================

export interface FieldData {
    name: NamePath;
    value?: unknown;
    errors?: string[];
    touched?: boolean;
    validating?: boolean;
}

// ============================================
// Form instance (imperative API)
// ============================================

export interface FormInstance<T = Record<string, unknown>> {
    /** Gets a single field value. */
    getFieldValue: (name: NamePath) => unknown;
    /** Gets all field values, or only the listed fields. */
    getFieldsValue: (nameList?: NamePath[] | true) => T;
    /** Sets a single field value without triggering validation. */
    setFieldValue: (name: NamePath, value: unknown) => void;
    /** Sets multiple field values at once. */
    setFieldsValue: (values: Partial<T>) => void;
    /** Resets fields back to `initialValues` and clears their errors. */
    resetFields: (nameList?: NamePath[]) => void;
    /** Validates the specified fields (or all fields by default); rejects with error details on failure. */
    validateFields: (nameList?: NamePath[]) => Promise<T>;
    /** Submits the form (validates first, then calls `onFinish` or `onFinishFailed`). */
    submit: () => void;
    /** Batch-updates field metadata (errors, values, touched, validating). */
    setFields: (fields: FieldData[]) => void;
    /** Whether the user has interacted with the field. */
    isFieldTouched: (name: NamePath) => boolean;
    /** Whether the field is currently being validated. */
    isFieldValidating: (name: NamePath) => boolean;
    /** Gets the validation errors for a field. */
    getFieldError: (name: NamePath) => string[] | undefined;
    /** Scrolls the field into view. */
    scrollToField: (name: NamePath, options?: ScrollOptions) => void;
}

export interface ScrollOptions {
    behavior?: 'auto' | 'smooth';
    block?: 'start' | 'center' | 'end' | 'nearest';
    inline?: 'start' | 'center' | 'end' | 'nearest';
}

// ============================================
// Form layout
// ============================================

export type FormLayout = 'horizontal' | 'vertical' | 'inline';
export type FormLabelAlign = 'left' | 'right';
export type FormSize = 'small' | 'middle' | 'large';
export type RequiredMark = boolean | 'optional';

export interface ColProps {
    span?: number;
    offset?: number;
}

export interface FormProps<T = Record<string, unknown>> extends Omit<
    React.FormHTMLAttributes<HTMLFormElement>,
    'onSubmit' | 'children'
> {
    /** Replaces built-in text of the validation. */
    messages?: Partial<Messages>;
    /** Controlled form instance returned by `Form.useForm()`. */
    form?: FormInstance<T>;
    /** Initial field values. */
    initialValues?: Partial<T>;
    /** Layout direction. */
    layout?: FormLayout;
    /** Label text alignment. */
    labelAlign?: FormLabelAlign;
    /** Grid layout for labels. */
    labelCol?: ColProps;
    /** Grid layout for input controls. */
    wrapperCol?: ColProps;
    /** Form-wide control size. */
    size?: FormSize;
    /** Whether all fields are disabled. */
    disabled?: boolean;
    /** Whether to show a colon after labels. */
    colon?: boolean;
    /** Required mark display strategy. */
    requiredMark?: RequiredMark;
    /** Called when validation succeeds. */
    onFinish?: (values: T) => void;
    /** Called when validation fails. */
    onFinishFailed?: (info: ValidateInfo) => void;
    /** Called when any field value changes. */
    onValuesChange?: (changedValues: Partial<T>, allValues: T) => void;
    /** Called when the form is reset. */
    onReset?: (e: React.FormEvent<HTMLFormElement>) => void;
    /** Content of the form. */
    children?: React.ReactNode;
}

// ============================================
// Form.Item
// ============================================

export type FormItemLayout = 'horizontal' | 'vertical';
export type ValidateStatus = 'success' | 'warning' | 'error' | 'validating' | '';

export interface FormItemProps {
    /** Field name. A `FormItem` without it is display-only. */
    name?: NamePath;
    /** Label text. */
    label?: React.ReactNode;
    /** Validation rules. */
    rules?: Rules;
    /** Shows the required mark only; validation still depends on `rules.required`. */
    required?: boolean;
    /** Name of the value prop passed to the child. Defaults to `'value'`. */
    valuePropName?: string;
    /** Name of the change event prop passed to the child. Defaults to `'onChange'`. */
    trigger?: string;
    /** Extracts the field value from the event object. */
    getValueFromEvent?: (event: unknown) => unknown;
    /** Normalizes the value before storing it. */
    normalize?: (value: unknown, prevValue: unknown, prevAllValues: Record<string, unknown>) => unknown;
    /** Hides the field (does not render or take layout space). */
    hidden?: boolean;
    /** Whether to display a validation status icon. */
    hasFeedback?: boolean;
    /** Manual validation status overriding rule inference. */
    validateStatus?: ValidateStatus;
    /** Help text (shows errors when present, otherwise shows `help`). */
    help?: React.ReactNode;
    /** Omits the outer label and wrapper, rendering only `children`. */
    noStyle?: boolean;
    /** Overrides the parent `labelCol`. */
    labelCol?: ColProps;
    /** Overrides the parent `wrapperCol`. */
    wrapperCol?: ColProps;
    /** Overrides the parent `colon`. */
    colon?: boolean;
    /** Overrides the parent `requiredMark`. */
    requiredMark?: RequiredMark;
    /** Overrides the parent `layout`. */
    layout?: FormItemLayout;
    /** Initial value for the field (applied once on mount). */
    initialValue?: StoreValue;
    /** Extra CSS class name. */
    className?: string;
    /** Child node: usually a controlled input, or plain text when `name` is omitted. */
    children?: React.ReactNode;
}
