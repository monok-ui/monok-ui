import { defineComponent, h, useId, type PropType } from 'vue';
import {
  createAccordionMachine,
  createCheckboxMachine,
  createInputMachine,
  type AccordionItemSpec,
  type CheckedState,
} from '@monok-ui/core';
import {
  connectAccordion,
  connectCheckbox,
  connectInput,
  toVueProps,
} from '@monok-ui/dom';
import type { SolidBadgeTone } from '@monok-ui/design-sculpted-solid/rn';
import { useMachine } from './use-machine.js';

export const MkBox = defineComponent({
  name: 'MkBox',
  props: {
    as: { type: String, default: 'div' },
  },
  setup(props, { slots }) {
    return () => h(props.as, { 'data-scope': 'box', 'data-part': 'root' }, slots.default?.());
  },
});

export const MkStack = defineComponent({
  name: 'MkStack',
  props: {
    direction: { type: String as PropType<'column' | 'row'>, default: 'column' },
    gap: { type: [String, Number], default: undefined },
  },
  setup(props, { slots }) {
    return () =>
      h(
        'div',
        {
          'data-scope': 'stack',
          'data-part': 'root',
          'data-direction': props.direction,
          style: props.gap !== undefined ? { gap: typeof props.gap === 'number' ? `${props.gap}px` : props.gap } : undefined,
        },
        slots.default?.()
      );
  },
});

export const MkDivider = defineComponent({
  name: 'MkDivider',
  props: {
    orientation: { type: String as PropType<'horizontal' | 'vertical'>, default: 'horizontal' },
  },
  setup(props) {
    return () =>
      h('hr', {
        role: 'separator',
        'aria-orientation': props.orientation,
        'data-scope': 'divider',
        'data-part': 'root',
        'data-orientation': props.orientation,
      });
  },
});

export const MkCard = defineComponent({
  name: 'MkCard',
  props: {
    title: { type: String, default: undefined },
    description: { type: String, default: undefined },
    elevation: { type: String as PropType<'default' | 'flat' | 'floating'>, default: 'default' },
  },
  setup(props, { slots }) {
    return () =>
      h(
        'section',
        { 'data-scope': 'card', 'data-part': 'root', 'data-elevation': props.elevation },
        [
          props.title || props.description || slots.action
            ? h('div', { 'data-scope': 'card', 'data-part': 'header' }, [
                h('div', [
                  props.title ? h('h3', { 'data-scope': 'card', 'data-part': 'title' }, props.title) : null,
                  props.description ? h('p', { 'data-scope': 'card', 'data-part': 'description' }, props.description) : null,
                ]),
                slots.action?.(),
              ])
            : null,
          slots.default?.(),
        ]
      );
  },
});

export const MkListGroup = defineComponent({
  name: 'MkListGroup',
  setup(_props, { slots }) {
    return () => h('div', { 'data-scope': 'list-group', 'data-part': 'root' }, slots.default?.());
  },
});

export const MkListRow = defineComponent({
  name: 'MkListRow',
  setup(_props, { slots }) {
    return () =>
      h('div', { 'data-scope': 'list-group', 'data-part': 'row' }, [
        slots.leading?.(),
        h('div', { style: { flex: 1, minWidth: 0 } }, slots.default?.()),
        slots.trailing?.(),
      ]);
  },
});

export const MkText = defineComponent({
  name: 'MkText',
  props: {
    as: { type: String, default: 'p' },
    size: { type: String as PropType<'xs' | 'sm' | 'md' | 'lg' | 'xl'>, default: 'md' },
    tone: { type: String as PropType<'primary' | 'secondary' | 'muted'>, default: 'primary' },
  },
  setup(props, { slots }) {
    return () =>
      h(
        props.as,
        { 'data-scope': 'text', 'data-part': 'root', 'data-size': props.size, 'data-tone': props.tone },
        slots.default?.()
      );
  },
});

export const MkBadge = defineComponent({
  name: 'MkBadge',
  props: {
    tone: { type: String as PropType<SolidBadgeTone>, default: 'neutral' },
  },
  setup(props, { slots }) {
    return () =>
      h('span', { 'data-scope': 'badge', 'data-part': 'root', 'data-tone': props.tone }, slots.default?.());
  },
});

