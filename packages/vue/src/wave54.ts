import { defineComponent, h, watch, type PropType } from 'vue';
import { createStickyHeaderMachine } from '@monok-ui/core';
import { useMachine } from './use-machine.js';

export type VuePermissionState =
  | 'granted'
  | 'denied'
  | 'not_determined'
  | 'restricted'
  | 'limited'
  | 'unavailable';

const STATE_LABEL: Record<VuePermissionState, string> = {
  granted: 'Allowed',
  denied: 'Denied',
  not_determined: 'Not requested',
  restricted: 'Restricted',
  limited: 'Limited',
  unavailable: 'Unavailable',
};

export const MkStickyElevationHeader = defineComponent({
  name: 'MkStickyElevationHeader',
  props: {
    scrollTop: { type: Number, default: 0 },
    enterPx: { type: Number, default: 16 },
    exitPx: { type: Number, default: 8 },
  },
  setup(props, { slots }) {
    const { snapshot, send } = useMachine(createStickyHeaderMachine, () => ({
      enterPx: props.enterPx,
      exitPx: props.exitPx,
      initialScrollTop: props.scrollTop,
    }));

    watch(
      () => props.scrollTop,
      (next) => send({ type: 'SCROLL', scrollTop: next })
    );

    return () =>
      h(
        'header',
        {
          'data-scope': 'sticky-header',
          'data-part': 'root',
          'data-elevated': snapshot.value.elevated ? 'true' : 'false',
        },
        slots.default?.()
      );
  },
});

export const MkPermissionStatusPill = defineComponent({
  name: 'MkPermissionStatusPill',
  props: {
    capability: { type: String, required: true },
    state: { type: String as PropType<VuePermissionState>, default: 'unavailable' },
  },
  setup(props) {
    return () =>
      h(
        'span',
        { 'data-scope': 'permission-pill', 'data-part': 'root', 'data-state': props.state },
        `${props.capability}: ${STATE_LABEL[props.state]}`
      );
  },
});
