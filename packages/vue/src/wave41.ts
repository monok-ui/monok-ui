import { defineComponent, h, type PropType } from 'vue';
import {
  createIdleTimerMachine,
  createSplitButtonMachine,
} from '@monok-ui/core';
import { useMachine } from './use-machine.js';

export const MkIdleBanner = defineComponent({
  name: 'MkIdleBanner',
  props: {
    timeoutMs: { type: Number, default: 300_000 },
    warningBeforeMs: { type: Number, default: 30_000 },
    warningTitle: { type: String, default: 'Your session will expire soon' },
    staySignedInLabel: { type: String, default: 'Stay signed in' },
  },
  emits: ['warning', 'idle', 'active'],
  setup(props, { emit }) {
    const { snapshot, send } = useMachine(createIdleTimerMachine, () => ({
      timeoutMs: props.timeoutMs,
      warningBeforeMs: props.warningBeforeMs,
      onWarning: () => emit('warning'),
      onIdle: () => emit('idle'),
      onActive: () => emit('active'),
    }));

    return () => {
      if (snapshot.value.phase === 'active') return null;
      return h(
        'div',
        {
          role: snapshot.value.phase === 'idle' ? 'alert' : 'status',
          'data-scope': 'idle-banner',
          'data-part': 'root',
          'data-phase': snapshot.value.phase,
        },
        [
          h('span', { 'data-part': 'message' }, props.warningTitle),
          h(
            'button',
            { type: 'button', 'data-part': 'resume', onClick: () => send({ type: 'ACTIVITY' }) },
            props.staySignedInLabel
          ),
        ]
      );
    };
  },
});

export const MkSplitButton = defineComponent({
  name: 'MkSplitButton',
  props: {
    label: { type: String, required: true },
    menuLabel: { type: String, default: 'More actions' },
    options: {
      type: Array as PropType<Array<{ id: string; label: string }>>,
      default: () => [],
    },
    disabled: { type: Boolean, default: false },
  },
  emits: ['primaryAction', 'selectOption', 'openChange'],
  setup(props, { emit }) {
    const { snapshot, send } = useMachine(createSplitButtonMachine, () => ({
      disabled: props.disabled,
      onPrimaryAction: () => emit('primaryAction'),
      onOpenChange: (open: boolean) => emit('openChange', open),
    }));

    return () =>
      h('div', { role: 'group', 'data-scope': 'split-button', 'data-part': 'root' }, [
        h(
          'button',
          {
            type: 'button',
            'data-part': 'primary',
            disabled: snapshot.value.disabled,
            onClick: () => send({ type: 'PRIMARY_PRESS' }),
          },
          props.label
        ),
        h(
          'button',
          {
            type: 'button',
            'data-part': 'toggle',
            disabled: snapshot.value.disabled,
            'aria-label': props.menuLabel,
            'aria-haspopup': 'menu',
            'aria-expanded': snapshot.value.open,
            onClick: () => send({ type: 'TOGGLE_MENU' }),
          },
          '▾'
        ),
        snapshot.value.open
          ? h(
              'ul',
              { role: 'menu', 'data-part': 'menu' },
              props.options.map((opt) =>
                h('li', { key: opt.id, role: 'none' }, [
                  h(
                    'button',
                    {
                      type: 'button',
                      role: 'menuitem',
                      onClick: () => {
                        emit('selectOption', opt.id);
                        send({ type: 'CLOSE_MENU' });
                      },
                    },
                    opt.label
                  ),
                ])
              )
            )
          : null,
      ]);
  },
});
