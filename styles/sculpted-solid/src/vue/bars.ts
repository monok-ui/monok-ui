import {
  computed,
  defineComponent,
  h,
  mergeProps,
  onMounted,
  ref,
  useId,
  watch,
  type PropType,
  type SlotsType,
  type VNodeChild,
} from 'vue';
import { createInputMachine } from '@monok-ui/core';
import { bindNavigationBar, bindTabBarMinimize, connectBackButton, connectNavigationBar, connectTabBar, connectToolbar, createSearchFieldControl, type HeadingLevel, type TabBarVariant } from '@monok-ui/dom';
import { toPartProps, partClass, useTheme } from './theme.js';
import { useMessages } from './theme.js';
import { chevronLeftIcon, closeIcon, isShown, searchIcon, slotOr } from './render.js';
import { useMachine } from '@monok-ui/adapters/vue';

/* Toolbar */

export interface VueToolbarItem {
  /** Identifies the button. */
  id: string;
  /** Text of the button, or its name when the `icon` slot gives it an icon. */
  label: string;
  /** Turns the button into a link. */
  href?: string;
  /** Shows the button, but it cannot be pressed. */
  disabled?: boolean;
  /** Marks a button that is switched on. */
  pressed?: boolean;
  /** Called when the button is pressed. */
  onSelect?: () => void;
}

/** Buttons that share one piece of glass, `'spacer'` for the room between, or the name of a slot. */
export type VueToolbarEntry = readonly VueToolbarItem[] | 'spacer' | { slot: string };

/**
 * An entry `{ slot: 'name' }` in `items` shows the slot of that name.
 *
 * @event select - A button was pressed. Fires after its own `onSelect`, with its `id`.
 * @slot icon - Icon of a button, shown instead of its label.
 */
export const Toolbar = defineComponent({
  name: 'Toolbar',
  props: {
    /** What is in the bar, in order. */
    items: { type: Array as PropType<readonly VueToolbarEntry[]>, required: true },
    /** Fixes the bar to an edge of the screen. */
    placement: { type: String as PropType<'top' | 'bottom'>, default: undefined },
    /** Name of the toolbar for screen readers. Defaults to the built-in word for toolbar. */
    ariaLabel: { type: String, default: undefined },
  },
  emits: ['select'],
  slots: Object as SlotsType<{ icon: { item: VueToolbarItem }; [name: string]: { item: VueToolbarItem } | undefined }>,
  setup(props, { emit, slots }) {
    const __mkTheme = useTheme();
    const messages = useMessages();
    return () => {
      const parts = connectToolbar({ label: props.ariaLabel ?? messages().toolbarLabel, placement: props.placement });
      return h(
        'div',
        toPartProps(parts.root, __mkTheme.value),
        props.items.map((entry, index) => {
          if (entry === 'spacer') return h('span', { key: index, ...toPartProps(parts.spacer) });
          if ('slot' in entry) return (slots[entry.slot] as (() => VNodeChild) | undefined)?.() as never;
          return h(
            'div',
            { key: index, ...toPartProps(parts.group) },
            entry.map((item) => {
              const icon = slots.icon?.({ item }) as VNodeChild;
              const hasIcon = isShown(icon);
              const select = () => {
                item.onSelect?.();
                emit('select', item.id);
              };
              return h(
                item.href === undefined ? 'button' : 'a',
                { key: item.id, ...toPartProps(parts.getItem(item, hasIcon, select)) },
                hasIcon ? [h('span', toPartProps(parts.icon), [icon])] : item.label
              );
            })
          );
        })
      );
    };
  },
});

/* Navigation bar */

/**
 * @slot title - Name of the page, in place of the `title` prop.
 * @slot leading - Buttons at the start, such as `BackButton`. They share one piece of glass.
 * @slot trailing - Buttons at the end. They share one piece of glass.
 * @slot below - A row under the bar, such as a search field or tabs.
 */
export const NavigationBar = defineComponent({
  name: 'NavigationBar',
  props: {
    /** Name of the page. */
    title: { type: String, default: undefined },
    /** Small line under the title. */
    subtitle: { type: String, default: undefined },
    /** Shows the title large below the bar. It moves into the bar when the page scrolls. */
    largeTitle: { type: Boolean, default: false },
    /** Heading level of the title. */
    headingLevel: { type: Number as PropType<HeadingLevel>, default: 1 },
  },
  slots: Object as SlotsType<{ title: void; leading: void; trailing: void; below: void }>,
  setup(props, { slots }) {
    const __mkTheme = useTheme();
    const bar = ref<HTMLElement | null>(null);
    onMounted(() => {
      watch(
        () => props.largeTitle,
        (_large, _before, onCleanup) => onCleanup(bindNavigationBar(bar.value!)),
        { immediate: true, flush: 'post' }
      );
    });
    return () => {
      const parts = connectNavigationBar({ largeTitle: props.largeTitle });
      const title = slotOr(slots.title, props.title);
      const heading = `h${props.headingLevel}`;
      const group = (content: VNodeChild) => (isShown(content) ? h('div', toPartProps(parts.group), [content]) : null);
      const below = slots.below?.() as VNodeChild;
      return h('header', { ...toPartProps(parts.root, __mkTheme.value), ref: bar }, [
        h('div', toPartProps(parts.edge)),
        h('div', toPartProps(parts.row), [
          h('div', toPartProps(parts.leading), [group(slots.leading?.() as VNodeChild)]),
          h('div', toPartProps(parts.heading), [
            h(props.largeTitle ? 'span' : heading, toPartProps(parts.title), [title]),
            props.subtitle ? h('span', toPartProps(parts.subtitle), props.subtitle) : null,
          ]),
          h('div', toPartProps(parts.trailing), [group(slots.trailing?.() as VNodeChild)]),
        ]),
        props.largeTitle ? h(heading, toPartProps(parts.large), [title]) : null,
        isShown(below) ? h('div', toPartProps(parts.below), [below]) : null,
      ]);
    };
  },
});

