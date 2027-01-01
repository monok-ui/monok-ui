import { defineComponent, h, type PropType, type VNode } from 'vue';
import type { FloatingAlign, FloatingSide } from '@monok-ui/core';
import {
  Portal as AdapterPortal,
  renderTrigger as adapterRenderTrigger,
  type ElementSlot,
} from '@monok-ui/adapters/vue';
import { partClass, useTheme } from './theme.js';

export const sideProp = {
  type: String as PropType<FloatingSide>,
} as const;
export const alignProp = {
  type: String as PropType<FloatingAlign>,
} as const;

/** Renders into `document.body` with the style's prefix class and active theme attributes. */
export const Portal = defineComponent({
  name: 'Portal',
  props: { exemptFromInert: { type: Boolean, default: false } },
  setup(props, { slots }) {
    const theme = useTheme();
    return () =>
      h(
        AdapterPortal,
        {
          exemptFromInert: props.exemptFromInert,
          attributes: {
            class: 'mk-glass',
            'data-mode': theme.value.mode,
            'data-preset': theme.value.preset,
            'data-mk-portal': '',
          },
        },
        slots.default
      );
  },
});

export function renderTrigger(
  nodes: VNode[] | undefined,
  scope: string,
  own: Record<string, unknown>,
  target: ElementSlot
): VNode {
  const theme = useTheme();
  return adapterRenderTrigger(nodes, own, target, {
    'data-scope': scope,
    'data-part': 'trigger',
    class: 'mk-glass ' + partClass(scope, 'trigger'),
    ...(theme.value.mode ? { 'data-mode': theme.value.mode } : {}),
    ...(theme.value.preset ? { 'data-preset': theme.value.preset } : {}),
  });
}
