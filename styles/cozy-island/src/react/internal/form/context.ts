import { createContext } from 'react';
import type { ColProps, FormInstance, FormLabelAlign, FormLayout, FormSize, RequiredMark } from './types.js';

export interface FormContextValue {
    /** Form instance providing field registration, validation, and imperative APIs. */
    form: FormInstance;
    /** Layout direction. */
    layout: FormLayout;
    /** Label text alignment. */
    labelAlign: FormLabelAlign;
    /** Grid layout for labels. */
    labelCol?: ColProps;
    /** Grid layout for controls. */
    wrapperCol?: ColProps;
    /** Form-wide control size. */
    size: FormSize;
    /** Whether all fields in the form are disabled. */
    disabled: boolean;
    /** Whether to show a colon after labels. */
    colon: boolean;
    /** Required mark display strategy. */
    requiredMark: RequiredMark;
}

export const FormContext = createContext<FormContextValue | null>(null);
