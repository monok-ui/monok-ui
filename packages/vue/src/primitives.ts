import { defineComponent, h, type PropType } from 'vue';

export { MkCheckbox } from './toggles.js';
export * from './input.js';
export { MkDatePicker, MkFileUpload } from './pickers.js';
export { MkBadge, MkCard } from './display.js';
export { MkAccordion, type VueAccordionItem } from './navigation.js';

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
