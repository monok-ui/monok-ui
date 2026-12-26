import { defineComponent, h, watch, type PropType } from 'vue';
import { createScrollSpyMachine, type ScrollSpySection } from '@monok-ui/core';
import { useMachine } from './use-machine.js';

export interface VueScrollSpyNavItem extends ScrollSpySection {
  label: string;
}

export const MkScrollSpyNav = defineComponent({
  name: 'MkScrollSpyNav',
  props: {
    items: { type: Array as PropType<VueScrollSpyNavItem[]>, default: () => [] },
    scrollTop: { type: Number, default: 0 },
    offsetPx: { type: Number, default: 80 },
    ariaLabel: { type: String, default: 'On this page' },
  },
  emits: ['select'],
  setup(props, { emit }) {
    const { snapshot, send } = useMachine(createScrollSpyMachine, () => ({
      sections: props.items,
      offsetPx: props.offsetPx,
    }));

    watch(
      () => props.items,
      (next) => send({ type: 'SET_SECTIONS', sections: next })
    );
    watch(
      () => props.scrollTop,
      (next) => send({ type: 'SCROLL', scrollTop: next })
    );

    return () =>
      h('nav', { 'aria-label': props.ariaLabel, 'data-scope': 'scroll-spy', 'data-part': 'root' }, [
        ...props.items.map((item) => {
          const active = snapshot.value.activeId === item.id;
          return h(
            'a',
            {
              key: item.id,
              href: `#${item.id}`,
              'data-part': 'link',
              'aria-current': active ? 'location' : undefined,
              onClick: (event: MouseEvent) => {
                event.preventDefault();
                send({ type: 'JUMP', id: item.id });
                emit('select', item.id);
              },
            },
            item.label
          );
        }),
      ]);
  },
});

export const MkKeyboardInsetSpacer = defineComponent({
  name: 'MkKeyboardInsetSpacer',
  props: {
    heightPx: { type: Number, default: 0 },
    animationDurationMs: { type: Number, default: 250 },
  },
  setup(props) {
    return () => {
      const safeHeight = Number.isFinite(props.heightPx) && props.heightPx > 0 ? props.heightPx : 0;
      const safeDuration = Number.isFinite(props.animationDurationMs)
        ? Math.min(1000, Math.max(0, Math.round(props.animationDurationMs)))
        : 250;
      return h('div', {
        'aria-hidden': 'true',
        'data-scope': 'keyboard-spacer',
        'data-part': 'root',
        'data-visible': safeHeight > 0 ? 'true' : 'false',
        style: {
          '--mk-keyboard-inset': `${safeHeight}px`,
          '--mk-keyboard-duration': `${safeDuration}ms`,
        },
      });
    };
  },
});
