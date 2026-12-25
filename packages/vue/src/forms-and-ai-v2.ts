import { defineComponent, h, type PropType } from 'vue';
import { MkBadge } from './primitives.js';

export const MkTextarea = defineComponent({
  name: 'MkTextarea',
  props: {
    modelValue: { type: String, default: '' },
    placeholder: { type: String, default: undefined },
    maxLength: { type: Number, default: undefined },
    rows: { type: Number, default: 3 },
  },
  emits: ['update:modelValue'],
  setup(props, { emit }) {
    return () =>
      h('div', { 'data-scope': 'textarea', 'data-part': 'root' }, [
        h('textarea', {
          rows: props.rows,
          value: props.modelValue,
          placeholder: props.placeholder,
          maxlength: props.maxLength,
          'data-scope': 'textarea',
          'data-part': 'control',
          onInput: (e: Event) => {
            const target = e.target as HTMLTextAreaElement | null;
            if (target) emit('update:modelValue', target.value);
          },
        }),
      ]);
  },
});

export const MkTag = defineComponent({
  name: 'MkTag',
  props: {
    removable: { type: Boolean, default: false },
  },
  emits: ['remove'],
  setup(props, { slots, emit }) {
    return () =>
      h('span', { 'data-scope': 'tag', 'data-part': 'root' }, [
        h('span', slots.default?.()),
        props.removable
          ? h('button', { type: 'button', 'aria-label': 'Remove tag', style: { border: 0, background: 'transparent', padding: 0, cursor: 'pointer', color: 'inherit' }, onClick: () => emit('remove') }, '×')
          : null,
      ]);
  },
});

export const MkStreamingText = defineComponent({
  name: 'MkStreamingText',
  props: {
    text: { type: String, required: true },
    streaming: { type: Boolean, default: false },
  },
  setup(props) {
    return () =>
      h('span', { 'aria-live': props.streaming ? 'polite' : undefined, 'data-scope': 'streaming-text' }, [
        props.text,
        props.streaming ? h('span', { 'data-scope': 'streaming-cursor', 'aria-hidden': 'true' }) : null,
      ]);
  },
});

export const MkApprovalBanner = defineComponent({
  name: 'MkApprovalBanner',
  props: {
    title: { type: String, required: true },
    toolName: { type: String, required: true },
    description: { type: String, default: undefined },
    status: { type: String as PropType<'pending' | 'approved' | 'rejected'>, default: 'pending' },
  },
  emits: ['approve', 'reject'],
  setup(props, { emit }) {
    return () =>
      h('div', { role: 'region', 'data-scope': 'approval-banner', 'data-part': 'root', 'data-status': props.status }, [
        h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' } }, [
          h('strong', props.title),
          h(MkBadge, { tone: props.status === 'approved' ? 'success' : 'accent' }, () => props.toolName),
        ]),
        props.description ? h('p', { style: { margin: 0, fontSize: '12.5px', opacity: 0.8 } }, props.description) : null,
        props.status === 'pending'
          ? h('div', { style: { display: 'flex', gap: '8px', justifyContent: 'flex-end' } }, [
              h('button', { type: 'button', 'data-scope': 'button', 'data-part': 'root', 'data-variant': 'surface', 'data-size': 'sm', onClick: () => emit('reject') }, '拒绝'),
              h('button', { type: 'button', 'data-scope': 'button', 'data-part': 'root', 'data-variant': 'primary', 'data-size': 'sm', onClick: () => emit('approve') }, '批准执行'),
            ])
          : null,
      ]);
  },
});
