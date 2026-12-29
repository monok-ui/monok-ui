import { defineComponent, h, onBeforeUnmount, ref, useId, watch, type PropType } from 'vue';
import { createCountdownMachine } from '@monok-ui/core';
import { copyTextToClipboard } from '@monok-ui/dom';
import { useMachine } from './use-machine.js';

export const MkCountDown = defineComponent({
  name: 'MkCountDown',
  props: {
    durationMs: { type: Number, required: true },
    autoStart: { type: Boolean, default: true },
    intervalMs: { type: Number, default: 1000 },
    showDays: { type: Boolean, default: false },
    showMilliseconds: { type: Boolean, default: false },
  },
  emits: ['finish'],
  setup(props, { emit }) {
    const { snapshot, send } = useMachine(createCountdownMachine, () => ({
      durationMs: props.durationMs,
      autoStart: props.autoStart,
      intervalMs: props.intervalMs,
      showDays: props.showDays,
      showMilliseconds: props.showMilliseconds,
      onFinish: () => emit('finish'),
    }));

    let timer: ReturnType<typeof setInterval> | null = null;
    const stopTimer = () => {
      if (timer !== null) {
        clearInterval(timer);
        timer = null;
      }
    };
    watch(
      () => snapshot.value.running && !snapshot.value.completed,
      (active) => {
        stopTimer();
        if (active) {
          const step = Math.max(25, props.intervalMs);
          timer = setInterval(() => send({ type: 'TICK', elapsedMs: step }), step);
        }
      },
      { immediate: true }
    );
    onBeforeUnmount(stopTimer);

    return () =>
      h(
        'span',
        {
          role: 'timer',
          'data-scope': 'countdown',
          'data-part': 'root',
          'data-completed': snapshot.value.completed ? 'true' : 'false',
        },
        snapshot.value.formatted
      );
  },
});

export const MkResult = defineComponent({
  name: 'MkResult',
  props: {
    status: { type: String as PropType<'success' | 'error' | 'info' | 'empty'>, default: 'info' },
    title: { type: String, required: true },
    description: { type: String, default: undefined },
  },
  setup(props, { slots }) {
    return () =>
      h('section', { role: 'status', 'data-scope': 'result', 'data-part': 'root', 'data-status': props.status }, [
        h('div', { 'data-scope': 'result', 'data-part': 'icon', 'aria-hidden': 'true' }, props.status === 'success' ? '✓' : props.status === 'error' ? '!' : props.status === 'empty' ? '∅' : 'i'),
        h('h3', { style: { margin: 0, fontSize: '16px', fontWeight: 700 } }, props.title),
        props.description ? h('p', { style: { margin: 0, fontSize: '13px', opacity: 0.72 } }, props.description) : null,
        slots.extra?.(),
      ]);
  },
});

export const MkPrice = defineComponent({
  name: 'MkPrice',
  props: {
    value: { type: Number, required: true },
    currency: { type: String, default: '¥' },
    decimals: { type: Number, default: 2 },
  },
  setup(props) {
    return () => {
      const safe = Number.isFinite(props.value) ? props.value : 0;
      const fixed = Math.abs(safe).toFixed(Math.max(0, props.decimals));
      const [intPart = '0', decPart] = fixed.split('.');
      return h('span', { 'data-scope': 'price', 'data-part': 'root' }, [
        safe < 0 ? h('span', '-') : null,
        h('span', { 'data-scope': 'price', 'data-part': 'symbol' }, props.currency),
        h('span', { 'data-scope': 'price', 'data-part': 'integer' }, intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',')),
        decPart !== undefined ? h('span', { 'data-scope': 'price', 'data-part': 'decimal' }, `.${decPart}`) : null,
      ]);
    };
  },
});

export const MkAvatarGroup = defineComponent({
  name: 'MkAvatarGroup',
  props: {
    items: { type: Array as PropType<Array<{ id: string; label: string }>>, required: true },
    max: { type: Number, default: 4 },
  },
  setup(props) {
    return () => {
      const visible = props.items.slice(0, Math.max(1, props.max));
      const overflow = Math.max(0, props.items.length - visible.length);
      return h('div', { role: 'group', 'data-scope': 'avatar-group', 'data-part': 'root' }, [
        ...visible.map((item) => h('span', { key: item.id, title: item.label, 'data-scope': 'avatar-group', 'data-part': 'item' }, item.label.slice(0, 2).toUpperCase())),
        overflow > 0 ? h('span', { 'data-scope': 'avatar-group', 'data-part': 'item' }, `+${overflow}`) : null,
      ]);
    };
  },
});

