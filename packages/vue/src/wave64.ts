import { defineComponent, h } from 'vue';
import { extractInitials, pickAvatarToneIndex } from '@monok-ui/core';

export const MkInitialsChip = defineComponent({
  name: 'MkInitialsChip',
  props: {
    name: { type: String, required: true },
    buckets: { type: Number, default: 6 },
  },
  setup(props) {
    return () =>
      h(
        'span',
        {
          'data-scope': 'initials-chip',
          'data-part': 'root',
          'data-tone': pickAvatarToneIndex(props.name, props.buckets),
          'aria-label': props.name,
        },
        extractInitials(props.name)
      );
  },
});
