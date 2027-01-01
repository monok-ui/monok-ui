import { computed, defineComponent, h, mergeProps, nextTick, onBeforeUnmount, onMounted, ref, useId, watch, type PropType, type Ref, type Slots, type StyleValue } from 'vue';
import { createInputMachine, createNumberFieldMachine, createRadioGroupMachine, createSliderMachine } from '@monok-ui/core';
import { connectNumberInput, connectRadioGroup, connectSliderField, connectTextarea, fitTextarea, onFormReset, onWidthChange, type FieldView } from '@monok-ui/dom';
import { toPartProps, partClass, useTheme } from './theme.js';
import { useMessages } from './theme.js';
import { fieldLabel, fieldMessages, isShown, minusIcon, plusIcon, slotOr, type SlotContent } from './render.js';
import { useMachine } from '@monok-ui/adapters/vue';

const shared = {
  /** Id of the field. Generated when left out. */
  id: { type: String, default: undefined },
  /** Field name for form submission. */
  name: { type: String, default: undefined },
  /** Visible label. Without it, pass `aria-label`. */
  label: { type: String, default: undefined },
  /** Help text. */
  description: { type: String, default: undefined },
  /** Blocks the field. */
  disabled: { type: Boolean, default: false },
};

interface Texts {
  label: SlotContent;
  description: SlotContent;
  error: SlotContent;
}

function useField(
  props: Readonly<{ id?: string; label?: string; description?: string; error?: string }>,
  attrs: Record<string, unknown>,
  slots: Readonly<Slots>
) {
  const generatedId = useId();
  return {
    id: computed(() => props.id ?? generatedId),
    texts: (): Texts => ({
      label: slotOr(slots.label, props.label),
      description: slotOr(slots.description, props.description),
      error: slotOr(slots.error, props.error),
    }),
    view: (texts: Texts): FieldView => ({
      hasLabel: isShown(texts.label),
      hasDescription: isShown(texts.description),
      hasError: isShown(texts.error),
      ariaLabel: attrs['aria-label'] as string | undefined,
      ariaLabelledBy: attrs['aria-labelledby'] as string | undefined,
      ariaDescribedBy: attrs['aria-describedby'] as string | undefined,
    }),
    /** Attributes for the control. The names were already used by `view`. */
    rest: () => {
      const { class: _class, style: _style, 'aria-label': _a, 'aria-labelledby': _b, 'aria-describedby': _c, ...rest } = attrs;
      return rest;
    },
    rootStyle: () => ({ class: attrs.class, style: attrs.style as StyleValue }),
  };
}

function useReset(element: Ref<Element | null>, onReset: () => void): void {
  let stop = () => {};
  onMounted(() => {
    stop = onFormReset(element.value, onReset);
  });
  onBeforeUnmount(() => stop());
}

/**
 * @event update:modelValue - The text changed.
 * @slot label - Visible label, in place of the `label` prop.
 * @slot description - Help text below the field, in place of the `description` prop.
 * @slot error - Error text below the field, in place of the `error` prop. Also marks the field invalid.
 */
