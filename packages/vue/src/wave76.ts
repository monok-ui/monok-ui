import { defineComponent, h, type PropType } from 'vue';
import {
  formatKbdChord,
  getPaginationLinks,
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

export const MkLinkRelBadge = defineComponent({
  name: 'MkLinkRelBadge',
  props: {
    header: { type: String, required: true },
    rel: { type: String as PropType<'next' | 'prev' | 'first' | 'last'>, default: 'next' },
  },
  setup(props) {
    return () => {
      const target = getPaginationLinks(props.header)[props.rel];
      return h(
        'span',
        {
          'data-scope': 'link-header',
          'data-part': 'root',
          'data-rel': props.rel,
          'data-present': target ? 'true' : 'false',
        },
        target ? `${props.rel}: ${target}` : `${props.rel}: none`,
      );
    };
  },
});
