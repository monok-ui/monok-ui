import { computed, defineComponent, h, mergeProps, ref, useId, watch, type PropType, type SlotsType, type VNode, type VNodeChild } from 'vue';
import {
  createDialogMachine, createMenuMachine, createPopoverMachine, createTooltipMachine, type DialogDismissReason, type DialogPresentation, type MenuItemSpec, type PresenceMode, } from '@monok-ui/core';
import { connectPopover, connectTooltip, createDialogControl, createMenuControl, menuLevelActions, resolveMenuLevel, type MenuLevel } from '@monok-ui/dom';
import { toPartProps, partClass, useTheme } from './theme.js';
import { useMessages } from './theme.js';
import { createElementSlot, elementRef, FLOATING_STYLE, useDialogPhase, useFloating, useOverlayLayer } from '@monok-ui/adapters/vue';
import { alignProp, Portal, renderTrigger, sideProp } from './overlay.js';
import { chevronIcon, chevronRightIcon, closeIcon, isShown, slotOr } from './render.js';
import { useMachine } from '@monok-ui/adapters/vue';

export interface VueMenuItem extends MenuItemSpec {
  /** Can be omitted. Use `separator`, `label`, or `submenu` entries to organize actions. */
  type?: 'item';
  /** Keyboard hint after the label. Display only. */
  shortcut?: string;
  /** Runs when this item is chosen. */
  onSelect?: () => void;
}

export interface VueMenuSubmenu extends MenuItemSpec {
  type: 'submenu';
  /** Entries shown in place when the submenu opens. */
  items: VueMenuEntry[];
}

export type VueMenuEntry =
  | VueMenuItem
  | VueMenuSubmenu
  | { type: 'separator' }
  | { type: 'label'; label: string };

export const isAction = (entry: VueMenuEntry): entry is VueMenuItem | VueMenuSubmenu =>
  entry.type !== 'separator' && entry.type !== 'label';

/** The rows of a menu, the same for the dropdown menu and the context menu. */
export function menuRows(
  items: VueMenuEntry[],
  parts: ReturnType<ReturnType<typeof createMenuControl>['connect']>,
  icon?: (scope: { item: VueMenuItem | VueMenuSubmenu }) => VNodeChild,
  level?: MenuLevel<VueMenuEntry>
): VNode[] {
  const rows = items.map((entry, index) => {
    if (entry.type === 'separator') {
      return h('div', { key: `separator-${index}`, ...toPartProps(parts.separator) });
    }
    if (entry.type === 'label') {
      return h('div', { key: `label-${index}`, ...toPartProps(parts.label) }, entry.label);
    }
    return h('div', { key: entry.id, ...toPartProps(parts.getItem(entry)) }, [
      icon?.({ item: entry }),
      h('span', { 'data-scope': 'field', 'data-part': 'text', class: 'mk-glass-field-text' }, entry.label),
      entry.type === 'submenu'
        ? h('span', toPartProps(parts.chevron), [chevronRightIcon()])
        : entry.shortcut
          ? h('span', { 'data-scope': 'menu', 'data-part': 'shortcut', class: 'mk-glass-menu-shortcut' }, entry.shortcut)
          : null,
    ]);
  });
  if (!level?.title) return rows;
  return [
    h('div', { key: `submenu-title-${level.depth}-${level.parentId}`, ...toPartProps(parts.submenuTitle) }, [
      h('span', { 'data-scope': 'field', 'data-part': 'text', class: 'mk-glass-field-text' }, level.title),
      h('span', toPartProps(parts.chevron), [chevronIcon()]),
    ]),
    h('div', { key: `submenu-sep-${level.depth}-${level.parentId}`, ...toPartProps(parts.separator) }),
    ...rows,
  ];
}

/**
 * @event select - An item was chosen. Fires after its own `onSelect`, with the item.
 * @event update:open - The menu opened or closed.
 * @slot trigger - Button that opens the menu. Text gets wrapped in a button.
 * @slot icon - Icon before the label of an item or submenu.
 */
