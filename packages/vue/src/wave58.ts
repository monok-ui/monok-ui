import { defineComponent, h } from 'vue';
import { formatChordDisplay } from '@monok-ui/core';

export const MkShortcutChordBadge = defineComponent({
  name: 'MkShortcutChordBadge',
  props: {
    chord: { type: String, required: true },
    isMac: { type: Boolean, default: true },
  },
  setup(props) {
    return () =>
      h(
        'kbd',
        { 'data-scope': 'shortcut-chord', 'data-part': 'root' },
        formatChordDisplay(props.chord, props.isMac)
      );
  },
});
