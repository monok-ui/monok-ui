import { defineComponent, h } from 'vue';
import { formatChordDisplay, truncateMiddle } from '@monok-ui/core';

export const MkTruncatedIdText = defineComponent({
  name: 'MkTruncatedIdText',
  props: {
    value: { type: String, required: true },
    headChars: { type: Number, default: 6 },
    tailChars: { type: Number, default: 4 },
  },
  setup(props) {
    return () =>
      h(
        'span',
        { 'data-scope': 'truncated-id', 'data-part': 'root', title: props.value },
        truncateMiddle(props.value, props.headChars, props.tailChars)
      );
  },
});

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
