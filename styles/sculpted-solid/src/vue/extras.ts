import { defineComponent, h, mergeProps, nextTick, onMounted, ref, shallowRef, useId, watch, type PropType, type SlotsType, type VNodeChild, } from 'vue';
import type { FloatingSide } from '@monok-ui/core';
import { bindEditMenuArea, bindEditMenuPosition, bindFabOutsidePress, bindListIndex, bindTip, buildListIndexEntries, computeEditMenuFitCount, connectEditMenu, connectFab, connectListIndex, connectTip, EDIT_MENU_MAX_WIDTH, FLOATING_STYLE, type EditMenuItemRef, type FabItemRef, type FabPosition, type ListIndexItem, type TipActionRef } from '@monok-ui/dom';
import { toPartProps, partClass, useTheme } from './theme.js';
import { useMessages } from './theme.js';
import { createElementSlot, elementRef } from '@monok-ui/adapters/vue';
import { Portal, renderTrigger, sideProp } from './overlay.js';
import { chevronRightIcon, closeIcon, isShown, plusIcon } from './render.js';
import { DropdownMenu, type VueMenuItem } from './popups.js';

/* Fab */

export type VueFabItem = FabItemRef;

/**
 * @event press - The button was pressed. Only fires without `items`.
 * @event update:open - The menu opened or closed.
 * @slot icon - Icon inside the main button. Defaults to a plus.
 * @slot item-icon - Icon inside the small button of an item.
 */
export const Fab = defineComponent({
  name: 'Fab',
  props: {
    /** Accessible name of the button; also shown beside the icon when `extended`. */
    label: { type: String, required: true },
    /** Shows the label beside the icon in a pill button. */
    extended: { type: Boolean, default: false },
    /** Smaller buttons opened above the FAB on press. Turns it into a menu button. */
    items: { type: Array as PropType<readonly VueFabItem[]>, default: undefined },
    /** Pins the button to the bottom of the viewport, or leaves it in flow when `null`. */
    position: { type: String as PropType<Exclude<FabPosition, null>>, default: undefined },
    /** Controlled open state. Use with `v-model:open`. */
    open: { type: Boolean, default: undefined },
    /** Initial open state when uncontrolled. */
    defaultOpen: { type: Boolean, default: false },
  },
  emits: ['press', 'update:open'],
  slots: Object as SlotsType<{ icon: void; 'item-icon': { item: VueFabItem } }>,
  setup(props, { emit, slots }) {
    const __mkTheme = useTheme();
    const id = useId();
    const root = ref<HTMLElement | null>(null);
    const trigger = ref<HTMLButtonElement | null>(null);
    const ownOpen = ref(props.defaultOpen);
    let pendingFocus: 'first' | 'last' | null = null;
    const setOpen = (next: boolean) => {
      if (props.open === undefined) ownOpen.value = next;
      emit('update:open', next);
      if (next && pendingFocus) {
        const focus = pendingFocus;
        pendingFocus = null;
        void nextTick(() => {
          const menuItems = [...(root.value?.querySelectorAll<HTMLElement>('[data-scope="fab"][data-part="item"]:not(:disabled)') ?? [])];
          (focus === 'first' ? menuItems[0] : menuItems[menuItems.length - 1])?.focus();
        });
      }
    };
    const isOpen = () => Boolean(props.items && props.items.length > 0 && (props.open ?? ownOpen.value));

    onMounted(() => {
      watch(
        isOpen,
        (open, _prev, onCleanup) => {
          if (open && root.value) onCleanup(bindFabOutsidePress(root.value, () => setOpen(false)));
        },
        { immediate: true, flush: 'post' }
      );
    });

    return () => {
      const hasItems = Boolean(props.items && props.items.length > 0);
      const open = hasItems && (props.open ?? ownOpen.value);
      const parts = connectFab(
        {
          id,
          label: props.label,
          extended: props.extended,
          open,
          hasItems,
          position: props.position ?? null,
        },
        {
          onToggle: (focus?: 'first' | 'last') => {
            if (!open && focus) pendingFocus = focus;
            setOpen(!open);
          },
          onClose: () => setOpen(false),
          onPress: () => emit('press'),
          focusTrigger: () => trigger.value?.focus(),
        }
      );
      const icon = slots.icon?.() as VNodeChild;
      return h('div', { ...toPartProps(parts.root, __mkTheme.value), ref: root }, [
        h('button', { ...toPartProps(parts.trigger, __mkTheme.value), ref: trigger }, [
          h('span', toPartProps(parts.icon), [isShown(icon) ? icon : plusIcon()]),
          props.extended ? h('span', toPartProps(parts.label), props.label) : null,
        ]),
        open && props.items
          ? h(
              'div',
              toPartProps(parts.menu),
              props.items.map((item, index) =>
                h(
                  'button',
                  {
                    key: item.id,
                    ...toPartProps(parts.getItem(item, index, () => item.onSelect?.())),
                    style: { '--mk-solid-fab-index': index },
                  },
                  [
                    h('span', toPartProps(parts.itemLabel), item.label),
                    h('span', toPartProps(parts.itemIcon), [slots['item-icon']?.({ item })]),
                  ]
                )
              )
            )
          : null,
      ]);
    };
  },
});