export const BackButton = defineComponent({
  name: 'BackButton',
  props: {
    /** Name of the page before this one. */
    label: { type: String, default: undefined },
    /** Shows only the arrow. */
    iconOnly: { type: Boolean, default: undefined },
    /** Address of the page before this one. The button is then a link. */
    href: { type: String, default: undefined },
  },
  setup(props) {
    const __mkTheme = useTheme();
    const messages = useMessages();
    return () => {
      const label = props.label ?? messages().back;
      const iconOnly = props.iconOnly ?? props.label === undefined;
      return h(
        props.href === undefined ? 'button' : 'a',
        toPartProps(connectBackButton({ label, href: props.href, iconOnly })),
        [chevronLeftIcon(), iconOnly ? null : h('span', label)]
      );
    };
  },
});

/* Tab bar */

export interface VueTabBarItem {
  /** Identifies the tab. */
  value: string;
  /** Text under the icon. The `icon` slot gives the icon. */
  label: string;
  /** Address of the page. The tab is then a link. */
  href?: string;
  /** A count or a short text on the icon, or `true` for a dot. Numbers above 99 show as "99+". */
  badge?: string | number | boolean;
  /** What screen readers say for the badge, such as "3 unread messages". A dot is silent without it. */
  badgeLabel?: string;
  /** Shows the tab, but it cannot be chosen. */
  disabled?: boolean;
}

/**
 * @event update:modelValue - Another tab was chosen.
 * @event reselect - The chosen tab was pressed again, usually to scroll up.
 * @event action - The button in the middle of `notch` and `bump` was pressed.
 * @slot icon - Icon of a tab, above its label.
 * @slot action - A button of its own beside the bar, such as search. In `notch` and `bump` it is the icon of the button in the middle.
 */
export const TabBar = defineComponent({
  name: 'TabBar',
  props: {
    /** Tabs in order. Three to five fit well. */
    items: { type: Array as PropType<readonly VueTabBarItem[]>, required: true },
    /**
     * Shape of the bar. All but `capsule` are as wide as the page unless they are `floating`, and need icons:
     * - `capsule`: a floating capsule with the chosen tab filled
     * - `line`: a line on the edge slides to the chosen tab
     * - `pill`: a pill slides behind the chosen icon
     * - `swap`: the chosen icon turns into its label
     * - `expand`: the chosen tab widens and shows its label
     * - `curve`: the edge dips under the chosen icon, which rises
     * - `notch`: a cutout in the middle holds a button with the `action` slot
     * - `bump`: the edge swells around a button with the `action` slot
     */
    variant: { type: String as PropType<TabBarVariant>, default: 'capsule' },
    /** Rounds the bar and keeps it away from the edges. A `capsule` always floats. */
    floating: { type: Boolean, default: false },
    /** Name of the button in the middle, shown under it. `notch` and `bump` need it. */
    actionLabel: { type: String, default: undefined },
    /** Chosen tab. Use with `v-model`. With a value that no tab has, none is chosen. */
    modelValue: { type: String, default: undefined },
    /** Initially chosen tab without `v-model`. */
    defaultValue: { type: String, default: undefined },
    /** Fixes the bar to the bottom of the screen. */
    fixed: { type: Boolean, default: false },
    /** Makes the bar small while the page scrolls down. A bar as wide as the page slides away instead. */
    minimizeOnScroll: { type: Boolean, default: false },
    /** Name of the bar for screen readers. */
    ariaLabel: { type: String, default: undefined },
  },
  /** `action` when the button in the middle of `notch` and `bump` is pressed. */
  emits: ['update:modelValue', 'reselect', 'action'],
  slots: Object as SlotsType<{ icon: { item: VueTabBarItem; active: boolean }; action: void }>,
  setup(props, { emit, slots }) {
    const __mkTheme = useTheme();
    const root = ref<HTMLElement | null>(null);
    const own = ref(props.defaultValue ?? props.items.find((item) => !item.disabled)?.value);
    onMounted(() => {
      watch(
        () => props.minimizeOnScroll,
        (on, _before, onCleanup) => {
          if (on) onCleanup(bindTabBarMinimize(root.value!));
        },
        { immediate: true }
      );
    });
    return () => {
      const action = slots.action?.() as VNodeChild;
      const current = props.modelValue ?? own.value;
      const parts = connectTabBar({
        items: props.items,
        value: current,
        label: props.ariaLabel,
        variant: props.variant,
        floating: props.floating,
        hasAction: isShown(action),
        onAction: () => emit('action'),
        onReselect: (value) => emit('reselect', value),
        onSelect: (value) => {
          own.value = value;
          emit('update:modelValue', value);
        },
      });
      const tabs = props.items.map((item) => {
        const icon = slots.icon?.({ item, active: item.value === current }) as VNodeChild;
        const badge = parts.getBadge(item);
        return h(item.href === undefined ? 'button' : 'a', { key: item.value, ...toPartProps(parts.getTab(item)) }, [
          isShown(icon) ? h('span', toPartProps(parts.getIcon(item)), [icon]) : null,
          h('span', toPartProps(parts.getLabel(item)), item.label),
          badge ? h('span', toPartProps(badge.part), badge.text) : null,
        ]);
      });
      if (parts.middleAt !== undefined) {
        const button = [h('span', toPartProps(parts.disc), [action]), h('span', toPartProps(parts.middleLabel), props.actionLabel)];
        tabs.splice(parts.middleAt, 0, h('button', { key: 'mk-action', ...toPartProps(parts.middle) }, button));
      }
      return h('nav', { ...toPartProps(parts.root, __mkTheme.value), style: parts.place, 'data-fixed': props.fixed ? '' : undefined, ref: root }, [
        h('div', toPartProps(parts.bar), [
          parts.ground ? h('div', { key: 'mk-ground', ...toPartProps(parts.ground) }, [h('div', toPartProps(parts.surface))]) : null,
          parts.mark ? h('span', { key: 'mk-mark', ...toPartProps(parts.mark) }) : null,
          ...tabs,
        ]),
        isShown(action) && parts.middleAt === undefined ? h('div', toPartProps(parts.action), [action]) : null,
      ]);
    };
  },
});

