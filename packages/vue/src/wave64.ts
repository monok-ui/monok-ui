import { defineComponent, h } from 'vue';
import { extractInitials, pickAvatarToneIndex, validateEnvKey } from '@monok-ui/core';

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

export const MkEnvKeyStatusBadge = defineComponent({
  name: 'MkEnvKeyStatusBadge',
  props: {
    envKey: { type: String, required: true },
  },
  setup(props) {
    return () => {
      const check = validateEnvKey(props.envKey);
      const state = !check.isValid ? 'invalid' : check.isRisky ? 'risky' : 'valid';
      const suffix = !check.isValid ? ` (${check.reason})` : check.isRisky ? ' (risky)' : '';
      return h(
        'span',
        { 'data-scope': 'env-key-badge', 'data-part': 'root', 'data-state': state },
        `${check.normalizedKey || '(empty)'}${suffix}`
      );
    };
  },
});
