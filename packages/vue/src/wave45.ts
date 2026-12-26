import { defineComponent, h, type PropType } from 'vue';
import {
  createColorAreaMachine,
  createMarqueeMachine,
  type ColorAreaPoint,
} from '@monok-ui/core';
import { isImeComposing } from '@monok-ui/dom';
import { useMachine } from './use-machine.js';

export const MkMarquee = defineComponent({
  name: 'MkMarquee',
  props: {
    pauseOnHover: { type: Boolean, default: true },
    reverse: { type: Boolean, default: false },
    reducedMotion: { type: Boolean, default: false },
  },
  emits: ['pauseChange'],
  setup(props, { slots, emit }) {
    const { snapshot, send } = useMachine(createMarqueeMachine, () => ({
      pauseOnHover: props.pauseOnHover,
      reverse: props.reverse,
      reducedMotion: props.reducedMotion,
      onPauseChange: (paused: boolean) => emit('pauseChange', paused),
    }));

    return () =>
      h(
        'div',
        {
          'data-scope': 'marquee',
          'data-part': 'root',
          'data-state': snapshot.value.isEffectivelyRunning ? 'running' : 'paused',
          onMouseenter: () => send({ type: 'HOVER_ENTER' }),
          onMouseleave: () => send({ type: 'HOVER_LEAVE' }),
        },
        [
          h('div', { 'data-part': 'track' }, slots.default?.()),
          h(
            'button',
            {
              type: 'button',
              'data-part': 'toggle',
              'aria-pressed': snapshot.value.isPaused,
              onClick: () => send({ type: 'TOGGLE' }),
            },
            snapshot.value.isPaused ? 'Play' : 'Pause'
          ),
        ]
      );
  },
});

export const MkColorArea = defineComponent({
  name: 'MkColorArea',
  props: {
    defaultValue: { type: Object as PropType<ColorAreaPoint>, default: () => ({ x: 0.5, y: 0.5 }) },
    dir: { type: String as PropType<'ltr' | 'rtl'>, default: 'ltr' },
    disabled: { type: Boolean, default: false },
    ariaLabel: { type: String, default: 'Color area' },
  },
  emits: ['change'],
  setup(props, { emit }) {
    const { snapshot, send } = useMachine(createColorAreaMachine, () => ({
      defaultValue: props.defaultValue,
      dir: props.dir,
      disabled: props.disabled,
      onChange: (pt: ColorAreaPoint) => emit('change', pt),
    }));

    return () =>
      h(
        'div',
        {
          'data-scope': 'color-area',
          'data-part': 'root',
          dir: snapshot.value.dir,
        },
        [
          h('div', {
            role: 'slider',
            tabindex: snapshot.value.disabled ? -1 : 0,
            'aria-label': props.ariaLabel,
            'aria-valuemin': 0,
            'aria-valuemax': 100,
            'aria-valuenow': Math.round(snapshot.value.x * 100),
            'data-part': 'thumb',
            style: {
              insetInlineStart: `${snapshot.value.x * 100}%`,
              insetBlockEnd: `${snapshot.value.y * 100}%`,
            },
            onKeydown: (event: KeyboardEvent) => {
              if (isImeComposing(event)) return;
              if (
                event.key === 'ArrowLeft' ||
                event.key === 'ArrowRight' ||
                event.key === 'ArrowUp' ||
                event.key === 'ArrowDown' ||
                event.key === 'Home' ||
                event.key === 'End'
              ) {
                event.preventDefault();
                send({ type: 'KEY', key: event.key, shiftKey: event.shiftKey });
              }
            },
          }),
        ]
      );
  },
});
