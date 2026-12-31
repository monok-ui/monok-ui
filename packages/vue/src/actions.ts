import {
  computed,
  defineComponent,
  h,
  mergeProps,
  onBeforeUnmount,
  onMounted,
  onUpdated,
  ref,
  shallowRef,
  Text,
  Fragment,
  type PropType,
  type SlotsType,
  type VNode,
  type VNodeChild,
} from 'vue';
import type { DialogDismissReason } from '@monok-ui/core';
import {
  connectActionSheet,
  connectChip,
  createSwipeActionsControl,
  toVueProps,
  type ActionSheetItemRef,
  type SwipeActionRef,
  type SwipeActionsOpen,
  type SwipeActionsSide,
} from '@monok-ui/dom';
import { useMessages, useTranslator } from './i18n.js';
import { closeIcon, isShown } from './internal/render.js';
import { MkDialog } from './popups.js';

export type { ActionSheetItemRef, SwipeActionsOpen, SwipeActionsSide };

function extractText(nodes: VNode[] | undefined): string {
  if (!nodes) return '';
  let out = '';
  for (const node of nodes) {
    if (node.type === Text && typeof node.children === 'string') out += node.children;
    else if (node.type === Fragment && Array.isArray(node.children)) {
      out += extractText(node.children as VNode[]);
    } else if (typeof node.children === 'string') out += node.children;
  }
  return out.trim();
}

/* Chip */

/**
 * @slot default - Label of the chip, in place of the `label` prop.
 * @slot icon - Icon before the label.
 */
export const MkChip = defineComponent({
  name: 'MkChip',
  inheritAttrs: false,
  props: {
    /** Optional label text when not using the default slot. */
    label: { type: String, default: undefined },
    /** Whether the chip is currently selected. */
    selected: { type: Boolean, default: false },
    /** Enables toggle button mode (`aria-pressed`) and runs with the next selected state. */
    onSelectedChange: {
      type: Function as PropType<(selected: boolean) => void>,
      default: undefined,
    },
    /** Adds a remove button and handles Backspace and Delete while focused. */
    onRemove: {
      type: Function as PropType<() => void>,
      default: undefined,
    },
    /** Disables toggling and removing the chip. */
    disabled: { type: Boolean, default: false },
  },
  slots: Object as SlotsType<{ default: void; icon: void }>,
  setup(props, { attrs, slots }) {
    const translator = useTranslator();

    return () => {
      const { t } = translator();
      const iconNodes = slots.icon?.();
      const contentNodes = slots.default?.() ?? (props.label !== undefined ? [props.label] : undefined);
      const hasIcon = isShown(iconNodes);
      const labelText = props.label ?? extractText(slots.default?.());
      const interactive = Boolean(props.onSelectedChange);
      const removable = Boolean(props.onRemove);

      const parts = connectChip({
        selected: props.selected,
        disabled: props.disabled,
        hasIcon,
        interactive,
        removable,
        removeLabel: removable ? t('removeItem', { label: labelText }).trim() : undefined,
        onToggle: props.onSelectedChange ? () => props.onSelectedChange?.(!props.selected) : undefined,
        onRemove: props.onRemove,
      });

      return h('span', mergeProps(toVueProps(parts.root), attrs), [
        h(interactive ? 'button' : 'span', toVueProps(parts.trigger), [
          hasIcon ? h('span', toVueProps(parts.icon), iconNodes) : null,
          h('span', toVueProps(parts.label), contentNodes),
        ]),
        removable ? h('button', toVueProps(parts.remove), [closeIcon()]) : null,
      ]);
    };
  },
});

/* SwipeActions */

export interface VueSwipeAction extends SwipeActionRef {
  /** Optional icon rendered inside the round action button. */
  icon?: VNodeChild | (() => VNodeChild);
}

/**
 * @event update:open - The row was opened to one side, or closed. Receives the side, or `null`.
 * @event openChange - Fires together with `update:open`, for use without `v-model:open`.
 * @slot default - Row content shown at rest.
 */
