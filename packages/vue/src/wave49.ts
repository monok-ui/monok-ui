import { defineComponent, h, type PropType } from 'vue';
import {
  createInlineNoticeMachine,
  createUnifiedTimerMachine,
  type InlineNoticeTone,
} from '@monok-ui/core';
import { useMachine } from './use-machine.js';

export const MkUnifiedTimer = defineComponent({
  name: 'MkUnifiedTimer',
  props: {
    countdown: { type: Boolean, default: false },
    startMs: { type: Number, default: 0 },
    targetMs: { type: Number, default: undefined },
  },
  emits: ['complete'],
  setup(props, { emit }) {
    const { snapshot, send } = useMachine(createUnifiedTimerMachine, () => ({
      countdown: props.countdown,
      startMs: props.startMs,
      targetMs: props.targetMs,
      onComplete: () => emit('complete'),
    }));

    return () =>
      h('div', { role: 'timer', 'data-scope': 'unified-timer', 'data-part': 'root', 'data-status': snapshot.value.status }, [
        h('span', { 'data-part': 'display' }, snapshot.value.parts.formatted),
        h('div', { 'data-part': 'controls' }, [
          snapshot.value.status === 'running'
            ? h('button', { type: 'button', onClick: () => send({ type: 'PAUSE' }) }, 'Pause')
            : h('button', { type: 'button', onClick: () => send({ type: snapshot.value.status === 'paused' ? 'RESUME' : 'START' }) }, snapshot.value.status === 'paused' ? 'Resume' : 'Start'),
          h('button', { type: 'button', onClick: () => send({ type: 'RESET' }) }, 'Reset'),
        ]),
      ]);
  },
});

export const MkInlineNotice = defineComponent({
  name: 'MkInlineNotice',
  props: {
    title: { type: String, required: true },
    tone: { type: String as PropType<InlineNoticeTone>, default: 'info' },
    dismissible: { type: Boolean, default: true },
  },
  emits: ['dismiss', 'acknowledge'],
  setup(props, { emit }) {
    const { snapshot, send } = useMachine(createInlineNoticeMachine, () => ({
      tone: props.tone,
      dismissible: props.dismissible,
      onDismiss: () => emit('dismiss'),
      onAcknowledge: () => emit('acknowledge'),
    }));

    return () => {
      if (!snapshot.value.open) return null;
      return h(
        'aside',
        {
          role: snapshot.value.tone === 'danger' ? 'alert' : 'status',
          'data-scope': 'inline-notice',
          'data-part': 'root',
          'data-tone': snapshot.value.tone,
          onMouseenter: () => send({ type: 'HOVER_ENTER' }),
          onMouseleave: () => send({ type: 'HOVER_LEAVE' }),
        },
        [
          h('strong', null, props.title),
          h('button', { type: 'button', onClick: () => send({ type: 'ACKNOWLEDGE' }) }, 'Got it'),
        ]
      );
    };
  },
});