export const Textarea = defineComponent({
  name: 'Textarea',
  inheritAttrs: false,
  props: {
    ...shared,
    /** Text of the field. Use with `v-model`. */
    modelValue: { type: String, default: undefined },
    /** Initial text without `v-model`. */
    defaultValue: { type: String, default: undefined },
    /** Error text below the field. Also marks the field invalid. */
    error: { type: String, default: undefined },
    /** Marks the field invalid without an error message. */
    invalid: { type: Boolean, default: false },
    /** Text shown while the field is empty. */
    placeholder: { type: String, default: undefined },
    /** Keeps the text visible but fixed. */
    readOnly: { type: Boolean, default: false },
    /** Blocks form submission while the field is empty. */
    required: { type: Boolean, default: false },
    /** Lines to show at least. */
    rows: { type: Number, default: 3 },
    /** Grows with its content. */
    autoResize: { type: Boolean, default: true },
    /** Longest text allowed. Also shows how much of it is used. */
    maxLength: { type: Number, default: undefined },
  },
  emits: ['update:modelValue'],
  setup(props, { attrs, emit, expose, slots }) {
    const __mkTheme = useTheme();
    const field = useField(props, attrs, slots);
    const area = ref<HTMLTextAreaElement | null>(null);
    const { snapshot, send } = useMachine(createInputMachine, () => ({
      value: props.modelValue,
      defaultValue: props.defaultValue,
      disabled: props.disabled,
      readOnly: props.readOnly,
      required: props.required,
      invalid: props.invalid || Boolean(props.error),
      maxLength: props.maxLength,
      onValueChange: (value: string) => emit('update:modelValue', value),
    }));

    // Without `v-model` the browser owns the text, so a template ref can read and write it.
    const controlled = () => props.modelValue !== undefined;
    const writeControlled = () => {
      if (controlled() && area.value && area.value.value !== snapshot.value.value) {
        area.value.value = snapshot.value.value;
      }
    };
    let stopWatching = () => {};
    const fit = () => {
      if (props.autoResize) fitTextarea(area.value);
    };
    watch(() => [props.modelValue, snapshot.value.value], () => {
      writeControlled();
      fit();
    }, { flush: 'post' });
    onMounted(() => {
      if (area.value) area.value.value = snapshot.value.value;
      fit();
      stopWatching = onWidthChange(area.value, fit);
    });
    onBeforeUnmount(() => stopWatching());
    useReset(area, () => {
      if (!controlled()) send({ type: 'SYNC_EXTERNAL', value: area.value?.value ?? '' });
    });
    expose({ textarea: area, focus: () => area.value?.focus() });

    return () => {
      const texts = field.texts();
      const parts = connectTextarea(field.id.value, snapshot.value, send, {
        ...field.view(texts),
        name: props.name,
        placeholder: props.placeholder,
        rows: props.rows,
        maxLength: props.maxLength,
        autoResize: props.autoResize,
        invalid: props.invalid,
        required: props.required,
      });
      const { value: _value, onInput, ...own } = toPartProps(parts.textarea);
      return h('div', { ...toPartProps(parts.root, __mkTheme.value), ...field.rootStyle() }, [
        fieldLabel(parts, texts.label),
        // The text between the tags is the default the browser restores on reset.
        h('textarea', {
          ...mergeProps(own, field.rest(), {
            onInput: (event: Event) => {
              (onInput as (event: Event) => void)(event);
              void nextTick(writeControlled);
            },
          }),
          ref: area,
        }, props.defaultValue ?? props.modelValue ?? ''),
        ...fieldMessages(parts, texts.error, texts.description),
        props.maxLength !== undefined
          ? h('span', toPartProps(parts.count), `${snapshot.value.value.length} / ${props.maxLength}`)
          : null,
      ]);
    };
  },
});

export interface VueRadioOption {
  /** Identifies the option. */
  value: string;
  /** Text next to the radio button. */
  label: string;
  /** Second line under the label. */
  description?: string;
  /** Shows the option, but it cannot be selected. */
  disabled?: boolean;
}

/**
 * @event update:modelValue - Another option was selected.
 * @slot label - Visible name of the group, in place of the `label` prop.
 * @slot description - Help text below the options, in place of the `description` prop.
 * @slot error - Error text below the options, in place of the `error` prop. Also marks the group invalid.
 * @slot {{ item: VueRadioOption }} item - Text of an option, in place of its `label`.
 */