export const DropdownMenu = defineComponent({
  name: 'DropdownMenu',
  inheritAttrs: false,
  props: {
    /** Actions, submenus, separators and section labels. */
    items: { type: Array as PropType<VueMenuEntry[]>, required: true },
    /** Trigger text when the `trigger` slot is empty. */
    label: { type: String, default: 'Actions' },
    /** Open state. Use with `v-model:open`. */
    open: { type: Boolean, default: undefined },
    /** Opens the menu on first render. */
    defaultOpen: { type: Boolean, default: false },
    /** Preferred side. Flips when there is no room. */
    side: { ...sideProp, default: 'bottom' },
    /** Alignment along the trigger. */
    align: { ...alignProp, default: 'start' },
    /** Gap between trigger and menu, in pixels. */
    sideOffset: { type: Number, default: 6 },
  },
  emits: ['select', 'update:open'],
  slots: Object as SlotsType<{ trigger: void; icon: { item: VueMenuItem | VueMenuSubmenu } }>,
  setup(props, { attrs, emit, slots }) {
    const __mkTheme = useTheme();
    const id = useId();
    const trigger = createElementSlot();
    const menu = createElementSlot();
    const path = ref<string[]>([]);
    const level = computed(() => resolveMenuLevel(props.items, path.value));
    const { snapshot, send } = useMachine(createMenuMachine, () => ({
      items: menuLevelActions(level.value.items),
      open: props.open,
      defaultOpen: props.defaultOpen,
      onOpenChange: (open: boolean) => {
        if (!open) path.value = [];
        emit('update:open', open);
      },
      onSelect: (item: MenuItemSpec) => {
        (item as VueMenuItem).onSelect?.();
        emit('select', item);
      },
    }));
    const control = createMenuControl({
      id,
      send,
      getTrigger: () => trigger.value,
      onPathChange: (next) => {
        path.value = next;
      },
    });

    useFloating({
      anchor: trigger,
      floating: menu,
      placement: () => ({ side: props.side, align: props.align, sideOffset: props.sideOffset }),
    });
    useOverlayLayer({
      id,
      kind: 'menu',
      open: () => snapshot.value.open,
      content: menu,
      anchor: trigger,
      onRequestClose: (reason) => {
        if (reason === 'escape' && control.handleEscape()) return;
        send({ type: 'CLOSE' });
      },
    });
    watch(
      () => snapshot.value.open,
      (open) => {
        if (!open && path.value.length > 0) path.value = [];
      }
    );
    watch(
      () => [snapshot.value.open, snapshot.value.highlightedId, menu.value, level.value.depth, level.value.parentId],
      () => control.focusHighlighted(snapshot.value, menu.value),
      { flush: 'post' }
    );

    return () => {
      const parts = control.connect(snapshot.value, { level: level.value, path: path.value });
      const triggerNodes = slots.trigger?.() ?? [h('span', props.label)];
      return [
        renderTrigger(triggerNodes, 'menu', toPartProps(parts.trigger, __mkTheme.value), trigger),
        snapshot.value.present
          ? h(Portal, null, () => [
              h(
                'div',
                mergeProps(toPartProps(parts.content), attrs, { ref: elementRef(menu), style: {} }),
                menuRows(level.value.items, parts, slots.icon, level.value)
              ),
            ])
          : null,
      ];
    };
  },
});

/**
 * @event update:open - The popover opened or closed.
 * @slot trigger - Button that opens the popover. Text gets wrapped in a button.
 * @slot default - Popover content. Call `close` to close it.
 */
export const Popover = defineComponent({
  name: 'Popover',
  inheritAttrs: false,
  props: {
    /** Open state. Use with `v-model:open`. */
    open: { type: Boolean, default: undefined },
    /** Opens the popover on first render. */
    defaultOpen: { type: Boolean, default: false },
    /** Preferred side. Flips when there is no room. */
    side: { ...sideProp, default: 'bottom' },
    /** Alignment along the trigger. */
    align: { ...alignProp, default: 'start' },
    /** Gap between trigger and popover, in pixels. */
    sideOffset: { type: Number, default: 8 },
    /** Returns the element to focus on open. Defaults to the first focusable element. */
    initialFocus: {
      type: Function as PropType<() => HTMLElement | null | undefined>,
      default: undefined,
    },
  },
  emits: ['update:open'],
  slots: Object as SlotsType<{ trigger: void; default: { close: () => void } }>,
  setup(props, { attrs, emit, slots }) {
    const __mkTheme = useTheme();
    const generatedId = useId();
    const id = (attrs.id as string | undefined) ?? generatedId;
    const trigger = createElementSlot();
    const content = createElementSlot();
    const { snapshot, send } = useMachine(createPopoverMachine, () => ({
      open: props.open,
      defaultOpen: props.defaultOpen,
      onOpenChange: (open: boolean) => emit('update:open', open),
    }));
    const close = () => send({ type: 'CLOSE' });

    useFloating({
      anchor: trigger,
      floating: content,
      placement: () => ({ side: props.side, align: props.align, sideOffset: props.sideOffset }),
    });
    useOverlayLayer({
      id,
      kind: 'popover',
      open: () => snapshot.value.open,
      content,
      anchor: trigger,
      initialFocus: () => props.initialFocus?.(),
      onRequestClose: close,
    });

    return () => {
      const parts = connectPopover(snapshot.value, send, {
        id,
        triggerId: trigger.value?.id,
        ariaLabel: attrs['aria-label'] as string | undefined,
        ariaLabelledBy: attrs['aria-labelledby'] as string | undefined,
      });
      return [
        renderTrigger(slots.trigger?.(), 'popover', toPartProps(parts.trigger, __mkTheme.value), trigger),
        snapshot.value.present
          ? h(Portal, null, () => [
              h(
                'div',
                mergeProps(toPartProps(parts.content), attrs, { ref: elementRef(content), style: {} }),
                slots.default?.({ close })
              ),
            ])
          : null,
      ];
    };
  },
});