export const MkCheckbox = defineComponent({
  name: 'MkCheckbox',
  props: {
    modelValue: { type: [Boolean, String] as PropType<CheckedState>, default: undefined },
    defaultChecked: { type: [Boolean, String] as PropType<CheckedState>, default: false },
    disabled: { type: Boolean, default: false },
    readOnly: { type: Boolean, default: false },
    required: { type: Boolean, default: false },
    name: { type: String, default: undefined },
    value: { type: String, default: 'on' },
    label: { type: String, default: undefined },
  },
  emits: ['update:modelValue', 'change'],
  setup(props, { slots, emit }) {
    const labelId = useId();
    const { snapshot, send } = useMachine(createCheckboxMachine, () => ({
      checked: props.modelValue,
      defaultChecked: props.defaultChecked,
      disabled: props.disabled,
      readOnly: props.readOnly,
      required: props.required,
      name: props.name,
      value: props.value,
      onCheckedChange: (next: CheckedState) => {
        emit('update:modelValue', next);
        emit('change', next);
      },
    }));

    return () => {
      const snap = snapshot.value;
      const hasLabel = Boolean(props.label || slots.default);
      const parts = connectCheckbox(snap, send, {
        labelId: hasLabel ? labelId : undefined,
        name: props.name,
        value: props.value,
      });
      const glyph = snap.indeterminate ? '−' : snap.checked ? '✓' : '';
      const children = [
        h('button', toVueProps(parts.control), [h('span', toVueProps(parts.indicator), glyph)]),
      ];
      if (parts.hiddenInput) {
        children.push(h('input', { ...toVueProps(parts.hiddenInput), readonly: true, hidden: true }));
      }
      if (hasLabel) {
        children.push(h('span', toVueProps(parts.label), slots.default?.() ?? props.label));
      }
      return h('div', toVueProps(parts.root), children);
    };
  },
});

export const MkInput = defineComponent({
  name: 'MkInput',
  props: {
    id: { type: String, default: undefined },
    modelValue: { type: String, default: undefined },
    defaultValue: { type: String, default: '' },
    label: { type: String, default: undefined },
    description: { type: String, default: undefined },
    placeholder: { type: String, default: undefined },
    name: { type: String, default: undefined },
    type: { type: String, default: 'text' },
    disabled: { type: Boolean, default: false },
    readOnly: { type: Boolean, default: false },
    required: { type: Boolean, default: false },
    invalid: { type: Boolean, default: false },
    clearable: { type: Boolean, default: false },
    maxLength: { type: Number, default: undefined },
    clearLabel: { type: String, default: '清除' },
  },
  emits: ['update:modelValue', 'clear'],
  setup(props, { emit }) {
    const generatedId = useId();
    const labelId = useId();
    const descId = useId();
    const { snapshot, send } = useMachine(createInputMachine, () => ({
      value: props.modelValue,
      defaultValue: props.defaultValue,
      disabled: props.disabled,
      readOnly: props.readOnly,
      required: props.required,
      invalid: props.invalid,
      clearable: props.clearable,
      maxLength: props.maxLength,
      onValueChange: (val: string) => emit('update:modelValue', val),
      onClear: () => emit('clear'),
    }));

    return () => {
      const snap = snapshot.value;
      const parts = connectInput(snap, send, {
        id: props.id ?? generatedId,
        labelId: props.label ? labelId : undefined,
        descriptionId: props.description ? descId : undefined,
        name: props.name,
        type: props.type,
        placeholder: props.placeholder,
      });

      return h('div', toVueProps(parts.root), [
        props.label ? h('label', toVueProps(parts.label), props.label) : null,
        h('div', toVueProps(parts.field), [
          h('input', toVueProps(parts.input)),
          snap.showClear ? h('button', toVueProps(parts.clearTrigger), props.clearLabel) : null,
        ]),
        props.description ? h('span', toVueProps(parts.description), props.description) : null,
      ]);
    };
  },
});

export interface VueAccordionItem extends AccordionItemSpec {
  title: string;
  content: string;
}

export const MkAccordion = defineComponent({
  name: 'MkAccordion',
  props: {
    modelValue: { type: Array as PropType<string[]>, default: undefined },
    defaultValue: { type: Array as PropType<string[]>, default: () => [] },
    items: { type: Array as PropType<VueAccordionItem[]>, required: true },
    multiple: { type: Boolean, default: false },
    collapsible: { type: Boolean, default: true },
  },
  emits: ['update:modelValue', 'change'],
  setup(props, { emit }) {
    const baseId = useId();
    const { snapshot, send } = useMachine(createAccordionMachine, () => ({
      value: props.modelValue,
      defaultValue: props.defaultValue,
      items: props.items.map(({ value, disabled }) => ({ value, disabled })),
      multiple: props.multiple,
      collapsible: props.collapsible,
      onValueChange: (val: string[]) => {
        emit('update:modelValue', val);
        emit('change', val);
      },
    }));

    return () => {
      const parts = connectAccordion(snapshot.value, send, baseId);
      return h(
        'div',
        toVueProps(parts.root),
        props.items.map((item) =>
          h('div', { key: item.value, ...toVueProps(parts.getItemProps(item.value, item.disabled)) }, [
            h('button', toVueProps(parts.getTriggerProps({ value: item.value, disabled: item.disabled })), [
              h('span', item.title),
              h('span', { 'data-part': 'chevron', 'aria-hidden': 'true' }, '⌄'),
            ]),
            h('div', toVueProps(parts.getContentProps(item.value)), item.content),
          ])
        )
      );
    };
  },
});