/* Tip */

export type VueTipAction = TipActionRef;

/**
 * @event update:open - The tip opened or closed.
 * @slot target - Element to point at. A click toggles the tip. Not shown with a `target` prop or `inline`.
 * @slot icon - Icon before the text.
 */
export const Tip = defineComponent({
  name: 'Tip',
  inheritAttrs: false,
  props: {
    /** Element the tip points at when not using the `target` slot. */
    target: { type: Object as PropType<HTMLElement | null>, default: undefined },
    /** Short heading of the hint. */
    title: { type: String, default: undefined },
    /** Supporting explanation text. */
    description: { type: String, default: undefined },
    /** Action buttons shown below the text. */
    actions: { type: Array as PropType<readonly VueTipAction[]>, default: undefined },
    /** Controlled open state. Use with `v-model:open`. */
    open: { type: Boolean, default: undefined },
    /** Initial open state when uncontrolled. Defaults to `true`. */
    defaultOpen: { type: Boolean, default: true },
    /** Preferred side relative to the target. Flips when space runs out. */
    side: { ...sideProp, default: 'bottom' },
    /** Renders as a plain card inside the page instead of floating with an arrow. */
    inline: { type: Boolean, default: false },
  },
  emits: ['update:open'],
  slots: Object as SlotsType<{ target: void; icon: void }>,
  setup(props, { attrs, emit, slots }) {
    const __mkTheme = useTheme();
    const generatedId = useId();
    const id = (attrs.id as string | undefined) ?? generatedId;
    const messages = useMessages();
    const slotAnchor = createElementSlot();
    const panel = createElementSlot();
    const ownOpen = ref(props.defaultOpen);
    const setOpen = (next: boolean) => {
      if (props.open === undefined) ownOpen.value = next;
      emit('update:open', next);
    };
    const isOpen = () => props.open ?? ownOpen.value;

    watch(
      [
        () => props.inline,
        isOpen,
        () => props.target,
        () => slotAnchor.value,
        () => panel.value,
        () => props.side,
      ] as const,
      ([inline, open, target, anchor, el, side], _prev, onCleanup) => {
        const resolved = target ?? anchor;
        if (inline || !open || !resolved || !el) return;
        onCleanup(bindTip({ anchor: resolved, panel: el, side, onEscape: () => setOpen(false) }));
      },
      { flush: 'post', immediate: true }
    );

    return () => {
      const open = isOpen();
      const parts = connectTip(
        {
          id,
          title: props.title,
          closeLabel: messages().close,
          inline: props.inline,
          actionCount: props.actions?.length ?? 0,
        },
        () => setOpen(false)
      );
      const icon = slots.icon?.() as VNodeChild;
      const panelNode = open
        ? h(
            'div',
            mergeProps(toPartProps(parts.panel), attrs, {
              ref: elementRef(panel),
              style: props.inline ? undefined : FLOATING_STYLE,
            }),
            [
              !props.inline ? // monok-graphic: rounded balloon outline with arrow for Tip
                    h('svg', toPartProps(parts.frame), [h('path')]) : null,
              h('div', toPartProps(parts.body), [
                isShown(icon) ? h('span', toPartProps(parts.icon), [icon]) : null,
                h('div', toPartProps(parts.text), [
                  props.title ? h('div', toPartProps(parts.title), props.title) : null,
                  props.description ? h('div', toPartProps(parts.description), props.description) : null,
                ]),
              ]),
              h('button', toPartProps(parts.close), [
                h('span', { 'data-scope': 'tip', 'data-part': 'close-circle', class: 'mk-solid-tip-close-circle', 'aria-hidden': 'true' }, [closeIcon()]),
              ]),
              props.actions && props.actions.length > 0
                ? h(
                    'div',
                    toPartProps(parts.actions),
                    props.actions.map((action) =>
                      h(
                        'button',
                        { key: action.id, ...toPartProps(parts.getAction(action, () => action.onSelect?.())) },
                        action.label
                      )
                    )
                  )
                : null,
            ]
          )
        : null;

      if (props.inline) return panelNode;
      const targetNodes = slots.target?.();
      return [
        !props.target && isShown(targetNodes)
          ? renderTrigger(targetNodes, 'tip', { onClick: () => setOpen(!open) }, slotAnchor)
          : null,
        open ? h(Portal, null, () => [panelNode]) : null,
      ];
    };
  },
});

