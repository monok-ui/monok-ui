import { defineComponent, h, mergeProps, type PropType } from 'vue';
import type { GlowTileMode, GlowTileTone } from '../shared/theme.js';

export type { GlowTileMode, GlowTileTone };

/**
 * An icon button lit in its own color. Pass `aria-pressed` to use it as a toggle.
 * @slot default - The icon, an `svg`.
 */
export const GlowTile = defineComponent({
  name: 'GlowTile',
  inheritAttrs: false,
  props: {
    /** Name of the action, for screen readers. */
    label: { type: String, required: true },
    /** Color of the light: any CSS color. Follows the tone when left out. */
    glow: { type: String, default: undefined },
    /** Fixes light or dark mode. Follows the system color scheme when left out. */
    mode: { type: String as PropType<GlowTileMode>, default: undefined },
    /** Preset color of the light. Defaults to `azure`. */
    tone: { type: String as PropType<GlowTileTone>, default: 'azure' },
    /** Button type attribute. */
    type: { type: String as PropType<'button' | 'submit' | 'reset'>, default: 'button' },
  },
  setup(props, { attrs, slots }) {
    return () => {
      const { style, class: cls, ...rest } = attrs;
      return h(
        'button',
        mergeProps(rest, {
          type: props.type,
          'aria-label': props.label,
          'data-mode': props.mode,
          'data-tone': props.tone,
          class: ['mk-glow-tile', cls],
          style: props.glow ? [{ '--mk-glow-tile-light': props.glow }, style as never] : style,
        }),
        slots.default?.()
      );
    };
  },
});