/* Search field */

/**
 * @event update:modelValue - The text changed, by typing or by clearing it.
 * @event submit - Enter was pressed. Receives the text. The form around the field is not submitted.
 * @event cancel - The Cancel button was pressed. The field is already empty then.
 */
export const SearchField = defineComponent({
  name: 'SearchField',
  inheritAttrs: false,
  props: {
    /** Id of the field. Generated when left out. */
    id: { type: String, default: undefined },
    /** Text of the field. Use with `v-model`. */
    modelValue: { type: String, default: undefined },
    /** Initial text without `v-model`. */
    defaultValue: { type: String, default: undefined },
    /** Shows a Cancel button while the field is in use. It clears the field and leaves it. */
    cancelable: { type: Boolean, default: false },
    /** Text shown while the field is empty. Defaults to the built-in word for search. */
    placeholder: { type: String, default: undefined },
    /** Field name for form submission. */
    name: { type: String, default: undefined },
    /** Blocks the field. */
    disabled: { type: Boolean, default: false },
    /** Name of the field for screen readers. Defaults to the built-in word for search. */
    ariaLabel: { type: String, default: undefined },
  },
  emits: ['update:modelValue', 'submit', 'cancel'],
  setup(props, { attrs, emit, expose }) {
    const __mkTheme = useTheme();
    const generatedId = useId();
    const input = ref<HTMLInputElement | null>(null);
    const messages = useMessages();
    const { snapshot, send } = useMachine(createInputMachine, () => ({
      value: props.modelValue,
      defaultValue: props.defaultValue,
      disabled: props.disabled,
      clearable: true,
      onValueChange: (value: string) => emit('update:modelValue', value),
    }));
    const control = createSearchFieldControl({
      send,
      getInput: () => input.value,
      onSubmit: (value) => emit('submit', value),
      onCancel: () => emit('cancel'),
    });
    expose({ element: input, focus: () => input.value?.focus() });
    const usable = computed(() => Boolean(snapshot.value.value) && !snapshot.value.disabled);
    return () => {
      const { class: className, style, ...rest } = attrs;
      const text = messages();
      const parts = control.connect(snapshot.value, {
        id: props.id ?? generatedId,
        label: props.ariaLabel ?? text.search,
        placeholder: props.placeholder ?? text.search,
        clearLabel: text.clear,
        name: props.name,
      });
      return h('div', { ...mergeProps(toPartProps(parts.root, __mkTheme.value), { class: className as string }), style: style as string }, [
        h('div', toPartProps(parts.field), [
          h('span', toPartProps(parts.icon), [searchIcon()]),
          h('input', { ...mergeProps(toPartProps(parts.input), rest), ref: input }),
          usable.value ? h('button', toPartProps(parts.clear), [closeIcon()]) : null,
        ]),
        props.cancelable && (snapshot.value.focused || snapshot.value.value)
          ? h('button', toPartProps(parts.cancel), text.cancel)
          : null,
      ]);
    };
  },
});