/* EditMenu */

export type VueEditMenuItem = EditMenuItemRef;

/**
 * @event update:open - The bar opened or closed. Also fires while open, when the selection changes.
 * @slot default - Area whose text can be selected.
 * @slot icon - Icon before the label of an action. Actions behind the chevron show only their label.
 */
export const EditMenu = defineComponent({
  name: 'EditMenu',
  inheritAttrs: false,
  props: {
    /** Actions shown over the selected text. Overflow moves behind a chevron menu. */
    items: { type: Array as PropType<readonly VueEditMenuItem[]>, required: true },
    /** Controlled open state. Use with `v-model:open`. */
    open: { type: Boolean, default: undefined },
  },
  emits: ['update:open'],
  slots: Object as SlotsType<{ default: void; icon: { item: VueEditMenuItem } }>,
  setup(props, { attrs, emit, slots }) {
    const __mkTheme = useTheme();
    const messages = useMessages();
    const root = ref<HTMLElement | null>(null);
    const bar = ref<HTMLElement | null>(null);
    const ownOpen = ref(false);
    const menuOpen = ref(false);
    const selRect = shallowRef<DOMRect | null>(null);
    const fitCount = ref(props.items.length);
    const measuring = ref(true);
    let returnFocus: HTMLElement | null = null;
    let pendingFocus = false;

    const isOpen = () => props.open ?? ownOpen.value;
    const setOpen = (next: boolean) => {
      if (props.open === undefined) ownOpen.value = next;
      emit('update:open', next);
      if (!next) menuOpen.value = false;
    };
    const closeAndReturn = () => {
      setOpen(false);
      if (returnFocus && returnFocus.isConnected) returnFocus.focus();
      returnFocus = null;
    };

    const remeasure = () => {
      if (!isOpen()) return;
      measuring.value = true;
      fitCount.value = props.items.length;
      void nextTick(() => {
        if (!bar.value) return;
        const buttons = [...bar.value.querySelectorAll<HTMLElement>('[data-scope="edit-menu"][data-part="item"]')];
        const widths = buttons.map((button) => button.getBoundingClientRect().width);
        const vw = bar.value.ownerDocument.documentElement.clientWidth || window.innerWidth;
        const maxWidth = Math.min(EDIT_MENU_MAX_WIDTH, Math.max(120, vw - 16));
        fitCount.value = computeEditMenuFitCount(widths, maxWidth);
        measuring.value = false;
        if (pendingFocus) {
          void nextTick(() => {
            bar.value?.querySelector<HTMLElement>('button:not(:disabled)')?.focus();
            pendingFocus = false;
          });
        }
      });
    };

    onMounted(() => {
      watch(
        () => root.value,
        (el, _prev, onCleanup) => {
          if (!el) return;
          onCleanup(
            bindEditMenuArea({
              root: el,
              isOpen,
              isMenuOpen: () => menuOpen.value,
              onSelectionChange: (rect) => {
                selRect.value = rect;
                if (rect) setOpen(true);
                else if (isOpen()) setOpen(false);
              },
              onAltF10: (rect, returnTo) => {
                returnFocus = returnTo;
                pendingFocus = true;
                selRect.value = rect;
                if (isOpen() && bar.value) {
                  bar.value.querySelector<HTMLElement>('button:not(:disabled)')?.focus();
                  pendingFocus = false;
                } else {
                  setOpen(true);
                }
              },
            })
          );
        },
        { immediate: true }
      );
      watch([isOpen, () => props.items.map((item) => `${item.id}:${item.label}`).join('|')] as const, ([open]) => {
        if (open) remeasure();
      }, { immediate: true, flush: 'post' });
      watch(
        [isOpen, () => bar.value, () => root.value, () => selRect.value, () => fitCount.value] as const,
        ([open, barEl, rootEl, rect], _prev, onCleanup) => {
          if (!open || !barEl || !rootEl) return;
          onCleanup(bindEditMenuPosition(barEl, rootEl, rect));
        },
        { flush: 'post', immediate: true }
      );
    });

    return () => {
      const open = isOpen();
      const text = messages();
      const parts = connectEditMenu(
        { label: text.editActions, moreLabel: text.moreActions },
        closeAndReturn
      );
      const visible = measuring.value ? props.items : props.items.slice(0, fitCount.value);
      const overflow: VueMenuItem[] = measuring.value
        ? []
        : props.items.slice(fitCount.value).map((item) => ({
            id: item.id,
            label: item.label,
            destructive: item.destructive,
            onSelect: () => {
              item.onSelect?.();
              setOpen(false);
            },
          }));

      return h('div', mergeProps(toPartProps(parts.root, __mkTheme.value), attrs, { ref: root }), [
        slots.default?.(),
        open
          ? h(Portal, null, () => [
              h('div', { ...toPartProps(parts.bar), ref: bar }, [
                ...visible.flatMap((item, index) => {
                  const icon = slots.icon?.({ item }) as VNodeChild;
                  const button = h(
                    'button',
                    {
                      key: item.id,
                      ...toPartProps(
                        parts.getItem(item, () => {
                          item.onSelect?.();
                          setOpen(false);
                        })
                      ),
                    },
                    [isShown(icon) ? h('span', toPartProps(parts.icon), [icon]) : null, h('span', item.label)]
                  );
                  return index > 0 ? [h('span', { key: `d-${item.id}`, ...toPartProps(parts.divider) }), button] : [button];
                }),
                overflow.length > 0 ? h('span', { key: 'd-more', ...toPartProps(parts.divider) }) : null,
                overflow.length > 0
                  ? h(
                      DropdownMenu,
                      {
                        key: 'more',
                        items: overflow,
                        open: menuOpen.value,
                        side: 'bottom',
                        align: 'end',
                        'onUpdate:open': (next: boolean) => {
                          menuOpen.value = next;
                        },
                      },
                      {
                        trigger: () => h('button', toPartProps(parts.more), [chevronRightIcon()]),
                      }
                    )
                  : null,
              ]),
            ])
          : null,
      ]);
    };
  },
});