export const RadioGroup = defineComponent({
  name: 'RadioGroup',
  inheritAttrs: false,
  props: {
    ...shared,
    /** Options in order. */
    items: { type: Array as PropType<VueRadioOption[]>, required: true },
    /** Selected value. Use with `v-model`. */
    modelValue: { type: String, default: undefined },
    /** Initially selected value without `v-model`. */
    defaultValue: { type: String, default: undefined },
    /** Error text below the options. Also marks the group invalid. */
    error: { type: String, default: undefined },
    /** Column or row of options. */
    orientation: { type: String as PropType<'vertical' | 'horizontal'>, default: 'vertical' },
    /** Blocks form submission until an option is selected. Needs `name`. */
    required: { type: Boolean, default: false },
  },
  emits: ['update:modelValue'],
  setup(props, { attrs, emit, slots }) {
    const __mkTheme = useTheme();
    const field = useField(props, attrs, slots);
    const list = ref<HTMLElement | null>(null);
    const { snapshot, send, machine } = useMachine(createRadioGroupMachine, () => ({
      items: props.items,
      value: props.modelValue,
      defaultValue: props.defaultValue,
      disabled: props.disabled,
      autoSelect: false,
      onValueChange: (value: string) => emit('update:modelValue', value),
    }));
    /** The browser selects a pressed radio itself; show what the parent decided. */
    const writeChecked = () => {
      const { value } = machine.getSnapshot();
      for (const input of list.value?.querySelectorAll('input') ?? []) input.checked = input.value === value;
    };
    useReset(list, () => {
      if (props.modelValue === undefined) send({ type: 'SYNC_EXTERNAL', value: props.defaultValue ?? null });
      writeChecked();
    });

    return () => {
      const texts = field.texts();
      const parts = connectRadioGroup(field.id.value, snapshot.value, send, {
        ...field.view(texts),
        name: props.name,
        orientation: props.orientation,
        required: props.required,
      });
      return h('div', { ...toPartProps(parts.root, __mkTheme.value), ...field.rootStyle() }, [
        fieldLabel(parts, texts.label),
        h('div', { ...mergeProps(toPartProps(parts.list), field.rest()), ref: list }, props.items.map((item) => {
          const row = parts.getItem({ ...item, hasDescription: Boolean(item.description) });
          return h('label', { key: item.value, ...toPartProps(row.root) }, [
            h('input', mergeProps(toPartProps(row.input), { onChange: () => void nextTick(writeChecked) })),
            h('span', toPartProps(row.text), [
              h('span', [slots.item?.({ item }) ?? item.label]),
              item.description ? h('span', toPartProps(row.description), item.description) : null,
            ]),
          ]);
        })),
        ...fieldMessages(parts, texts.error, texts.description),
      ]);
    };
  },
});

/**
 * @event update:modelValue - The value changed. Fires while the user drags.
 * @slot label - Visible label, in place of the `label` prop.
 * @slot description - Help text below the slider, in place of the `description` prop.
 */
export const Slider = defineComponent({
  name: 'Slider',
  inheritAttrs: false,
  props: {
    ...shared,
    /** Value. Use with `v-model`. */
    modelValue: { type: Number, default: undefined },
    /** Initial value without `v-model`. Defaults to `min`. */
    defaultValue: { type: Number, default: undefined },
    /** Lowest value. */
    min: { type: Number, default: 0 },
    /** Highest value. */
    max: { type: Number, default: 100 },
    /** Size of one step. */
    step: { type: Number, default: 1 },
    /** Shows the value next to the label. */
    showValue: { type: Boolean, default: false },
    /** Text of the value, on screen and for screen readers. */
    formatValue: { type: Function as PropType<(value: number) => string>, default: undefined },
    /** Keeps the value visible but fixed. */
    readOnly: { type: Boolean, default: false },
  },
  emits: {
    'update:modelValue': (_value: number) => true,
    /** Once, when the user lets go. */
    commit: (_value: number) => true,
  },
  setup(props, { attrs, emit, slots }) {
    const __mkTheme = useTheme();
    const field = useField(props, attrs, slots);
    const input = ref<HTMLInputElement | null>(null);
    const { snapshot, send, machine } = useMachine(createSliderMachine, () => ({
      value: props.modelValue,
      defaultValue: props.defaultValue,
      min: props.min,
      max: props.max,
      step: props.step,
      disabled: props.disabled,
      readOnly: props.readOnly,
      onValueChange: (value: number) => emit('update:modelValue', value),
      onValueCommit: (value: number) => emit('commit', value),
    }));
    const writeValue = () => {
      if (input.value) input.value.value = String(machine.getSnapshot().value);
    };
    useReset(input, () => {
      if (props.modelValue === undefined) send({ type: 'SYNC_EXTERNAL', value: props.defaultValue ?? props.min });
      writeValue();
    });

    return () => {
      const texts = field.texts();
      const text = props.formatValue?.(snapshot.value.value);
      const parts = connectSliderField(field.id.value, snapshot.value, send, {
        ...field.view(texts),
        name: props.name,
        valueText: text,
      });
      return h('div', { ...toPartProps(parts.root, __mkTheme.value), ...field.rootStyle() }, [
        isShown(texts.label) || props.showValue
          ? h('div', toPartProps(parts.header), [
              fieldLabel(parts, texts.label),
              props.showValue ? h('span', toPartProps(parts.value), text ?? snapshot.value.value) : null,
            ])
          : null,
        h('input', {
          ...mergeProps(toPartProps(parts.input), field.rest(), {
            style: { '--mk-solid-slider-ratio': parts.ratio },
            onInput: () => void nextTick(writeValue),
          }),
          ref: input,
        }),
        ...fieldMessages(parts, undefined, texts.description),
      ]);
    };
  },
});

