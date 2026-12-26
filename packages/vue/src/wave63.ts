import { defineComponent, h } from 'vue';
import { formatDurationMs, resolveSafeRedirect } from '@monok-ui/core';

export const MkDurationBadge = defineComponent({
  name: 'MkDurationBadge',
  props: {
    ms: { type: Number, required: true },
    maxUnits: { type: Number, default: 2 },
    compact: { type: Boolean, default: true },
  },
  setup(props) {
    return () => {
      const safeTotal = Number.isFinite(props.ms) ? Math.max(0, Math.floor(Math.abs(props.ms))) : 0;
      const text = formatDurationMs(props.ms, { maxUnits: props.maxUnits, compact: props.compact });
      return h(
        'span',
        {
          'data-scope': 'duration-badge',
          'data-part': 'root',
          title: `${safeTotal.toLocaleString()} ms`,
          'aria-label': `${text} (${safeTotal} milliseconds)`,
        },
        text
      );
    };
  },
});

export const MkSafeRedirectLink = defineComponent({
  name: 'MkSafeRedirectLink',
  props: {
    to: { type: String, default: undefined },
    fallback: { type: String, default: '/' },
  },
  setup(props, { slots }) {
    return () =>
      h(
        'a',
        { 'data-scope': 'safe-link', 'data-part': 'root', href: resolveSafeRedirect(props.to, props.fallback) },
        slots.default?.()
      );
  },
});
