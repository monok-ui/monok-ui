import { defineComponent, h, type PropType } from 'vue';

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
