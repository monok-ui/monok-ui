import { computed, defineComponent, h, mergeProps, onMounted, onBeforeUnmount, ref, useId, watch, type StyleValue } from 'vue';
import { createInputMachine } from '@monok-ui/core';
import { createInputControl, onFormReset } from '@monok-ui/dom';
import { toPartProps, partClass, useTheme } from './theme.js';
import { useMessages } from './theme.js';
import { fieldMessages, isShown, slotOr } from './render.js';
import { useMachine } from '@monok-ui/adapters/vue';

/**
 * @event update:modelValue - The text changed, by typing or with the clear button.
 * @event clear - The field was emptied with the clear button or Escape.
 * @slot label - Visible label, in place of the `label` prop.
 * @slot description - Help text below the field, in place of the `description` prop.
 * @slot error - Error text below the field, in place of the `error` prop. Also marks the field invalid.
 * @slot start - Content before the text, such as an icon.
 * @slot end - Content after the text, such as a unit.
 */
export const Input = defineComponent({
  name: 'Input',
  inheritAttrs: false,
  props: {
    /** Id of the field. Generated when left out. */
    id: { type: String, default: undefined },
    /** Text of the field. Use with `v-model`. */
    modelValue: { type: String, default: undefined },
    /** Initial text without `v-model`. */
    defaultValue: { type: String, default: undefined },
    /** Visible label, linked to the field. */
    label: { type: String, default: undefined },
    /** Help text below the field. */
    description: { type: String, default: undefined },
    /** Error text below the field. Also marks the field invalid. */
    error: { type: String, default: undefined },
    /** Marks the field invalid without an error message. */
    invalid: { type: Boolean, default: false },
    /** Text shown while the field is empty. */
    placeholder: { type: String, default: undefined },
    /** Field name for form submission. */
    name: { type: String, default: undefined },
    /** Type of the native field, such as `email` or `password`. */
    type: { type: String, default: 'text' },
    /** Blocks the field. */
    disabled: { type: Boolean, default: false },
    /** Keeps the text visible but fixed. */
    readOnly: { type: Boolean, default: false },
    /** Blocks form submission while the field is empty. */
    required: { type: Boolean, default: false },
    /** Shows a clear button once the field has text. Escape clears it too. */
    clearable: { type: Boolean, default: false },
    /** Longest text allowed, in characters. */
    maxLength: { type: Number, default: undefined },
    /** Text of the clear button. */
    clearLabel: { type: String, default: undefined },
  },
  emits: ['update:modelValue', 'clear'],
  setup(props, { attrs, emit, expose, slots }) {
    const __mkTheme = useTheme();
    const generatedId = useId();
    const id = computed(() => props.id ?? generatedId);
    const input = ref<HTMLInputElement | null>(null);
    const messages = useMessages();
    const { snapshot, send } = useMachine(createInputMachine, () => ({
      value: props.modelValue,
      defaultValue: props.defaultValue,
      disabled: props.disabled,
      readOnly: props.readOnly,
      required: props.required,
      invalid: props.invalid || isShown(slotOr(slots.error, props.error)),
      clearable: props.clearable,
      maxLength: props.maxLength,
      onValueChange: (value: string) => emit('update:modelValue', value),
    }));
    const control = computed(() =>
      createInputControl({
        id: id.value,
        send,
        getInput: () => input.value,
        onClear: () => emit('clear'),
      })
    );

    // Without `v-model` the browser owns the text, so a template ref can read and write it.
    const controlled = () => props.modelValue !== undefined;
    const writeControlled = () => {
      if (controlled() && input.value && input.value.value !== snapshot.value.value) {
        input.value.value = snapshot.value.value;
      }
    };
    watch(() => [props.modelValue, snapshot.value.value], writeControlled, { flush: 'post' });

    let stop = () => {};
    onMounted(() => {
      stop = onFormReset(input.value, () => {
        if (!controlled()) send({ type: 'SYNC_EXTERNAL', value: input.value?.value ?? '' });
      });
    });
    onBeforeUnmount(() => stop());
    expose({ input, focus: () => input.value?.focus() });

    return () => {
      const label = slotOr(slots.label, props.label);
      const description = slotOr(slots.description, props.description);
      const error = slotOr(slots.error, props.error);
      const { class: className, style, ...rest } = attrs;
      const parts = control.value.connect(snapshot.value, {
        name: props.name,
        type: props.type,
        placeholder: props.placeholder,
        hasDescription: isShown(description),
        hasError: isShown(error),
        ariaLabel: attrs['aria-label'] as string | undefined,
        ariaLabelledBy: attrs['aria-labelledby'] as string | undefined,
        ariaDescribedBy: attrs['aria-describedby'] as string | undefined,
      });
      const own = toPartProps(parts.input);
      const { value: _value, onInput, ...field } = own;
      return h('div', { ...mergeProps(toPartProps(parts.root, __mkTheme.value), { class: className }), style: style as StyleValue }, [
        isShown(label) ? h('label', toPartProps(parts.label), [label]) : null,
        h('div', toPartProps(parts.field), [
          slots.start ? h('span', { 'data-scope': 'input', 'data-part': 'slot', class: 'mk-glass-input-slot' }, slots.start()) : null,
          h('input', {
            ...mergeProps(field, rest, {
              maxlength: props.maxLength,
              onInput: (event: Event) => {
                (onInput as (event: Event) => void)(event);
                // The parent may keep or change the text; show what it decided.
                void Promise.resolve().then(writeControlled);
              },
            }),
            'aria-describedby': field['aria-describedby'],
            // `value` as an attribute is the default the browser restores on reset.
            '^value': controlled() ? props.modelValue : props.defaultValue,
            ref: input,
          }),
          snapshot.value.showClear
            ? h('button', toPartProps(parts.clearTrigger), props.clearLabel ?? messages().clear)
            : null,
          slots.end ? h('span', { 'data-scope': 'input', 'data-part': 'slot', class: 'mk-glass-input-slot' }, slots.end()) : null,
        ]),
        ...fieldMessages(parts, error, description),
      ]);
    };
  },
});