/**
 * @event update:modelValue - The number changed: after a step, on Enter, or when the field loses focus.
 * @slot label - Visible label, in place of the `label` prop.
 * @slot description - Help text below the field, in place of the `description` prop.
 * @slot error - Error text below the field, in place of the `error` prop. Also marks the field invalid.
 */
export const NumberInput = defineComponent({
  name: 'NumberInput',
  inheritAttrs: false,
  props: {
    ...shared,
    /** Number, or `null` when empty. Use with `v-model`. Changes after a step, on Enter, and on blur. */
    modelValue: { type: Number as PropType<number | null>, default: undefined },
    /** Initial number without `v-model`. */
    defaultValue: { type: Number, default: undefined },
    /** Lowest number allowed. */
    min: { type: Number, default: undefined },
    /** Highest number allowed. */
    max: { type: Number, default: undefined },
    /** Size of one step. Numbers are rounded to as many decimals as it has. */
    step: { type: Number, default: 1 },
    /** Character between the whole number and its decimals. */
    decimalSeparator: { type: String, default: undefined },
    /** Error text below the field. Also marks the field invalid. */
    error: { type: String, default: undefined },
    /** Marks the field invalid without an error message. */
    invalid: { type: Boolean, default: false },
    /** Text shown while the field is empty. */
    placeholder: { type: String, default: undefined },
    /** Keeps the number visible but fixed. */
    readOnly: { type: Boolean, default: false },
    /** Blocks form submission while the field is empty. */
    required: { type: Boolean, default: false },
  },
  emits: {
    'update:modelValue': (_value: number | null) => true,
  },
  setup(props, { attrs, emit, expose, slots }) {
    const __mkTheme = useTheme();
    const field = useField(props, attrs, slots);
    const input = ref<HTMLInputElement | null>(null);
    const messages = useMessages();
    const { snapshot, send } = useMachine(createNumberFieldMachine, () => ({
      value: props.modelValue,
      defaultValue: props.defaultValue,
      min: props.min,
      max: props.max,
      step: props.step,
      decimalSeparator: props.decimalSeparator,
      disabled: props.disabled,
      readOnly: props.readOnly,
      required: props.required,
      onValueChange: (value: number | null) => emit('update:modelValue', value),
    }));
    useReset(input, () => {
      if (props.modelValue === undefined) send({ type: 'SYNC_EXTERNAL', value: props.defaultValue ?? null });
      void nextTick(() => {
        if (input.value) input.value.value = snapshot.value.inputValue;
      });
    });
    expose({ input, focus: () => input.value?.focus() });

    return () => {
      const texts = field.texts();
      const parts = connectNumberInput(field.id.value, snapshot.value, send, {
        ...field.view(texts),
        name: props.name,
        placeholder: props.placeholder,
        required: props.required,
        invalid: props.invalid,
        incrementLabel: messages().increase,
        decrementLabel: messages().decrease,
      });
      return h('div', { ...toPartProps(parts.root, __mkTheme.value), ...field.rootStyle() }, [
        fieldLabel(parts, texts.label),
        h('div', toPartProps(parts.field), [
          h('button', toPartProps(parts.decrement), [minusIcon()]),
          h('input', { ...mergeProps(toPartProps(parts.input), field.rest()), ref: input }),
          h('button', toPartProps(parts.increment), [plusIcon()]),
        ]),
        parts.hiddenInput ? h('input', toPartProps(parts.hiddenInput)) : null,
        ...fieldMessages(parts, texts.error, texts.description),
      ]);
    };
  },
});
