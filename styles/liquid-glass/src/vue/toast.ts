import { defineComponent, h, onBeforeUnmount, onMounted, shallowRef, watch, type PropType } from 'vue';
import type { ToastQueueEvent, ToastQueueSnapshot } from '@monok-ui/core';
import { createToasterControl, EMPTY_TOAST_SNAPSHOT, getToastAction, getToastQueue, type ToastAction, type ToastPosition } from '@monok-ui/dom';
import { toPartProps, partClass, useTheme } from './theme.js';
import { useMessages } from './theme.js';
import { createElementSlot, elementRef } from '@monok-ui/adapters/vue';
import { Portal } from './overlay.js';
import { closeIcon } from './render.js';

export { toast } from '@monok-ui/dom';
export type { ToastAction, ToastOptions, ToastPosition, ToastPromiseMessages } from '@monok-ui/dom';

export const ToastViewport = defineComponent({
  name: 'ToastViewport',
  props: {
    snapshot: { type: Object as PropType<ToastQueueSnapshot>, required: true },
    send: { type: Function as PropType<(event: ToastQueueEvent) => void>, required: true },
    /** Corner or edge the toasts stack from. */
    position: { type: String as PropType<ToastPosition>, default: 'bottom-end' },
    /** Keeps the live region in the page while it is empty, so the first toast is announced. */
    keepMounted: { type: Boolean, default: false },
    getAction: {
      type: Function as PropType<(id: string) => ToastAction | undefined>,
      default: undefined,
    },
  },
  setup(props) {
    const viewport = createElementSlot();
    const messages = useMessages();
    const control = createToasterControl({
      send: (event) => props.send(event),
      getViewport: () => viewport.value,
    });
    let stop = () => {};
    onMounted(() => {
      stop = control.bind();
    });
    onBeforeUnmount(() => stop());

    return () => {
      if (props.snapshot.items.length === 0 && !props.keepMounted) return null;
      const parts = control.connect(props.snapshot, {
        position: props.position,
        label: messages().notifications,
        dismissLabel: messages().dismiss,
      });
      return h(
        'div',
        { ...toPartProps(parts.viewport), ref: elementRef(viewport) },
        props.snapshot.items.map((item, index) => {
          const action = props.getAction?.(item.id);
          return h('div', { key: item.id, ...toPartProps(parts.getItem(item, index)) }, [
            h('div', toPartProps(parts.text), [
              h('strong', item.count > 1 ? `${item.title} (${item.count})` : item.title),
              item.description ? h('span', item.description) : null,
            ]),
            action
              ? h('button', toPartProps(parts.getActionTrigger(item.id, action)), action.label)
              : null,
            h('button', toPartProps(parts.getDismissTrigger(item.id)), [closeIcon()]),
          ]);
        })
      );
    };
  },
});

export const Toaster = defineComponent({
  name: 'Toaster',
  props: {
    /** Corner or edge the toasts stack from. */
    position: { type: String as PropType<ToastPosition>, default: 'bottom-end' },
    /** Most toasts kept on screen. Older ones are dropped. */
    maxVisible: { type: Number, default: 3 },
    /** Default time on screen, in milliseconds. */
    durationMs: { type: Number, default: 4000 },
  },
  setup(props) {
    const snapshot = shallowRef(EMPTY_TOAST_SNAPSHOT);
    let stop = () => {};
    onMounted(() => {
      const queue = getToastQueue();
      snapshot.value = queue.getSnapshot();
      stop = queue.subscribe((next) => {
        snapshot.value = next;
      });
      watch(
        () => [props.maxVisible, props.durationMs] as const,
        ([maxVisible, defaultDurationMs]) => queue.patchProps({ maxVisible, defaultDurationMs }),
        { immediate: true }
      );
    });
    onBeforeUnmount(() => stop());
    return () =>
      h(Portal, { exemptFromInert: true }, () => [
        h(ToastViewport, {
          keepMounted: true,
          snapshot: snapshot.value,
          send: (event: ToastQueueEvent) => getToastQueue().send(event),
          position: props.position,
          getAction: getToastAction,
        }),
      ]);
  },
});
