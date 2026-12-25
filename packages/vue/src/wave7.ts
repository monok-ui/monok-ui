import { defineComponent, h, ref, type PropType } from 'vue';
import { createCarouselMachine } from '@monok-ui/core';
import { useMachine } from './use-machine.js';

export const MkNumberFlow = defineComponent({
  name: 'MkNumberFlow',
  props: {
    value: { type: Number, required: true },
    locale: { type: String, default: 'en-US' },
    prefix: { type: String, default: '' },
    suffix: { type: String, default: '' },
  },
  setup(props) {
    return () => {
      let text = String(props.value);
      try { text = new Intl.NumberFormat(props.locale).format(props.value); } catch { /* fallback */ }
      return h('span', { 'data-scope': 'number-flow', style: { fontVariantNumeric: 'tabular-nums' } }, `${props.prefix}${text}${props.suffix}`);
    };
  },
});

export const MkCarousel = defineComponent({
  name: 'MkCarousel',
  props: {
    count: { type: Number, required: true },
    loop: { type: Boolean, default: true },
  },
  emits: ['indexChange'],
  setup(props, { slots, emit }) {
    const { snapshot, send } = useMachine(createCarouselMachine, () => ({
      count: props.count,
      loop: props.loop,
      onIndexChange: (i: number) => emit('indexChange', i),
    }));
    return () =>
      h('div', { 'data-scope': 'carousel', 'data-part': 'root' }, [
        slots.default?.({ index: snapshot.value.index }),
        h('div', { style: { display: 'flex', gap: '8px', marginTop: '8px' } }, [
          h('button', { type: 'button', disabled: !snapshot.value.canPrev, onClick: () => send({ type: 'PREV' }) }, '‹'),
          h('button', { type: 'button', disabled: !snapshot.value.canNext, onClick: () => send({ type: 'NEXT' }) }, '›'),
        ]),
      ]);
  },
});

export const MkDescriptions = defineComponent({
  name: 'MkDescriptions',
  props: {
    items: { type: Array as PropType<Array<{ label: string; value: string }>>, required: true },
    columns: { type: Number, default: 2 },
  },
  setup(props) {
    return () =>
      h('dl', { 'data-scope': 'descriptions', style: { display: 'grid', gridTemplateColumns: `repeat(${Math.max(1, props.columns)}, minmax(0, 1fr))`, gap: '12px' } },
        props.items.map((item, i) =>
          h('div', { key: i }, [h('dt', { style: { fontSize: '11.5px', opacity: 0.62 } }, item.label), h('dd', { style: { margin: 0, fontWeight: 600 } }, item.value)])
        )
      );
  },
});

export const MkCodeBlock = defineComponent({
  name: 'MkCodeBlock',
  props: { code: { type: String, required: true }, label: { type: String, default: 'snippet' } },
  setup(props) {
    return () =>
      h('div', { 'data-scope': 'code-block', 'data-part': 'root' }, [
        h('div', { style: { fontSize: '11.5px', opacity: 0.65 } }, props.label),
        h('pre', { style: { margin: 0, overflowX: 'auto' } }, [h('code', props.code)]),
      ]);
  },
});

export const MkAspectRatio = defineComponent({
  name: 'MkAspectRatio',
  props: { ratio: { type: Number, default: 16 / 9 } },
  setup(props, { slots }) {
    return () => h('div', { 'data-scope': 'aspect-ratio', style: { aspectRatio: String(props.ratio), overflow: 'hidden' } }, slots.default?.());
  },
});

export const MkPasswordInput = defineComponent({
  name: 'MkPasswordInput',
  props: { modelValue: { type: String, default: '' }, placeholder: { type: String, default: '输入密码…' } },
  emits: ['update:modelValue'],
  setup(props, { emit }) {
    const visible = ref(false);
    return () =>
      h('div', { 'data-scope': 'input', 'data-part': 'field' }, [
        h('input', {
          type: visible.value ? 'text' : 'password',
          value: props.modelValue,
          placeholder: props.placeholder,
          'data-scope': 'input',
          'data-part': 'control',
          onInput: (e: Event) => emit('update:modelValue', (e.target as HTMLInputElement | null)?.value ?? ''),
        }),
        h('button', { type: 'button', onClick: () => { visible.value = !visible.value; } }, visible.value ? '隐藏' : '显示'),
      ]);
  },
});

export const MkBanner = defineComponent({
  name: 'MkBanner',
  props: { title: { type: String, required: true } },
  setup(props) {
    return () => h('div', { role: 'region', 'data-scope': 'banner', 'data-part': 'root' }, props.title);
  },
});
