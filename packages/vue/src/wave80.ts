import { defineComponent, h, type PropType } from 'vue';
import { formatObjectPosition, type FocalPoint } from '@monok-ui/core';

export const MkFocalFrame = defineComponent({
  name: 'MkFocalFrame',
  props: {
    focal: { type: Object as PropType<FocalPoint>, default: () => ({ x: 0.5, y: 0.5 }) },
    aspectRatio: { type: String, default: '16 / 9' },
  },
  setup(props, { slots }) {
    return () => {
      const pos = formatObjectPosition(props.focal);
      return h(
        'div',
        {
          'data-scope': 'aspect-crop',
          'data-part': 'root',
          'data-object-position': pos,
          style: { aspectRatio: props.aspectRatio },
        },
        slots.default?.(),
      );
    };
  },
});
