import { defineComponent, h, type PropType } from 'vue';
import {
  createShortcutRecorderMachine,
  createStopwatchMachine,
} from '@monok-ui/core';
import { useMachine } from './use-machine.js';

export const MkStopwatch = defineComponent({
  name: 'MkStopwatch',
  props: {
    ariaLabel: { type: String, default: 'Stopwatch' },
  },
  emits: ['lap'],
  setup(props, { emit }) {
    const { snapshot, send } = useMachine(createStopwatchMachine, () => ({
      onLap: (lap) => emit('lap', lap),
    }));

    return () =>
      h(
        'section',
        {
          'aria-label': props.ariaLabel,
          'data-scope': 'stopwatch',
          'data-part': 'root',
          'data-running': snapshot.value.running ? 'true' : 'false',
        },
        [
          h('output', { 'data-part': 'display' }, snapshot.value.formatted),
          h('div', { 'data-part': 'controls' }, [
            h(
              'button',
              { type: 'button', 'data-part': 'toggle', onClick: () => send({ type: 'TOGGLE' }) },
              snapshot.value.running ? 'Pause' : 'Start'
            ),
            h(
              'button',
              { type: 'button', 'data-part': 'lap', onClick: () => send({ type: 'LAP' }) },
              'Lap'
            ),
            h(
              'button',
              { type: 'button', 'data-part': 'reset', onClick: () => send({ type: 'RESET' }) },
              'Reset'
            ),
          ]),
        ]
      );
  },
});

export const MkShortcutRecorder = defineComponent({
  name: 'MkShortcutRecorder',
  props: {
    label: { type: String, default: 'Keyboard shortcut' },
    placeholder: { type: String, default: 'Press shortcut...' },
    reservedBindings: { type: Array as PropType<string[]>, default: () => [] },
    platform: { type: String as PropType<'mac' | 'other'>, default: 'other' },
    disabled: { type: Boolean, default: false },
  },
  emits: ['bindingChange', 'conflict'],
  setup(props, { emit }) {
    const { snapshot, send } = useMachine(createShortcutRecorderMachine, () => ({
      reservedBindings: props.reservedBindings,
      platform: props.platform,
      disabled: props.disabled,
      onBindingChange: (binding: string | null) => emit('bindingChange', binding),
      onConflict: (binding: string) => emit('conflict', binding),
    }));

    return () =>
      h('div', { 'data-scope': 'shortcut-recorder', 'data-part': 'root' }, [
        h('span', { 'data-part': 'label' }, props.label),
        h(
          'button',
          {
            type: 'button',
            'data-part': 'trigger',
            disabled: snapshot.value.disabled,
            'aria-pressed': snapshot.value.recording,
            onClick: () =>
              send({ type: snapshot.value.recording ? 'STOP_RECORDING' : 'START_RECORDING' }),
            onKeydown: (e: KeyboardEvent) => {
              if (!snapshot.value.recording) return;
              e.preventDefault();
              send({
                type: 'KEY_DOWN',
                key: e.key,
                ctrlKey: e.ctrlKey,
                metaKey: e.metaKey,
                shiftKey: e.shiftKey,
                altKey: e.altKey,
                isComposing: e.isComposing,
                keyCode: e.keyCode,
              });
            },
          },
          snapshot.value.recording
            ? 'Recording...'
            : snapshot.value.displayLabel || props.placeholder
        ),
        snapshot.value.conflict
          ? h('span', { role: 'alert', 'data-part': 'conflict' }, `Conflict: ${snapshot.value.conflict}`)
          : null,
      ]);
  },
});