/* ListIndex */

export type VueListIndexItem = ListIndexItem;

/**
 * @event select - An entry is under the pointer or was reached by keyboard. Receives its `id`.
 */
export const ListIndex = defineComponent({
  name: 'ListIndex',
  props: {
    /** Ordered section entries to scrub through. */
    items: { type: Array as PropType<readonly VueListIndexItem[]>, required: true },
    /** Currently active entry id. */
    activeId: { type: String, default: undefined },
    /** Name of the index for screen readers. Defaults to the built-in word for index. */
    ariaLabel: { type: String, default: undefined },
  },
  emits: ['select'],
  setup(props, { emit }) {
    const __mkTheme = useTheme();
    const messages = useMessages();
    const root = ref<HTMLElement | null>(null);
    const ownId = ref<string | undefined>(props.items[0]?.id);
    const height = ref(0);
    let activeIndex = 0;

    onMounted(() => {
      watch(
        () => root.value,
        (el, _prev, onCleanup) => {
          if (!el) return;
          onCleanup(
            bindListIndex({
              element: el,
              getItems: () => props.items,
              getActiveIndex: () => activeIndex,
              onSelect: (id) => {
                if (props.activeId === undefined) ownId.value = id;
                emit('select', id);
              },
              onHeightChange: (next) => {
                height.value = next;
              },
            })
          );
        },
        { immediate: true }
      );
    });

    return () => {
      const parts = connectListIndex({
        items: props.items,
        activeId: props.activeId ?? ownId.value,
        label: props.ariaLabel ?? messages().indexLabel,
      });
      activeIndex = parts.activeIndex;
      const entries = buildListIndexEntries(props.items, height.value);
      const activeItem = props.items[parts.activeIndex];
      return h('div', { ...toPartProps(parts.root, __mkTheme.value), ref: root }, [
        ...entries.map((entry) =>
          entry.kind === 'dot'
            ? h('span', { key: entry.key, ...toPartProps(parts.dot) })
            : h(
                'span',
                {
                  key: entry.item.id,
                  ...toPartProps(parts.letter),
                  'data-active': entry.index === parts.activeIndex ? '' : undefined,
                },
                entry.item.label
              )
        ),
        h('span', toPartProps(parts.bubble), activeItem?.label ?? ''),
      ]);
    };
  },
});
