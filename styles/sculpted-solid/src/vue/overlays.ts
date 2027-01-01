import { computed, defineComponent, h, mergeProps, onBeforeUnmount, onMounted, ref, shallowRef, useId, watch, type ComponentPublicInstance, type PropType, type SlotsType } from 'vue';
import {
  createCommandPaletteMachine, createHoverCardMachine, createMenuMachine, type CommandItemSpec, type DialogDismissReason, type MenuItemSpec, } from '@monok-ui/core';
import { bindHotkeys, bindSheetDrag, connectHoverCard, connectSheetGrabber, createCommandPaletteControl, createContextMenuArea, createMenuControl, groupCommands, menuLevelActions, resolveMenuLevel, withoutNativeMenu, type FloatingPoint, type SheetSide } from '@monok-ui/dom';
import { toPartProps, partClass, useTheme } from './theme.js';
import { Button } from './button.js';
import { useMessages } from './theme.js';
import { createElementSlot, elementRef, FLOATING_STYLE, useFloating, useOverlayLayer } from '@monok-ui/adapters/vue';
import { alignProp, Portal, renderTrigger, sideProp } from './overlay.js';
import { searchIcon, slotOr } from './render.js';
import { dialogProps, dialogSlots, menuRows, Dialog, type VueMenuEntry, type VueMenuItem, type VueMenuSubmenu } from './popups.js';
import { useMachine } from '@monok-ui/adapters/vue';

export type { SheetSide };

const { presentation: _presentation, presenceMode: _presenceMode, ...sheetProps } = dialogProps;

/**
 * @event update:open - The sheet opened or closed.
 * @event openChange - Fires together with `update:open`, with the reason for closing.
 * @event update:detent - The height changed, by dragging or with the arrow keys on the grabber.
 * @slot trigger - Button that opens the sheet. Text gets wrapped in a button.
 * @slot title - Heading, in place of the `title` prop. Also used as the accessible name.
 * @slot description - Text under the title, in place of the `description` prop.
 * @slot {{ close: () => void }} default - Sheet content. Call `close` to close the sheet.
 * @slot {{ close: () => void }} footer - Action row at the bottom. Call `close` to close the sheet.
 */
export const Sheet = defineComponent({
  name: 'Sheet',
  inheritAttrs: false,
  props: {
    ...sheetProps,
    /** Edge of the screen it slides in from. `start` and `end` follow the reading direction. */
    side: { type: String as PropType<SheetSide>, default: 'end' },
    /** Lets a sheet at the bottom be dragged down to close it. On by default with `detents`. */
    draggable: { type: Boolean, default: undefined },
    /** Heights a sheet at the bottom can be dragged to, from low to high: parts of the screen up to 1, or pixels. */
    detents: { type: Array as PropType<readonly number[]>, default: () => [] },
    /** Height, as a position in `detents`. Use with `v-model:detent`. */
    detent: { type: Number, default: undefined },
    /** Height it opens with. */
    defaultDetent: { type: Number, default: 0 },
  },
  emits: ['update:open', 'openChange', 'update:detent'],
  slots: dialogSlots,
  setup(props, { attrs, emit, slots }) {
    const __mkTheme = useTheme();
    const messages = useMessages();
    const own = ref(props.defaultDetent);
    const panel = shallowRef<HTMLElement | null>(null);
    let close = () => {};
    const drags = computed(() => (props.draggable ?? props.detents.length > 0) && props.side === 'bottom');
    const index = computed(() => Math.min(props.detent ?? own.value, Math.max(0, props.detents.length - 1)));
    const options = computed(() => ({
      detents: props.detents,
      index: index.value,
      dismissible: props.closeOnBackdrop,
      onIndexChange: (next: number) => {
        own.value = next;
        emit('update:detent', next);
      },
      onDismiss: () => close(),
    }));
    watch(
      [panel, drags] as const,
      ([element, on], _before, onCleanup) => {
        if (!element || !on) return;
        const drag = bindSheetDrag(element, options.value);
        const stop = watch(options, (next) => drag.update(next), { flush: 'post' });
        onCleanup(() => {
          stop();
          drag.destroy();
        });
      },
      { flush: 'post' }
    );
    return () => {
      const { side, draggable: _draggable, detents, detent: _detent, defaultDetent: _defaultDetent, ...rest } = props;
      return h(
        Dialog,
        {
          ...attrs,
          ...rest,
          presentation: 'sheet',
          presenceMode: 'animated',
          'data-side': side,
          'onUpdate:open': (open: boolean) => emit('update:open', open),
          onOpenChange: (open: boolean, reason?: DialogDismissReason) => emit('openChange', open, reason),
          onPanel: (element: HTMLElement) => (panel.value = element),
        },
        {
          ...slots,
          default: (scope: { close: () => void }) => {
            close = scope.close;
            const grabber = connectSheetGrabber({ label: messages().sheetHeight, index: index.value, count: detents.length });
            return [drags.value ? h('div', toPartProps(grabber)) : null, slots.default?.(scope)];
          },
        }
      );
    };
  },
});

