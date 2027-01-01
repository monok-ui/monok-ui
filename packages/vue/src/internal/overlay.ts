import { computed, defineComponent, h, onMounted, ref, type PropType, type VNode } from 'vue';
import type { FloatingAlign, FloatingSide } from '@monok-ui/core';
import {
  Portal as AdapterPortal,
  renderTrigger as adapterRenderTrigger,
  type ElementSlot,
} from '@monok-ui/adapters/vue';
import { useDesignScope } from '../provider.js';

export const sideProp = {
  type: String as PropType<FloatingSide>,
} as const;
export const alignProp = {
  type: String as PropType<FloatingAlign>,
} as const;

/** Renders into `document.body` while keeping the theme of the place it was opened from. */
export const Portal = defineComponent({
  name: 'MonokPortal',
  props: { exemptFromInert: { type: Boolean, default: false } },
  setup(props, { slots }) {
    const provided = useDesignScope();
    const mounted = ref(false);
    onMounted(() => {
      mounted.value = true;
    });
    const scope = computed(() => {
      if (provided) return provided.value;
      // Without a provider, popups follow the attributes on `<html>` or `<body>`.
      if (mounted.value && document.body.closest('[data-mk-design]')) return null;
      return { design: 'solid', preset: 'crisp', mode: 'light' };
    });
    return () =>
      h(
        AdapterPortal,
        {
          exemptFromInert: props.exemptFromInert,
          attributes: {
            'data-mk-portal': '',
            'data-mk-design': scope.value?.design,
            'data-mk-preset': scope.value?.preset,
            'data-mk-mode': scope.value?.mode,
          },
        },
        slots.default
      );
  },
});

/**
 * Turns the caller's own button into the trigger instead of wrapping it in a second one.
 * Plain text and non-interactive elements get a real `<button>` around them.
 */
export function renderTrigger(
  nodes: VNode[] | undefined,
  scope: string,
  own: Record<string, unknown>,
  target: ElementSlot
): VNode {
  return adapterRenderTrigger(nodes, own, target, { 'data-scope': scope, 'data-part': 'trigger' });
}
