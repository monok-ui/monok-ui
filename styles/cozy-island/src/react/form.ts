import Form from './internal/form/form.js';

export { Form } from './internal/form/form.js';
export { useForm } from './internal/form/use-form.js';
export { FormItem } from './internal/form/form-item.js';
export type { FormProviderProps } from './internal/form/form.js';

export type {
    ColProps,
    FieldData,
    FormInstance,
    FormItemLayout,
    FormItemProps,
    FormLabelAlign,
    FormLayout,
    FormProps,
    FormSize,
    NamePath,
    RequiredMark,
    RuleObject,
    RuleRender,
    RuleType,
    Rules,
    ScrollOptions,
    StoreValue,
    ValidateError,
    ValidateInfo,
    ValidateStatus,
} from './internal/form/types.js';

// For `Form.Item` after `import Form from '@monok-ui/cozy-island/react/form'`.
export default Form;
