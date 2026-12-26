import { defineComponent, h, type PropType } from 'vue';
import {
  resolveSeparatorSemantics,
  type SeparatorOrientation,
} from '@monok-ui/core';

export const MkSeparator = defineComponent({
  name: 'MkSeparator',
  props: {
    orientation: { type: String as PropType<SeparatorOrientation>, default: 'horizontal' },
    decorative: { type: Boolean, default: false },
  },
  setup(props) {
    return () => {
      const sem = resolveSeparatorSemantics({
        orientation: props.orientation,
        decorative: props.decorative,
      });
      return h('div', {
        role: sem.role,
        'aria-orientation': sem.ariaOrientation,
        'data-scope': 'separator',
        'data-part': 'root',
        'data-orientation': sem.orientation,
        'data-decorative': sem.decorative ? 'true' : 'false',
      });
    };
  },
});
