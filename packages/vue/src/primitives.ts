import { defineComponent, h, useId, type PropType } from 'vue';
import { createAccordionMachine, type AccordionItemSpec } from '@monok-ui/core';
import { connectAccordion, toVueProps } from '@monok-ui/dom';
import { useMachine } from './use-machine.js';

export { MkCheckbox } from './toggles.js';
export * from './input.js';
export { MkDatePicker, MkFileUpload } from './pickers.js';
export { MkBadge, MkCard } from './display.js';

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
