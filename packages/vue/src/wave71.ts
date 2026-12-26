import { defineComponent, h, type PropType } from 'vue';
import { createDrawerModeMachine, type OverlayModality } from '@monok-ui/core';
import { useMachine } from './use-machine.js';

export const MkResponsiveOverlayFrame = defineComponent({
  name: 'MkResponsiveOverlayFrame',
  props: {
    open: { type: Boolean, required: true },
    viewportWidth: { type: Number, required: true },
    breakpointPx: { type: Number, default: 768 },
    modality: { type: String as PropType<OverlayModality>, default: 'modal' },
    reducedMotion: { type: Boolean, default: false },
    title: { type: String, required: true },
  },
  setup(props, { slots }) {
    const { snapshot } = useMachine(
      () =>
        createDrawerModeMachine({
          open: props.open,
          viewportWidth: props.viewportWidth,
          breakpointPx: props.breakpointPx,
          modality: props.modality,
          reducedMotion: props.reducedMotion,
        }),
      () => ({
        open: props.open,
        viewportWidth: props.viewportWidth,
        breakpointPx: props.breakpointPx,
        modality: props.modality,
        reducedMotion: props.reducedMotion,
      }),
    );

    return () => {
      const s = snapshot.value;
      if (!s.open) return null;
      return h(
        'div',
        {
          'data-scope': 'drawer-mode',
          'data-part': 'root',
          'data-presentation': s.presentation,
          'data-modality': s.modality,
          'data-animation': s.animationMode,
          role: 'dialog',
          'aria-modal': s.modality === 'modal' ? 'true' : undefined,
          'aria-label': props.title,
        },
        slots.default?.(),
      );
    };
  },
});
