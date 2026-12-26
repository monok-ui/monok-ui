import { defineComponent, h, ref, type PropType } from 'vue';
import { isImeComposing } from '@monok-ui/dom';
import { MkBadge } from './primitives.js';

export const MkAiMessageBubble = defineComponent({
  name: 'MkAiMessageBubble',
  props: {
    role: { type: String as PropType<'user' | 'assistant' | 'system'>, required: true },
    streaming: { type: Boolean, default: false },
  },
  setup(props, { slots }) {
    return () =>
      h(
        'article',
        {
          'data-scope': 'ai-message',
          'data-part': 'root',
          'data-role': props.role,
          'data-streaming': props.streaming ? 'true' : undefined,
        },
        [
          h('div', { 'data-scope': 'ai-message', 'data-part': 'bubble' }, slots.default?.()),
          slots.meta
            ? h('div', { style: { fontSize: '11.5px', opacity: 0.72, padding: '0 4px' } }, slots.meta())
            : null,
        ]
      );
  },
});

export const MkThinkingAccordion = defineComponent({
  name: 'MkThinkingAccordion',
  props: {
    summary: { type: String, default: '思考过程' },
    defaultOpen: { type: Boolean, default: false },
    durationLabel: { type: String, default: undefined },
  },
  setup(props, { slots }) {
    const open = ref(props.defaultOpen);
    return () =>
      h(
        'div',
        { 'data-scope': 'tool-call', 'data-part': 'root', 'data-state': open.value ? 'open' : 'closed' },
        [
          h(
            'button',
            {
              type: 'button',
              'aria-expanded': open.value ? 'true' : 'false',
              onClick: () => {
                open.value = !open.value;
              },
              style: {
                border: 0,
                background: 'transparent',
                padding: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                cursor: 'pointer',
                color: 'inherit',
                font: 'inherit',
                fontWeight: 600,
              },
            },
            [
              h('span', props.summary),
              h('span', { style: { display: 'inline-flex', alignItems: 'center', gap: '6px' } }, [
                props.durationLabel ? h(MkBadge, { tone: 'neutral' }, () => props.durationLabel) : null,
                h('span', { 'aria-hidden': 'true' }, open.value ? '⌃' : '⌄'),
              ]),
            ]
          ),
          open.value ? h('div', { style: { opacity: 0.85, lineHeight: 1.5 } }, slots.default?.()) : null,
        ]
      );
  },
});

export const MkToolCallCard = defineComponent({
  name: 'MkToolCallCard',
  props: {
    toolName: { type: String, required: true },
    status: { type: String as PropType<'running' | 'success' | 'error'>, required: true },
    detail: { type: String, default: undefined },
  },
  setup(props, { slots }) {
    return () => {
      const tone = props.status === 'success' ? 'success' : props.status === 'running' ? 'accent' : 'danger';
      const label = props.status === 'success' ? '已完成' : props.status === 'running' ? '执行中' : '失败';
      return h('div', { 'data-scope': 'tool-call', 'data-part': 'root', 'data-state': props.status }, [
        h('div', { 'data-scope': 'tool-call', 'data-part': 'header' }, [
          h('span', props.toolName),
          h(MkBadge, { tone }, () => label),
        ]),
        props.detail ? h('div', { style: { opacity: 0.78 } }, props.detail) : null,
        slots.default?.(),
      ]);
    };
  },
});

export const MkCitationPill = defineComponent({
  name: 'MkCitationPill',
  props: {
    index: { type: Number, required: true },
    label: { type: String, default: undefined },
  },
  emits: ['select'],
  setup(props, { emit }) {
    return () =>
      h(
        'button',
        {
          type: 'button',
          'data-scope': 'citation-pill',
          'data-part': 'root',
          onClick: () => emit('select'),
        },
        [h('span', String(props.index)), props.label ? h('span', props.label) : null]
      );
  },
});

export const MkPromptComposer = defineComponent({
  name: 'MkPromptComposer',
  props: {
    modelValue: { type: String, required: true },
    placeholder: { type: String, default: '输入你的想法或指令…' },
    disabled: { type: Boolean, default: false },
    submitLabel: { type: String, default: '发送' },
  },
  emits: ['update:modelValue', 'submit'],
  setup(props, { slots, emit }) {
    return () => {
      const canSend = !props.disabled && props.modelValue.trim().length > 0;
      return h(
        'form',
        {
          'data-scope': 'prompt-composer',
          'data-part': 'root',
          onSubmit: (e: Event) => {
            e.preventDefault();
            if (canSend) emit('submit');
          },
        },
        [
          h('textarea', {
            'data-scope': 'prompt-composer',
            'data-part': 'textarea',
            value: props.modelValue,
            placeholder: props.placeholder,
            disabled: props.disabled,
            onInput: (e: Event) => {
              const target = e.target as HTMLTextAreaElement | null;
              if (target) emit('update:modelValue', target.value);
            },
            onKeydown: (e: KeyboardEvent) => {
              if (isImeComposing(e)) return;
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                if (canSend) emit('submit');
              }
            },
          }),
          h('div', { 'data-scope': 'prompt-composer', 'data-part': 'footer' }, [
            h('div', slots.toolbar?.()),
            h(
              'button',
              {
                type: 'submit',
                'data-scope': 'button',
                'data-part': 'root',
                'data-variant': 'primary',
                'data-size': 'sm',
                disabled: !canSend,
              },
              props.submitLabel
            ),
          ]),
        ]
      );
    };
  },
});
