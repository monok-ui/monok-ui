import { computed, defineComponent, h, onBeforeUnmount, onMounted, ref, shallowRef, useId, type PropType, type SlotsType, type VNodeChild, } from 'vue';
import { connectList, connectListItem, connectScrollEdge, connectSidebar, SCROLL_EDGE_LAYERS, SIDEBAR_OVERLAY_QUERY } from '@monok-ui/dom';
import { toPartProps, partClass, useTheme } from './theme.js';
import { elementRef, useOverlayLayer } from '@monok-ui/adapters/vue';
import { chevronRightIcon, isShown, slotOr } from './render.js';

/* List */

/**
 * @slot default - The rows, as `ListItem`.
 * @slot header - Small text above the rows, in place of the `header` prop. Also names the list.
 * @slot footer - Small text below the rows, in place of the `footer` prop.
 */
export const List = defineComponent({
  name: 'List',
  props: {
    /** Small text above the rows. Also names the list. */
    header: { type: String, default: undefined },
    /** Small text below the rows. */
    footer: { type: String, default: undefined },
    /** Puts the rows on a card with round corners. Otherwise they reach both edges. */
    inset: { type: Boolean, default: true },
    /** Name of the list for screen readers. Defaults to the header. */
    ariaLabel: { type: String, default: undefined },
  },
  slots: Object as SlotsType<{ default: void; header: void; footer: void }>,
  setup(props, { slots }) {
    const __mkTheme = useTheme();
    const id = useId();
    return () => {
      const header = slotOr(slots.header, props.header);
      const footer = slotOr(slots.footer, props.footer);
      const parts = connectList({ id, hasHeader: isShown(header), label: props.ariaLabel, inset: props.inset });
      return h('div', toPartProps(parts.root, __mkTheme.value), [
        isShown(header) ? h('div', toPartProps(parts.header), [header]) : null,
        h('ul', toPartProps(parts.rows), slots.default?.()),
        isShown(footer) ? h('div', toPartProps(parts.footer), [footer]) : null,
      ]);
    };
  },
});

/**
 * @event press - The row was pressed. Needs `pressable` or `href`.
 * @slot default - More content below the row.
 * @slot title - Main text of the row, in place of the `title` prop.
 * @slot description - Smaller text under the title, in place of the `description` prop.
 * @slot icon - Icon or picture at the start.
 * @slot value - Text at the end, in place of the `value` prop.
 * @slot action - A control at the end, such as a switch.
 */
export const ListItem = defineComponent({
  name: 'ListItem',
  props: {
    /** Main text of the row. */
    title: { type: String, default: undefined },
    /** Smaller text under the title. */
    description: { type: String, default: undefined },
    /** Text at the end, such as the current choice. */
    value: { type: String, default: undefined },
    /** Address the row leads to. */
    href: { type: String, default: undefined },
    /** Lets the row be pressed. It then emits `press`. */
    pressable: { type: Boolean, default: false },
    /** Shows an arrow at the end. On by default for a row with `href`. */
    chevron: { type: Boolean, default: undefined },
    /** Marks the current row. */
    selected: { type: Boolean, default: false },
    /** Colors the title as a warning. */
    destructive: { type: Boolean, default: false },
    /** Shows the row, but it cannot be pressed. */
    disabled: { type: Boolean, default: false },
  },
  emits: ['press'],
  slots: Object as SlotsType<{ default: void; title: void; description: void; icon: void; value: void; action: void }>,
  setup(props, { emit, slots }) {
    const __mkTheme = useTheme();
    return () => {
      const parts = connectListItem(props, () => emit('press'));
      const icon = slots.icon?.() as VNodeChild;
      const description = slotOr(slots.description, props.description);
      const value = slotOr(slots.value, props.value);
      const action = slots.action?.() as VNodeChild;
      return h('li', toPartProps(parts.item), [
        h(parts.tag, toPartProps(parts.row), [
          isShown(icon) ? h('span', toPartProps(parts.icon), [icon]) : null,
          h('span', toPartProps(parts.text), [
            h('span', toPartProps(parts.title), [slotOr(slots.title, props.title)]),
            isShown(description) ? h('span', toPartProps(parts.description), [description]) : null,
          ]),
          isShown(value) ? h('span', toPartProps(parts.value), [value]) : null,
          (props.chevron ?? props.href !== undefined) ? h('span', toPartProps(parts.chevron), [chevronRightIcon()]) : null,
        ]),
        // Beside the row, because a control cannot be inside a button.
        isShown(action) ? h('span', { 'data-scope': 'list', 'data-part': 'action', class: 'mk-solid-list-action' }, [action]) : null,
        slots.default?.(),
      ]);
    };
  },
});

/* Sidebar */

export interface VueSidebarItem {
  /** Identifies the row. */
  value: string;
  /** Text of the row. The `icon` slot gives its icon. */
  label: string;
  /** Small text at the end, such as a count. */
  badge?: string | number;
  /** Address of the page. The row is then a link. */
  href?: string;
  /** Shows the row, but it cannot be chosen. */
  disabled?: boolean;
}

export interface VueSidebarGroup {
  /** Heading of the group. */
  label?: string;
  /** Rows in order. */
  items: readonly VueSidebarItem[];
  /** Lets the heading fold the group. */
  collapsible?: boolean;
  /** Starts folded. */
  defaultCollapsed?: boolean;
}

/**
 * @event update:modelValue - A row was chosen, also when it was chosen already.
 * @event update:open - The sidebar asks to close, on a small screen. Only fires while `open` is set.
 * @slot default - The page beside the sidebar.
 * @slot header - Stays above the rows.
 * @slot footer - Stays below the rows.
 * @slot icon - Icon at the start of a row.
 */
