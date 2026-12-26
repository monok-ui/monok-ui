import { defineComponent, h, type PropType } from 'vue';
import {
  formatKbdChord,
  type KbdPlatform,
} from '@monok-ui/core';

export const MkKbdHint = defineComponent({
  name: 'MkKbdHint',
  props: {
    chord: { type: String, required: true },
    platform: { type: String as PropType<KbdPlatform>, default: 'mac' },
  },
  setup(props) {
    return () => {
      const formatted = formatKbdChord(props.chord, props.platform);
      return h(
        'kbd',
        {
          'data-scope': 'kbd-chord',
          'data-part': 'root',
          'data-platform': props.platform,
          'aria-label': formatted.ariaLabel,
        },
        formatted.displayText,
      );
    };
  },
});
