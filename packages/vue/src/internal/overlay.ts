import {
  cloneVNode,
  computed,
  defineComponent,
  h,
  mergeProps,
  onMounted,
  ref,
  shallowRef,
  Teleport,
  Text,
  watch,
  type ComponentPublicInstance,
  type PropType,
  type ShallowRef,
  type VNode,
} from 'vue';
import type { DialogEvent, DialogSnapshot, FloatingAlign, FloatingSide } from '@monok-ui/core';
import {
  bindFloating,
  finishDialogPhase,
  getOverlayManager,
  OVERLAY_POLICY,
  type FloatingPoint,
  type OverlayDismissReason,
} from '@monok-ui/dom';
import { useDesignScope } from '../provider.js';
import { singleElement } from './render.js';

export { FLOATING_STYLE } from '@monok-ui/dom';

export type ElementSlot = ShallowRef<HTMLElement | null>;

/** A template ref that also accepts components, resolving to their root element. */
export function elementRef(target: ElementSlot) {
  return (node: Element | ComponentPublicInstance | null) => {
    const element = node && '$el' in node ? (node.$el as unknown) : node;
    target.value = element instanceof HTMLElement ? element : null;
  };
}

export const sideProp = {
  type: String as PropType<FloatingSide>,
} as const;
export const alignProp = {
  type: String as PropType<FloatingAlign>,
} as const;

/** Positions a mounted popup next to its anchor for as long as it is open. */
export function useFloating(options: {
  anchor: ElementSlot;
  floating: ElementSlot;
  placement: () => {
    side: FloatingSide;
    align: FloatingAlign;
    sideOffset: number;
    /** Opens here instead of next to the anchor. */
    point?: FloatingPoint;
  };
  matchWidth?: boolean;
}): void {
  watch(
    [
      () => options.anchor.value,
      () => options.floating.value,
      () => options.placement().side,
      () => options.placement().align,
      () => options.placement().sideOffset,
      () => options.placement().point,
    ] as const,
    ([anchor, floating, side, align, sideOffset, point], _previous, onCleanup) => {
      if (!anchor || !floating) return;
      onCleanup(
        bindFloating({ anchor, floating, side, align, sideOffset, point, matchWidth: options.matchWidth })
      );
    },
    { flush: 'post', immediate: true }
  );
}

/** Registers a mounted popup with the page-wide overlay stack for as long as it is open. */
export function useOverlayLayer(options: {
  id: string;
  kind: keyof typeof OVERLAY_POLICY;
  open: () => boolean;
  content: ElementSlot;
  anchor?: ElementSlot;
  initialFocus?: () => HTMLElement | null | undefined;
  closeOnEscape?: () => boolean;
  onRequestClose: (reason: OverlayDismissReason) => void;
}): void {
  const closeOnEscape = () => options.closeOnEscape?.() ?? true;
  // Separate getters: Vue runs a watcher on every update for one array, and for a shallow ref itself.
  watch(
    [options.open, () => options.content.value, closeOnEscape] as const,
    ([open, content, escape], _previous, onCleanup) => {
      if (!open || !content) return;
      onCleanup(
        getOverlayManager().register({
          ...OVERLAY_POLICY[options.kind],
          id: options.id,
          closeOnEscape: escape,
          contentEl: content,
          anchorEl: options.anchor?.value,
          returnFocusEl: options.anchor?.value,
          initialFocusEl: options.initialFocus?.(),
          onRequestClose: options.onRequestClose,
        })
      );
    },
    { flush: 'post', immediate: true }
  );
}

/** Keeps an animated dialog mounted until its closing animation has ended. */
export function useDialogPhase(
  content: ElementSlot,
  snapshot: () => DialogSnapshot,
  send: (event: DialogEvent) => void
): void {
  watch(
    [() => snapshot().phase, () => snapshot().transitionId, () => content.value],
    () => finishDialogPhase(content.value, snapshot(), send),
    { flush: 'post', immediate: true }
  );
}

const OUT_OF_FLOW = { position: 'absolute', top: '0', insetInlineStart: '0' };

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
      mounted.value
        ? h(Teleport, { to: 'body' }, [
            h(
              'div',
              {
                'data-mk-portal': '',
                'data-mk-overlay-exempt': props.exemptFromInert ? '' : undefined,
                'data-mk-design': scope.value?.design,
                'data-mk-preset': scope.value?.preset,
                'data-mk-mode': scope.value?.mode,
                style: OUT_OF_FLOW,
              },
              slots.default?.()
            ),
          ])
        : null;
  },
});

const INTERACTIVE_TAGS = new Set(['button', 'a', 'input', 'summary']);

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
  const element = singleElement(nodes);
  const usable =
    element !== null &&
    element.type !== Text &&
    (typeof element.type !== 'string' || INTERACTIVE_TAGS.has(element.type));
  const setRef = { ref: elementRef(target) };
  if (usable) {
    // The caller's attributes, such as an id, win over the ones the trigger brings.
    const { class: _class, style: _style, ...given } = element.props ?? {};
    const attributes = Object.fromEntries(
      Object.entries(own).filter(([key]) => /^on[A-Z]/.test(key) || !(key in given))
    );
    return cloneVNode(element, mergeProps(attributes, setRef), true);
  }
  return h(
    'button',
    { type: 'button', 'data-scope': scope, 'data-part': 'trigger', ...own, ...setRef },
    nodes
  );
}

export function createElementSlot(): ElementSlot {
  return shallowRef<HTMLElement | null>(null);
}