/**
 * @event update:open - The question opened or closed.
 * @event openChange - Fires together with `update:open`, with the reason: `programmatic` after confirming.
 * @event confirm - The confirm button was pressed. Fires before `action` runs.
 * @slot trigger - Button that opens the question. Text gets wrapped in a button.
 * @slot default - More content under the description.
 */
export const AlertDialog = defineComponent({
  name: 'AlertDialog',
  inheritAttrs: false,
  props: {
    /** The question, such as "Delete this project?". */
    title: { type: String, required: true },
    /** What happens after confirming. */
    description: { type: String, default: undefined },
    /** Text of the confirm button. Name the action, such as "Delete". */
    confirmLabel: { type: String, default: undefined },
    /** Text of the cancel button. */
    cancelLabel: { type: String, default: undefined },
    /** Colors the confirm button as a warning. For actions that cannot be undone. */
    destructive: { type: Boolean, default: false },
    /** Runs on confirm. Return a promise and the question stays open until it resolves. */
    action: { type: Function as PropType<() => void | Promise<void>>, default: undefined },
    /** Called when `action` throws or rejects. The question then stays open. */
    onError: { type: Function as PropType<(error: unknown) => void>, default: undefined },
    /** Open state. Use with `v-model:open`. */
    open: { type: Boolean, default: undefined },
    /** Opens the question on first render. */
    defaultOpen: { type: Boolean, default: false },
  },
  emits: ['update:open', 'openChange', 'confirm'],
  slots: Object as SlotsType<{ trigger: void; default: void }>,
  setup(props, { attrs, emit, slots }) {
    const __mkTheme = useTheme();
    const messages = useMessages();
    const ownOpen = ref(props.defaultOpen);
    const pending = ref(false);
    const cancel = shallowRef<ComponentPublicInstance | null>(null);
    const change = (open: boolean, reason?: DialogDismissReason) => {
      // The action is already running, so leaving now would only hide it.
      if (pending.value && !open && reason !== 'programmatic') return;
      ownOpen.value = open;
      emit('update:open', open);
      emit('openChange', open, reason);
    };
    const run = async () => {
      pending.value = true;
      try {
        emit('confirm');
        await props.action?.();
      } finally {
        pending.value = false;
      }
    };
    return () =>
      h(
        Dialog,
        {
          ...attrs,
          role: 'alertdialog',
          title: props.title,
          description: props.description,
          open: props.open ?? ownOpen.value,
          closeButton: false,
          closeOnBackdrop: false,
          initialFocus: () => cancel.value?.$el as HTMLElement | undefined,
          onOpenChange: change,
        },
        {
          ...(slots.trigger ? { trigger: slots.trigger } : {}),
          default: () => slots.default?.(),
          footer: ({ close }: { close: () => void }) => [
            h(
              Button,
              { ref: cancel, variant: 'surface', disabled: pending.value, onClick: close },
              () => props.cancelLabel ?? messages().cancel
            ),
            h(
              Button,
              {
                variant: props.destructive ? 'danger' : 'primary',
                action: run,
                onComplete: () => change(false, 'programmatic'),
                onError: props.onError,
              },
              () => props.confirmLabel ?? messages().confirm
            ),
          ],
        }
      );
  },
});

/**
 * @event select - An item was chosen. Fires after its own `onSelect`, with the item.
 * @event openChange - The menu opened or closed.
 * @slot default - The area that opens the menu.
 * @slot icon - Icon before the label of an item or submenu.
 */
