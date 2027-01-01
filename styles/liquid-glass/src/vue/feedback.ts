import { computed, defineComponent, h, mergeProps, onBeforeUnmount, onMounted, onUpdated, ref, shallowRef, type PropType, } from 'vue';
import type { PullRefreshSnapshot } from '@monok-ui/core';
import { createNotificationControl, createPageControlController, createPullToRefreshControl } from '@monok-ui/dom';
import { toPartProps, partClass, useTheme } from './theme.js';
import { Spinner } from './display.js';
import { useMessages, useTranslator } from './theme.js';
import { Portal } from '@monok-ui/adapters/vue';
import { isShown, slotOr } from './render.js';

/* PageControl */

/**
 * @event update:page - Another page was chosen. Receives its index, counted from 0.
 */
export const PageControl = defineComponent({
  name: 'PageControl',
  inheritAttrs: false,
  props: {
    /** Total number of pages represented by the dots. */
    count: { type: Number, required: true },
    /** Controlled active page index (0-based). Use with `v-model:page`. */
    page: { type: Number, default: undefined },
    /** Initial active page index when uncontrolled (0-based). */
    defaultPage: { type: Number, default: 0 },
    /** Accessible name for the slider. Defaults to the built-in pagination label. */
    ariaLabel: { type: String, default: undefined },
  },
  emits: ['update:page'],
  setup(props, { attrs, emit }) {
    const __mkTheme = useTheme();
    const translator = useTranslator();
    const ownPage = ref(props.defaultPage);
    const rootRef = shallowRef<HTMLElement | null>(null);

    const safeCount = computed(() => Math.max(0, Math.floor(Number.isFinite(props.count) ? props.count : 0)));
    const activePage = computed(() => {
      const raw = props.page !== undefined ? props.page : ownPage.value;
      return safeCount.value === 0 ? 0 : Math.min(safeCount.value - 1, Math.max(0, Math.floor(raw)));
    });

    const controller = createPageControlController({
      onPageChange: (next) => {
        if (props.page === undefined) ownPage.value = next;
        emit('update:page', next);
      },
    });

    onMounted(() => controller.setElement(rootRef.value));
    onUpdated(() => controller.setElement(rootRef.value));

    return () => {
      const { messages, t } = translator();
      const { 'aria-label': attrLabel, ...rest } = attrs as Record<string, unknown>;
      const valueText =
        safeCount.value > 0
          ? t('pageIndicator', { page: activePage.value + 1, pageCount: safeCount.value })
          : '';
      const parts = controller.connect({
        count: safeCount.value,
        page: activePage.value,
        label: props.ariaLabel ?? (attrLabel as string | undefined) ?? messages.paginationLabel,
        valueText,
        onPageChange: (next) => {
          if (props.page === undefined) ownPage.value = next;
          emit('update:page', next);
        },
      });

      return h('div', mergeProps(toPartProps(parts.root, __mkTheme.value), rest, { ref: rootRef }), [
        h(
          'div',
          toPartProps(parts.track),
          parts.dots.map((info) => h('span', { key: info.index, ...toPartProps(parts.getDot(info)) }))
        ),
      ]);
    };
  },
});

/* PullToRefresh */

/**
 * @slot default - Scrollable content wrapped by the control.
 */
export const PullToRefresh = defineComponent({
  name: 'PullToRefresh',
  inheritAttrs: false,
  props: {
    /** Async callback invoked when a pull crosses the threshold or the refresh button is activated. */
    onRefresh: {
      type: Function as PropType<() => void | Promise<void>>,
      required: true,
    },
    /** Disables pulling and the keyboard refresh button. */
    disabled: { type: Boolean, default: false },
  },
  setup(props, { attrs, slots }) {
    const __mkTheme = useTheme();
    const messages = useMessages();
    const rootRef = shallowRef<HTMLElement | null>(null);
    const contentRef = shallowRef<HTMLElement | null>(null);
    const indicatorRef = shallowRef<HTMLElement | null>(null);

    const snapshot = ref<PullRefreshSnapshot>({
      phase: 'idle',
      distancePx: 0,
      progress: 0,
      armed: false,
      refreshing: false,
    });

    const control = createPullToRefreshControl({
      onRefresh: () => props.onRefresh(),
      onSnapshot: (next) => {
        snapshot.value = next;
      },
    });

    const syncDom = () => {
      control.setDisabled(props.disabled);
      control.setElements({
        root: rootRef.value,
        content: contentRef.value,
        indicator: indicatorRef.value,
      });
    };

    onMounted(syncDom);
    onUpdated(syncDom);
    onBeforeUnmount(() => control.destroy());

    return () => {
      const parts = control.connect(snapshot.value, { disabled: props.disabled });
      return h('div', mergeProps(toPartProps(parts.root, __mkTheme.value), attrs, { ref: rootRef }), [
        h('button', toPartProps(parts.refreshButton), messages().refresh),
        h('div', toPartProps(parts.announcement), snapshot.value.refreshing ? messages().loading : ''),
        h('div', { ...toPartProps(parts.indicator), ref: indicatorRef }, [
          h(Spinner, { label: messages().loading }),
        ]),
        h('div', { ...toPartProps(parts.content), ref: contentRef }, slots.default?.()),
      ]);
    };
  },
});

