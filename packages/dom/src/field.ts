import type { CanonicalAttrs, DomPartProps } from './normalize.js';

export function joinIds(...ids: unknown[]): string | undefined {
  return ids.filter((id) => typeof id === 'string' && id !== '').join(' ') || undefined;
}

export interface FieldView {
  hasLabel?: boolean;
  hasDescription?: boolean;
  hasError?: boolean;
  invalid?: boolean;
  required?: boolean;
  ariaLabel?: string;
  ariaLabelledBy?: string;
  ariaDescribedBy?: string;
}

export interface FieldParts {
  /** Attributes for the element that takes focus. */
  control: CanonicalAttrs;
  label: DomPartProps;
  description: DomPartProps;
  error: DomPartProps;
}

/** Links a control to its label, help text and error text by id. */
export function connectField(id: string, view: FieldView): FieldParts {
  const text = (part: 'description' | 'error'): DomPartProps => ({
    attrs: { id: `${id}-${part}`, 'data-scope': 'field', 'data-part': part },
  });
  return {
    control: {
      id,
      'aria-label': view.ariaLabel,
      'aria-labelledby': view.ariaLabelledBy ?? (view.hasLabel ? `${id}-label` : undefined),
      'aria-describedby': joinIds(
        view.ariaDescribedBy,
        view.hasError && `${id}-error`,
        view.hasDescription && `${id}-description`
      ),
      'aria-invalid': view.invalid || view.hasError ? 'true' : undefined,
      'aria-required': view.required ? 'true' : undefined,
    },
    label: { attrs: { id: `${id}-label`, for: id, 'data-scope': 'field', 'data-part': 'label' } },
    description: text('description'),
    error: text('error'),
  };
}

/** Sets the value the way typing would, so frameworks and form libraries both see the change. */
export function setNativeInputValue(input: HTMLInputElement, value: string): void {
  const setter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(input), 'value')?.set;
  if (setter) setter.call(input, value);
  else input.value = value;
  input.dispatchEvent(new Event('input', { bubbles: true }));
}

/**
 * Calls back once the form around `element` has been reset. The browser restores its own fields
 * after the event, so the callback can write the component's state back into them.
 */
export function onFormReset(element: Element | null, callback: () => void): () => void {
  const form = element?.closest('form');
  if (!form) return () => {};
  const onReset = () => setTimeout(callback);
  form.addEventListener('reset', onReset);
  return () => form.removeEventListener('reset', onReset);
}