export const ContextMenu = defineComponent({
  name: 'ContextMenu',
  inheritAttrs: false,
  props: {
    /** Actions, submenus, separators and section labels. */
    items: { type: Array as PropType<VueMenuEntry[]>, required: true },
    /** Name of the menu for screen readers. Defaults to the built-in word for actions. */
    label: { type: String, default: undefined },
    /** Leaves the browser's own menu in place. */
    disabled: { type: Boolean, default: false },
  },
  emits: ['select', 'openChange'],
  slots: Object as SlotsType<{ default: void; icon: { item: VueMenuItem | VueMenuSubmenu } }>,
  setup(props, { attrs, emit, slots }) {
    const __mkTheme = useTheme();
    const id = useId();
    const area = createElementSlot();
    const menu = createElementSlot();
    const point = shallowRef<FloatingPoint>({ x: 0, y: 0 });
    const path = ref<string[]>([]);
    const level = computed(() => resolveMenuLevel(props.items, path.value));
    const messages = useMessages();
    const { snapshot, send } = useMachine(createMenuMachine, () => ({
      items: menuLevelActions(level.value.items),
      onOpenChange: (open: boolean) => {
        if (!open) path.value = [];
        emit('openChange', open);
      },
      onSelect: (item: MenuItemSpec) => {
        (item as VueMenuItem).onSelect?.();
        emit('select', item);
      },
    }));
    const control = createMenuControl({
      id,
      send,
      getTrigger: () => null,
      onPathChange: (next) => {
        path.value = next;
      },
    });
    const opener = createContextMenuArea({
      send,
      onPoint: (next) => {
        point.value = next;
      },
    });
    onBeforeUnmount(() => opener.destroy());

    useFloating({
      anchor: area,
      floating: menu,
      placement: () => ({ side: 'bottom', align: 'start', sideOffset: 2, point: point.value }),
    });
    useOverlayLayer({
      id,
      kind: 'menu',
      open: () => snapshot.value.open,
      content: menu,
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
      // `point` is new each time the menu opens, also when it moves from one place to the next.
      () => [snapshot.value.open, snapshot.value.highlightedId, menu.value, point.value, level.value.depth, level.value.parentId],
      () => control.focusHighlighted(snapshot.value, menu.value),
      { flush: 'post' }
    );

    return () => {
      const parts = control.connect(snapshot.value, {
        label: props.label ?? messages().actions,
        level: level.value,
        path: path.value,
      });
      return [
        h(
          'div',
          mergeProps(toPartProps(opener.connect({ disabled: props.disabled })), attrs, {
            ref: elementRef(area),
          }),
          slots.default?.()
        ),
        snapshot.value.present
          ? h(Portal, null, () => [
              h(
                'div',
                {
                  ...toPartProps(withoutNativeMenu(parts.content)),
                  ref: elementRef(menu),
                  style: FLOATING_STYLE,
                },
                menuRows(level.value.items, parts, slots.icon, level.value)
              ),
            ])
          : null,
      ];
    };
  },
});

/**
 * @event update:open - The card opened or closed.
 * @slot trigger - The link the card belongs to. Text gets wrapped in a button.
 * @slot default - Card content. Never put the only copy of important information here.
 */
export const HoverCard = defineComponent({
  name: 'HoverCard',
  inheritAttrs: false,
  props: {
    /** Open state. Use with `v-model:open`. */
    open: { type: Boolean, default: undefined },
    /** Shows the card on first render. */
    defaultOpen: { type: Boolean, default: false },
    /** Turns the card off. */
    disabled: { type: Boolean, default: false },
    /** Time before showing, in milliseconds. */
    openDelayMs: { type: Number, default: 500 },
    /** Time before hiding, in milliseconds. */
    closeDelayMs: { type: Number, default: 200 },
    /** Preferred side. Flips when there is no room. */
    side: { ...sideProp, default: 'bottom' },
    /** Alignment along the link. */
    align: { ...alignProp, default: 'start' },
  },
  emits: ['update:open'],
  slots: Object as SlotsType<{ trigger: void; default: void }>,
  setup(props, { attrs, emit, slots }) {
    const __mkTheme = useTheme();
    const generatedId = useId();
    const id = (attrs.id as string | undefined) ?? generatedId;
    const trigger = createElementSlot();
    const content = createElementSlot();
    const { snapshot, send } = useMachine(createHoverCardMachine, () => ({
      open: props.open,
      defaultOpen: props.defaultOpen,
      disabled: props.disabled,
      openDelayMs: props.openDelayMs,
      closeDelayMs: props.closeDelayMs,
      onOpenChange: (open: boolean) => emit('update:open', open),
    }));

    useFloating({
      anchor: trigger,
      floating: content,
      placement: () => ({ side: props.side, align: props.align, sideOffset: 8 }),
    });
    useOverlayLayer({
      id,
      kind: 'hovercard',
      open: () => snapshot.value.open,
      content,
      anchor: trigger,
      onRequestClose: () => send({ type: 'ESCAPE' }),
    });

    return () => {
      const parts = connectHoverCard(snapshot.value, send, { id });
      return [
        renderTrigger(slots.trigger?.(), 'hover-card', toPartProps(parts.trigger, __mkTheme.value), trigger),
        snapshot.value.open
          ? h(Portal, null, () => [
              h(
                'div',
                mergeProps(toPartProps(parts.content), attrs, { ref: elementRef(content), style: {} }),
                slots.default?.()
              ),
            ])
          : null,
      ];
    };
  },
});

export interface VueCommandItem extends CommandItemSpec {
  /** Keyboard hint after the label. Display only. */
  shortcut?: string;
  /** Runs when this command is chosen. */
  onSelect?: () => void;
}

/**
 * @event select - A command was chosen. Fires after its own `onSelect`, with the command.
 * @event update:open - The palette opened or closed.
 * @event update:query - The search text changed. Not sent when closing the palette empties it.
 * @slot trigger - Button that opens the palette. Text gets wrapped in a button.
 * @slot icon - Icon before the label of a command.
 * @slot empty - Shown when nothing matches, in place of the `emptyLabel` prop.
 */
export const CommandPalette = defineComponent({
  name: 'CommandPalette',
  inheritAttrs: false,
  props: {
    /** Commands to search. */
    items: { type: Array as PropType<VueCommandItem[]>, required: true },
    /** Keys that open and close the palette from anywhere, such as `Mod+K`. */
    hotkey: { type: String, default: undefined },
    /** Open state. Use with `v-model:open`. */
    open: { type: Boolean, default: undefined },
    /** Opens the palette on first render. */
    defaultOpen: { type: Boolean, default: false },
    /** Search text. Use with `v-model:query`. */
    query: { type: String, default: undefined },
    /** Name of the palette for screen readers. Defaults to the built-in word for commands. */
    label: { type: String, default: undefined },
    /** Text in the empty search field. */
    placeholder: { type: String, default: undefined },
    /** Shown when nothing matches. */
    emptyLabel: { type: String, default: undefined },
  },
  emits: ['select', 'update:open', 'update:query'],
  slots: Object as SlotsType<{ trigger: void; icon: { item: VueCommandItem }; empty: void }>,
  setup(props, { attrs, emit, slots }) {
    const __mkTheme = useTheme();
    const id = useId();
    const trigger = createElementSlot();
    const content = createElementSlot();
    const list = createElementSlot();
    const messages = useMessages();
    const { snapshot, send } = useMachine(createCommandPaletteMachine, () => ({
      items: props.items,
      open: props.open,
      defaultOpen: props.defaultOpen,
      query: props.query,
      onOpenChange: (open: boolean) => emit('update:open', open),
      onQueryChange: (query: string) => emit('update:query', query),
      onSelect: (item: CommandItemSpec) => {
        (item as VueCommandItem).onSelect?.();
        emit('select', item);
      },
    }));
    const control = createCommandPaletteControl({ id, send });
    const isOpen = computed(() => snapshot.value.open);

    useOverlayLayer({
      id,
      kind: 'dialog',
      open: () => isOpen.value,
      content,
      onRequestClose: () => send({ type: 'CLOSE' }),
    });
    watch(
      () => [isOpen.value, snapshot.value.activeId, snapshot.value.query, list.value],
      () => control.reveal(snapshot.value, list.value),
      { flush: 'post' }
    );
    onMounted(() => {
      watch(
        () => props.hotkey,
        (hotkey, _previous, onCleanup) => {
          if (!hotkey) return;
          onCleanup(
            bindHotkeys(window, [
              { hotkey, enableInInputs: true, handler: () => send({ type: 'TOGGLE' }) },
            ])
          );
        },
        { immediate: true }
      );
    });

    return () => {
      const parts = control.connect(snapshot.value, {
        label: props.label ?? messages().commands,
        placeholder: props.placeholder ?? messages().commandPlaceholder,
      });
      const items = snapshot.value.filteredItems as VueCommandItem[];
      return [
        slots.trigger
          ? renderTrigger(slots.trigger(), 'dialog', toPartProps(parts.trigger, __mkTheme.value), trigger)
          : null,
        snapshot.value.open
          ? h(Portal, null, () => [
              h('div', toPartProps(parts.backdrop), [
                h('div', mergeProps(toPartProps(parts.content), attrs, { ref: elementRef(content), style: {} }), [
                  h('div', toPartProps(parts.search), [searchIcon(), h('input', toPartProps(parts.input))]),
                  h(
                    'div',
                    { ...toPartProps(parts.listbox), ref: elementRef(list) },
                    groupCommands(items).map((group, position) => {
                      const own = parts.getGroup(position, group);
                      return h('div', { key: group.name, ...toPartProps(own.root) }, [
                        group.name ? h('div', toPartProps(own.label), group.name) : null,
                        group.indexes.map((index) => {
                          const item = items[index]!;
                          return h('div', { key: item.id, ...toPartProps(parts.getItem(index)) }, [
                            slots.icon?.({ item }),
                            h('span', { 'data-scope': 'field', 'data-part': 'text', class: 'mk-solid-field-text' }, item.label),
                            item.shortcut ? h('span', toPartProps(parts.shortcut), item.shortcut) : null,
                          ]);
                        }),
                      ]);
                    })
                  ),
                  h('div', toPartProps(parts.empty), [
                    items.length === 0
                      ? slotOr(slots.empty as never, props.emptyLabel ?? messages().noResults)
                      : null,
                  ]),
                ]),
              ]),
            ])
          : null,
      ];
    };
  },
});