/* Notification */

/**
 * @event update:open - The notification timed out or was dismissed by swiping up. Always sends `false`.
 * @slot icon - Icon at the start of the banner.
 * @slot title - Headline, in place of the `title` prop.
 * @slot time - Small timestamp at the end of the title row, in place of the `time` prop.
 * @slot description - Message under the title, in place of the `description` prop.
 */
export const Notification = defineComponent({
  name: 'Notification',
  inheritAttrs: false,
  props: {
    /** Controlled open state. Use with `v-model:open`. */
    open: { type: Boolean, default: undefined },
    /** Opens the notification on first render when uncontrolled. */
    defaultOpen: { type: Boolean, default: false },
    /** Short headline text in the banner. */
    title: { type: String, default: undefined },
    /** Supporting message under the title. */
    description: { type: String, default: undefined },
    /** Small timestamp label at the end of the title row. */
    time: { type: String, default: undefined },
    /** Makes the banner interactive as a button when provided. */
    onPress: {
      type: Function as PropType<() => void>,
      default: undefined,
    },
    /** Auto-dismiss delay in milliseconds; `0` keeps the banner visible. */
    durationMs: { type: Number, default: 4000 },
  },
  emits: ['update:open'],
  setup(props, { attrs, emit, slots }) {
    const __mkTheme = useTheme();
    const messages = useMessages();
    const ownOpen = ref(props.defaultOpen);
    const isOpen = computed(() => (props.open !== undefined ? props.open : ownOpen.value));
    const rootRef = shallowRef<HTMLElement | null>(null);

    const control = createNotificationControl({
      onOpenChange: (next) => {
        if (props.open === undefined) ownOpen.value = next;
        emit('update:open', next);
      },
      onPress: () => props.onPress?.(),
    });

    const syncDom = () => {
      control.setElement(rootRef.value);
      control.sync(isOpen.value, props.durationMs);
    };

    onMounted(syncDom);
    onUpdated(syncDom);
    onBeforeUnmount(() => control.destroy());

    return () => {
      if (!isOpen.value) return null;
      const iconNodes = slots.icon?.();
      const titleNode = slotOr(slots.title, props.title);
      const timeNode = slotOr(slots.time, props.time);
      const descriptionNode = slotOr(slots.description, props.description);
      const hasHeader = isShown(titleNode) || isShown(timeNode);
      const hasPress = Boolean(props.onPress);

      const parts = control.connect({
        open: isOpen.value,
        durationMs: props.durationMs,
        hasPress,
        closeLabel: messages().close,
      });

      return h(Portal, { exemptFromInert: true }, () => [
        h('div', mergeProps(toPartProps(parts.root, __mkTheme.value), attrs, { ref: rootRef }), [
          h(hasPress ? 'button' : 'div', toPartProps(parts.body), [
            isShown(iconNodes) ? h('span', toPartProps(parts.icon), iconNodes) : null,
            h('span', toPartProps(parts.content), [
              hasHeader
                ? h('span', toPartProps(parts.header), [
                    isShown(titleNode) ? h('span', toPartProps(parts.title), [titleNode]) : null,
                    isShown(timeNode) ? h('span', toPartProps(parts.time), [timeNode]) : null,
                  ])
                : null,
              isShown(descriptionNode)
                ? h('span', toPartProps(parts.description), [descriptionNode])
                : null,
            ]),
          ]),
        ]),
      ]);
    };
  },
});