/**
 * @event update:open - The tooltip appeared or disappeared.
 * @slot default - Element the tooltip describes. Text or a plain element gets wrapped in a button.
 * @slot content - Text of the tooltip, in place of the `content` prop.
 */
export const Tooltip = defineComponent({
  name: 'Tooltip',
  inheritAttrs: false,
  props: {
    /** Short text. Never put the only copy of important information here. */
    content: { type: String, default: undefined },
    /** Open state. Use with `v-model:open`. */
    open: { type: Boolean, default: undefined },
    /** Shows the tooltip on first render. */
    defaultOpen: { type: Boolean, default: false },
    /** Turns the tooltip off. */
    disabled: { type: Boolean, default: false },
    /** Hover time before showing, in milliseconds. Keyboard focus shows it at once. */
    openDelayMs: { type: Number, default: undefined },
    /** Time before hiding, in milliseconds. */
    closeDelayMs: { type: Number, default: undefined },
    /** Preferred side. Flips when there is no room. */
    side: { ...sideProp, default: 'top' },
    /** Alignment along the element. */
    align: { ...alignProp, default: 'center' },
  },
  emits: ['update:open'],
  slots: Object as SlotsType<{ default: void; content: void }>,
  setup(props, { emit, slots }) {
    const __mkTheme = useTheme();
    const id = useId();
    const anchor = createElementSlot();
    const tip = createElementSlot();
    const { snapshot, send } = useMachine(createTooltipMachine, () => ({
      open: props.open,
      defaultOpen: props.defaultOpen,
      disabled: props.disabled,
      openDelayMs: props.openDelayMs,
      closeDelayMs: props.closeDelayMs,
      onOpenChange: (open: boolean) => emit('update:open', open),
    }));

    useFloating({
      anchor,
      floating: tip,
      placement: () => ({ side: props.side, align: props.align, sideOffset: 8 }),
    });
    useOverlayLayer({
      id,
      kind: 'tooltip',
      open: () => snapshot.value.open,
      content: tip,
      anchor,
      onRequestClose: () => send({ type: 'ESCAPE' }),
    });

    return () => {
      const parts = connectTooltip(snapshot.value, send, { id });
      return [
        renderTrigger(slots.default?.(), 'tooltip', toPartProps(parts.trigger, __mkTheme.value), anchor),
        snapshot.value.open
          ? h(Portal, null, () => [
              h(
                'div',
                { ...toPartProps(parts.content), ref: elementRef(tip), style: FLOATING_STYLE },
                [slotOr(slots.content as never, props.content)]
              ),
            ])
          : null,
      ];
    };
  },
});

export const dialogProps = {
  /** Open state. Use with `v-model:open`. */
  open: { type: Boolean, default: undefined },
  /** Opens it on first render. */
  defaultOpen: { type: Boolean, default: false },
  /** Heading, also used as the accessible name. Without it, pass `aria-label`. */
  title: { type: String, default: undefined },
  /** One or two sentences under the title. */
  description: { type: String, default: undefined },
  /** Maximum width: 400, 520 or 720 pixels. `full` covers the screen. */
  size: { type: String as PropType<'sm' | 'md' | 'lg' | 'full'>, default: 'sm' },
  /** `sheet` attaches the panel to the bottom edge. */
  presentation: { type: String as PropType<DialogPresentation>, default: 'dialog' },
  /** Shows the close button in the corner. */
  closeButton: { type: Boolean, default: true },
  /** Closes when the backdrop is clicked. */
  closeOnBackdrop: { type: Boolean, default: true },
  /** Closes on Escape. */
  closeOnEscape: { type: Boolean, default: true },
  /** `animated` keeps the panel mounted until its closing animation ends. */
  presenceMode: { type: String as PropType<PresenceMode>, default: 'immediate' },
  /** Returns the element to focus on open. Defaults to the first focusable element. */
  initialFocus: {
    type: Function as PropType<() => HTMLElement | null | undefined>,
    default: undefined,
  },
} as const;