export const MkCopyButton = defineComponent({
  name: 'MkCopyButton',
  props: {
    value: { type: String, required: true },
    label: { type: String, default: '复制' },
    copiedLabel: { type: String, default: '已复制 ✓' },
    /** Shown when the browser does not allow copying. */
    errorLabel: { type: String, default: '复制失败' },
    resetAfterMs: { type: Number, default: 1600 },
  },
  emits: ['copy', 'error'],
  setup(props, { emit }) {
    const status = ref<'idle' | 'copied' | 'error'>('idle');
    let timer: ReturnType<typeof setTimeout> | undefined;
    let attempt = 0;
    // An answer that arrives after the button is gone must not change anything.
    onBeforeUnmount(() => {
      attempt += 1;
      clearTimeout(timer);
    });
    const copy = async () => {
      const current = ++attempt;
      const copied = await copyTextToClipboard(props.value);
      if (current !== attempt) return;
      status.value = copied ? 'copied' : 'error';
      if (copied) emit('copy', props.value);
      else emit('error');
      clearTimeout(timer);
      timer = setTimeout(() => (status.value = 'idle'), props.resetAfterMs);
    };
    return () =>
      h(
        'button',
        {
          type: 'button',
          'data-scope': 'button',
          'data-part': 'root',
          'data-variant': status.value === 'copied' ? 'primary' : 'surface',
          'data-size': 'sm',
          'data-state': status.value === 'copied' ? 'completed' : status.value,
          onClick: () => void copy(),
        },
        [
          h(
            'span',
            { 'aria-live': 'polite' },
            { idle: props.label, copied: props.copiedLabel, error: props.errorLabel }[status.value]
          ),
        ]
      );
  },
});

export const MkFormField = defineComponent({
  name: 'MkFormField',
  props: {
    label: { type: String, required: true },
    description: { type: String, default: undefined },
    error: { type: String, default: undefined },
    required: { type: Boolean, default: false },
  },
  setup(props, { slots }) {
    const id = useId();
    const errorId = useId();
    return () =>
      h('div', { 'data-scope': 'form-field', 'data-part': 'root' }, [
        h('label', { for: id }, props.required ? `${props.label} *` : props.label),
        slots.default?.({ id, 'aria-invalid': props.error ? 'true' : undefined, 'aria-describedby': props.error ? errorId : undefined }),
        props.description ? h('span', props.description) : null,
        props.error ? h('span', { id: errorId, role: 'alert', 'data-scope': 'form-field', 'data-part': 'error' }, props.error) : null,
      ]);
  },
});

export const MkTimeline = defineComponent({
  name: 'MkTimeline',
  props: {
    items: { type: Array as PropType<Array<{ id: string; title: string; timestamp?: string; description?: string }>>, required: true },
  },
  setup(props) {
    return () =>
      h(
        'ol',
        { 'data-scope': 'timeline', 'data-part': 'root' },
        props.items.map((item) =>
          h('li', { key: item.id, 'data-scope': 'timeline', 'data-part': 'item' }, [
            h('span', { 'data-scope': 'timeline', 'data-part': 'dot', 'aria-hidden': 'true' }),
            h('div', [
              h('strong', item.title),
              item.timestamp ? h('span', { style: { marginInlineStart: '8px', opacity: 0.6, fontSize: '11.5px' } }, item.timestamp) : null,
              item.description ? h('p', { style: { margin: '2px 0 0', fontSize: '12.5px', opacity: 0.76 } }, item.description) : null,
            ]),
          ])
        )
      );
  },
});

export const MkWatermark = defineComponent({
  name: 'MkWatermark',
  props: {
    text: { type: String, required: true },
    opacity: { type: Number, default: 0.08 },
  },
  setup(props, { slots }) {
    return () => {
      const safe = props.text.replace(/[<>&"]/g, '');
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="180" height="120"><text x="16" y="72" fill="rgba(17,19,24,${props.opacity})" font-size="14" font-family="system-ui,sans-serif" transform="rotate(-22 90 60)">${safe}</text></svg>`;
      return h('div', { 'data-scope': 'watermark', 'data-part': 'root' }, [
        slots.default?.(),
        h('div', {
          'aria-hidden': 'true',
          'data-scope': 'watermark',
          'data-part': 'overlay',
          style: { backgroundImage: `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`, backgroundRepeat: 'repeat' },
        }),
      ]);
    };
  },
});