export const Sidebar = defineComponent({
  name: 'Sidebar',
  props: {
    /** Name for screen readers. */
    label: { type: String, required: true },
    /** Rows, in groups. */
    groups: { type: Array as PropType<readonly VueSidebarGroup[]>, required: true },
    /** Chosen row. Use with `v-model`. */
    modelValue: { type: String, default: undefined },
    /** Initially chosen row without `v-model`. */
    defaultValue: { type: String, default: undefined },
    /** Open state. Use with `v-model:open`. */
    open: { type: Boolean, default: undefined },
    /** Whether it starts open. On a small screen it always starts closed. */
    defaultOpen: { type: Boolean, default: true },
    /** Side of the content it is on. */
    side: { type: String as PropType<'start' | 'end'>, default: 'start' },
  },
  emits: ['update:modelValue', 'update:open'],
  slots: Object as SlotsType<{ default: void; header: void; footer: void; icon: { item: VueSidebarItem } }>,
  setup(props, { emit, slots }) {
    const __mkTheme = useTheme();
    const id = useId();
    const panel = shallowRef<HTMLElement | null>(null);
    const ownValue = ref(props.defaultValue);
    const ownOpen = ref(props.defaultOpen);
    const overlay = ref(false);
    const folded = ref(
      new Set(props.groups.flatMap((group, index) => (group.collapsible && group.defaultCollapsed ? [index] : [])))
    );
    const isOpen = computed(() => props.open ?? ownOpen.value);
    const changeOpen = (next: boolean) => {
      if (next === isOpen.value) return;
      ownOpen.value = next;
      emit('update:open', next);
    };
    let query: MediaQueryList | undefined;
    const update = () => {
      overlay.value = query!.matches;
      if (query!.matches && isOpen.value) changeOpen(false);
    };
    onMounted(() => {
      query = window.matchMedia(SIDEBAR_OVERLAY_QUERY);
      update();
      query.addEventListener('change', update);
    });
    onBeforeUnmount(() => query?.removeEventListener('change', update));
    useOverlayLayer({
      id: `${id}-sidebar`,
      kind: 'popover',
      open: () => overlay.value && isOpen.value,
      content: panel,
      anchor: panel,
      onRequestClose: () => changeOpen(false),
    });

    return () => {
      const parts = connectSidebar({
        id,
        label: props.label,
        value: props.modelValue ?? ownValue.value,
        open: isOpen.value,
        side: props.side,
        onSelect: (value) => {
          ownValue.value = value;
          emit('update:modelValue', value);
          if (overlay.value) changeOpen(false);
        },
      });
      const header = slots.header?.() as VNodeChild;
      const footer = slots.footer?.() as VNodeChild;
      const heading = (group: VueSidebarGroup, index: number, shown: boolean) => {
        if (!group.label) return null;
        if (!group.collapsible) return h('div', toPartProps(parts.getGroupLabel()), group.label);
        const toggle = () => {
          const next = new Set(folded.value);
          if (!next.delete(index)) next.add(index);
          folded.value = next;
        };
        return h('button', toPartProps(parts.getGroupTrigger(index, shown, toggle)), [
          h('span', group.label),
          h('span', toPartProps(parts.chevron), [chevronRightIcon()]),
        ]);
      };
      return h('div', toPartProps(parts.root, __mkTheme.value), [
        h('div', { ...toPartProps(parts.scrim), onClick: () => changeOpen(false) }),
        h('nav', { ...toPartProps(parts.panel), ref: elementRef(panel) }, [
          isShown(header) ? h('div', toPartProps(parts.header), [header]) : null,
          h(
            'div',
            toPartProps(parts.content),
            props.groups.map((group, index) => {
              const shown = !folded.value.has(index);
              return h('div', { key: index, ...toPartProps(parts.group) }, [
                heading(group, index, shown),
                h(
                  'ul',
                  { ...toPartProps(parts.list), id: parts.getGroupId(index), 'aria-label': group.label, hidden: !shown },
                  group.items.map((item) => {
                    const icon = slots.icon?.({ item }) as VNodeChild;
                    return h('li', { key: item.value, ...toPartProps(parts.row) }, [
                      h(item.href === undefined ? 'button' : 'a', toPartProps(parts.getItem(item)), [
                        isShown(icon) ? h('span', toPartProps(parts.icon), [icon]) : null,
                        h('span', toPartProps(parts.label), item.label),
                        item.badge === undefined ? null : h('span', toPartProps(parts.badge), String(item.badge)),
                      ]),
                    ]);
                  })
                ),
              ]);
            })
          ),
          isShown(footer) ? h('div', toPartProps(parts.footer), [footer]) : null,
        ]),
        h('div', toPartProps(parts.main), slots.default?.()),
      ]);
    };
  },
});

/* Scroll edge */

export const ScrollEdge = defineComponent({
  name: 'ScrollEdge',
  props: {
    /** Edge that the content softens towards. */
    side: { type: String as PropType<'top' | 'bottom'>, default: 'top' },
    /** How far it reaches, in pixels or as a CSS length. */
    size: { type: [Number, String], default: 96 },
  },
  setup(props) {
    const __mkTheme = useTheme();
    return () => {
      const parts = connectScrollEdge(props);
      return h(
        'div',
        { ...toPartProps(parts.root, __mkTheme.value), style: { '--mk-solid-edge-size': parts.size } },
        SCROLL_EDGE_LAYERS.map(([blur, reach]) =>
          h('span', { key: blur, ...toPartProps(parts.getLayer()), style: { '--mk-solid-edge-blur': `${blur}px`, '--mk-solid-edge-reach': `${reach}%` } })
        )
      );
    };
  },
});