export const MkSwipeActions = defineComponent({
  name: 'MkSwipeActions',
  inheritAttrs: false,
  props: {
    /** Actions revealed when swiping toward the inline end. */
    leading: { type: Array as PropType<VueSwipeAction[]>, default: () => [] },
    /** Actions revealed when swiping toward the inline start. */
    trailing: { type: Array as PropType<VueSwipeAction[]>, default: () => [] },
    /** Runs the outermost action when swiped past 65% of the row width. */
    fullSwipe: { type: Boolean, default: true },
    /** Controlled open side (`'leading'`, `'trailing'`, or `null`). */
    open: {
      type: String as PropType<SwipeActionsOpen>,
      default: undefined,
    },
    /** Initial open side when uncontrolled. */
    defaultOpen: {
      type: String as PropType<SwipeActionsOpen>,
      default: null,
    },
  },
  emits: ['update:open', 'openChange'],
  setup(props, { attrs, emit, slots }) {
    const ownOpen = ref<SwipeActionsOpen>(props.defaultOpen);
    const currentOpen = computed<SwipeActionsOpen>(() =>
      props.open !== undefined ? props.open : ownOpen.value
    );

    const rootRef = shallowRef<HTMLElement | null>(null);
    const contentRef = shallowRef<HTMLElement | null>(null);
    const leadingRef = shallowRef<HTMLElement | null>(null);
    const trailingRef = shallowRef<HTMLElement | null>(null);

    const control = createSwipeActionsControl({
      onOpenChange: (next) => {
        if (props.open === undefined) ownOpen.value = next;
        emit('update:open', next);
        emit('openChange', next);
      },
    });

    const syncDom = () => {
      control.setElements({
        root: rootRef.value,
        content: contentRef.value,
        leading: leadingRef.value,
        trailing: trailingRef.value,
      });
      control.sync({
        leading: props.leading,
        trailing: props.trailing,
        open: currentOpen.value,
        fullSwipe: props.fullSwipe,
      });
    };

    onMounted(syncDom);
    onUpdated(syncDom);
    onBeforeUnmount(() => control.destroy());

    const renderButtons = (
      parts: ReturnType<typeof control.connect>,
      actions: VueSwipeAction[],
      side: SwipeActionsSide
    ) =>
      actions.map((action, index) => {
        const iconNode = typeof action.icon === 'function' ? action.icon() : action.icon;
        const hasIcon = isShown(iconNode);
        return h('button', { key: action.id, ...toVueProps(parts.getAction(action, side, index)) }, [
          hasIcon
            ? h('span', { 'data-scope': 'swipe-actions', 'data-part': 'icon', 'aria-hidden': 'true' }, [
                iconNode,
              ])
            : null,
          h('span', { 'data-scope': 'swipe-actions', 'data-part': 'label' }, action.label),
        ]);
      });

    return () => {
      const parts = control.connect({
        leading: props.leading,
        trailing: props.trailing,
        open: currentOpen.value,
        fullSwipe: props.fullSwipe,
      });

      return h('div', mergeProps(toVueProps(parts.root), attrs, { ref: rootRef }), [
        h('div', { ...toVueProps(parts.content), ref: contentRef }, slots.default?.()),
        props.leading.length > 0
          ? h('div', { ...toVueProps(parts.leadingActions), ref: leadingRef }, renderButtons(parts, props.leading, 'leading'))
          : null,
        props.trailing.length > 0
          ? h('div', { ...toVueProps(parts.trailingActions), ref: trailingRef }, renderButtons(parts, props.trailing, 'trailing'))
          : null,
      ]);
    };
  },
});

/* ActionSheet */

/**
 * @event select - An action was chosen. Fires after its own `onSelect`, with its `id`.
 * @event update:open - The action sheet opened or closed.
 * @event openChange - Fires together with `update:open`, with the reason for closing.
 * @slot trigger - Button that opens the action sheet. Text gets wrapped in a button.
 */
export const MkActionSheet = defineComponent({
  name: 'MkActionSheet',
  inheritAttrs: false,
  props: {
    /** Optional heading shown at the top of the panel. */
    title: { type: String, default: undefined },
    /** Optional supporting text shown under the title. */
    description: { type: String, default: undefined },
    /** Actions rendered as pill rows in the panel. */
    items: { type: Array as PropType<ActionSheetItemRef[]>, required: true },
    /** Label for the final cancel button. Defaults to the built-in cancel text. */
    cancelLabel: { type: String, default: undefined },
    /** Controlled open state. Use with `v-model:open`. */
    open: { type: Boolean, default: undefined },
    /** Opens the action sheet on first render. */
    defaultOpen: { type: Boolean, default: false },
  },
  emits: ['select', 'update:open', 'openChange'],
  slots: Object as SlotsType<{ trigger: void }>,
  setup(props, { attrs, emit, slots }) {
    const messages = useMessages();
    const ownOpen = ref(props.defaultOpen);
    const change = (open: boolean, reason?: DialogDismissReason) => {
      if (props.open === undefined) ownOpen.value = open;
      emit('update:open', open);
      emit('openChange', open, reason);
    };

    return () =>
      h(
        MkDialog,
        {
          ...attrs,
          title: props.title,
          description: props.description,
          open: props.open ?? ownOpen.value,
          presentation: 'sheet',
          presenceMode: 'animated',
          closeButton: false,
          closeOnBackdrop: true,
          closeOnEscape: true,
          'data-action-sheet': 'true',
          onOpenChange: change,
        },
        {
          ...(slots.trigger ? { trigger: slots.trigger } : {}),
          default: ({ close }: { close: () => void }) => {
            const parts = connectActionSheet({
              items: props.items,
              onSelect: (id) => emit('select', id),
              onClose: close,
            });
            return h('div', toVueProps(parts.list), [
              ...props.items.map((item) =>
                h('button', { key: item.id, ...toVueProps(parts.getItem(item)) }, item.label)
              ),
              h('button', toVueProps(parts.cancel), props.cancelLabel ?? messages().cancel),
            ]);
          },
        }
      );
  },
});