export const dialogSlots = Object as SlotsType<{
  trigger: void;
  title: void;
  description: void;
  default: { close: () => void };
  footer: { close: () => void };
}>;

/**
 * @event update:open - The dialog opened or closed.
 * @event openChange - Fires together with `update:open`, with the reason for closing.
 * @event panel - Internal. Gives the sheet its panel, so that it can be dragged.
 * @slot trigger - Button that opens the dialog. Text gets wrapped in a button.
 * @slot title - Heading, in place of the `title` prop. Also used as the accessible name.
 * @slot description - Text under the title, in place of the `description` prop.
 * @slot default - Dialog body. Call `close` to close the dialog.
 * @slot footer - Action row at the bottom. Call `close` to close the dialog.
 */
export const Dialog = defineComponent({
  name: 'Dialog',
  inheritAttrs: false,
  props: dialogProps,
  /** `panel` tells the sheet that its element is there. */
  emits: ['update:open', 'openChange', 'panel'],
  slots: dialogSlots,
  setup(props, { attrs, emit, slots }) {
    const __mkTheme = useTheme();
    const generatedId = useId();
    const id = (attrs.id as string | undefined) ?? generatedId;
    const trigger = createElementSlot();
    const content = createElementSlot();
    const messages = useMessages();
    const { snapshot, send } = useMachine(createDialogMachine, () => ({
      open: props.open,
      defaultOpen: props.defaultOpen,
      presentation: props.presentation,
      closeOnBackdrop: props.closeOnBackdrop,
      closeOnEscape: props.closeOnEscape,
      presenceMode: props.presenceMode,
      onOpenChange: (open: boolean, reason?: DialogDismissReason) => {
        emit('update:open', open);
        emit('openChange', open, reason);
      },
    }));
    const control = createDialogControl({ id, send });
    const slotScope = { close: () => send({ type: 'REQUEST_CLOSE', reason: 'close-trigger' }) };
    const open = computed(() => snapshot.value.open);

    useOverlayLayer({
      id,
      kind: 'dialog',
      open: () => open.value,
      content,
      anchor: trigger,
      initialFocus: () => props.initialFocus?.(),
      closeOnEscape: () => props.closeOnEscape,
      onRequestClose: () => send({ type: 'REQUEST_CLOSE', reason: 'escape' }),
    });
    useDialogPhase(content, () => snapshot.value, send);

    return () => {
      const title = slotOr(slots.title as never, props.title);
      const description = slotOr(slots.description as never, props.description);
      const parts = control.connect(snapshot.value, {
        hasTitle: isShown(title),
        hasDescription: isShown(description),
        ariaLabelledBy: attrs['aria-labelledby'] as string | undefined,
        ariaDescribedBy: attrs['aria-describedby'] as string | undefined,
        closeLabel: messages().close,
      });
      return [
        slots.trigger
          ? renderTrigger(slots.trigger(), 'dialog', toPartProps(parts.trigger, __mkTheme.value), trigger)
          : null,
        snapshot.value.present
          ? h(Portal, null, () => [
              h('div', toPartProps(parts.backdrop), [
                h(
                  'div',
                  mergeProps(toPartProps(parts.content), attrs, {
                    'data-size': props.size,
                    ref: elementRef(content),
                    onVnodeMounted: () => content.value && emit('panel', content.value),
                  }),
                  [
                    isShown(title) ? h('h2', toPartProps(parts.title), [title]) : null,
                    isShown(description) ? h('p', toPartProps(parts.description), [description]) : null,
                    slots.default?.(slotScope),
                    slots.footer ? h('div', toPartProps(parts.footer), slots.footer(slotScope)) : null,
                    props.closeButton
                      ? h('button', toPartProps(parts.closeTrigger), [closeIcon()])
                      : null,
                  ]
                ),
              ]),
            ])
          : null,
      ];
    };
  },
});
