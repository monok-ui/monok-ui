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
import {
  bindNavigationBar,
  bindTabBarMinimize,
  connectBackButton,
  connectNavigationBar,
  connectTabBar,
  connectToolbar,
  createSearchFieldControl,
  toVueProps,
  type HeadingLevel,
} from '@monok-ui/dom';
import { useMessages } from './i18n.js';
import { chevronLeftIcon, closeIcon, isShown, searchIcon, slotOr } from './internal/render.js';
import { useMachine } from './use-machine.js';

/* Toolbar */

export interface VueToolbarItem {
  /** Identifies the button. */
  id: string;
  /** Text of the button, or its name when the `icon` slot gives it an icon. */
  label: string;
  /** Turns the button into a link. */
  href?: string;
  disabled?: boolean;
  /** Marks a button that is switched on. */
  pressed?: boolean;
  onSelect?: () => void;
}

/** Buttons that share one piece of glass, `'spacer'` for the room between, or the name of a slot. */
export type VueToolbarEntry = readonly VueToolbarItem[] | 'spacer' | { slot: string };

export const MkToolbar = defineComponent({
  name: 'MkToolbar',
  props: {
    /** What is in the bar, in order. */
    items: { type: Array as PropType<readonly VueToolbarEntry[]>, required: true },
    /** Fixes the bar to an edge of the screen. */
    placement: { type: String as PropType<'top' | 'bottom'>, default: undefined },
    ariaLabel: { type: String, default: undefined },
  },
  emits: ['select'],
  slots: Object as SlotsType<{ icon: { item: VueToolbarItem }; [name: string]: { item: VueToolbarItem } | undefined }>,
  setup(props, { emit, slots }) {
    const messages = useMessages();
    return () => {
      const parts = connectToolbar({ label: props.ariaLabel ?? messages().toolbarLabel, placement: props.placement });
      return h(
        'div',
        toVueProps(parts.root),
        props.items.map((entry, index) => {
          if (entry === 'spacer') return h('span', { key: index, ...toVueProps(parts.spacer) });
          if ('slot' in entry) return (slots[entry.slot] as (() => VNodeChild) | undefined)?.() as never;
          return h(
            'div',
            { key: index, ...toVueProps(parts.group) },
            entry.map((item) => {
              const icon = slots.icon?.({ item }) as VNodeChild;
              const hasIcon = isShown(icon);
              const select = () => {
                item.onSelect?.();
                emit('select', item.id);
              };
              return h(
                item.href === undefined ? 'button' : 'a',
                { key: item.id, ...toVueProps(parts.getItem(item, hasIcon, select)) },
                hasIcon ? [h('span', toVueProps(parts.icon), [icon])] : item.label
              );
            })
          );
        })
      );
    };
  },
});

/* Navigation bar */

export const MkNavigationBar = defineComponent({
  name: 'MkNavigationBar',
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
      const group = (content: VNodeChild) => (isShown(content) ? h('div', toVueProps(parts.group), [content]) : null);
      const below = slots.below?.() as VNodeChild;
      return h('header', { ...toVueProps(parts.root), ref: bar }, [
        h('div', toVueProps(parts.edge)),
        h('div', toVueProps(parts.row), [
          h('div', toVueProps(parts.leading), [group(slots.leading?.() as VNodeChild)]),
          h('div', toVueProps(parts.heading), [
            h(props.largeTitle ? 'span' : heading, toVueProps(parts.title), [title]),
            props.subtitle ? h('span', toVueProps(parts.subtitle), props.subtitle) : null,
          ]),
          h('div', toVueProps(parts.trailing), [group(slots.trailing?.() as VNodeChild)]),
        ]),
        props.largeTitle ? h(heading, toVueProps(parts.large), [title]) : null,
        isShown(below) ? h('div', toVueProps(parts.below), [below]) : null,
      ]);
    };
  },
});

export const MkBackButton = defineComponent({
  name: 'MkBackButton',
  props: {
    /** Name of the page before this one. */
    label: { type: String, default: undefined },
    /** Shows only the arrow. */
    iconOnly: { type: Boolean, default: undefined },
    /** Address of the page before this one. The button is then a link. */
    href: { type: String, default: undefined },
  },
  setup(props) {
    const messages = useMessages();
    return () => {
      const label = props.label ?? messages().back;
      const iconOnly = props.iconOnly ?? props.label === undefined;
      return h(
        props.href === undefined ? 'button' : 'a',
        toVueProps(connectBackButton({ label, href: props.href, iconOnly })),
        [chevronLeftIcon(), iconOnly ? null : h('span', label)]
      );
    };
  },
});

/* Tab bar */

export interface VueTabBarItem {
  value: string;
  /** Text under the icon. The `icon` slot gives the icon. */
  label: string;
  /** Address of the page. The tab is then a link. */
  href?: string;
  /** Small text on the icon, such as a count. */
  badge?: string | number;
  disabled?: boolean;
}

export const MkTabBar = defineComponent({
  name: 'MkTabBar',
  props: {
    /** Tabs in order. Three to five fit well. */
    items: { type: Array as PropType<readonly VueTabBarItem[]>, required: true },
    /** Chosen tab. Use with `v-model`. */
    modelValue: { type: String, default: undefined },
    /** Initially chosen tab without `v-model`. */
    defaultValue: { type: String, default: undefined },
    /** Fixes the bar to the bottom of the screen. */
    fixed: { type: Boolean, default: false },
    /** Makes the bar small while the page scrolls down. */
    minimizeOnScroll: { type: Boolean, default: false },
    ariaLabel: { type: String, default: undefined },
  },
  emits: ['update:modelValue', 'reselect'],
  slots: Object as SlotsType<{ icon: { item: VueTabBarItem }; action: void }>,
  setup(props, { emit, slots }) {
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
      const parts = connectTabBar({
        value: props.modelValue ?? own.value,
        label: props.ariaLabel,
        onReselect: (value) => emit('reselect', value),
        onSelect: (value) => {
          own.value = value;
          emit('update:modelValue', value);
        },
      });
      const action = slots.action?.() as VNodeChild;
      return h('nav', { ...toVueProps(parts.root), 'data-fixed': props.fixed ? '' : undefined, ref: root }, [
        h(
          'div',
          toVueProps(parts.bar),
          props.items.map((item) => {
            const icon = slots.icon?.({ item }) as VNodeChild;
            return h(item.href === undefined ? 'button' : 'a', { key: item.value, ...toVueProps(parts.getTab(item)) }, [
              isShown(icon) ? h('span', toVueProps(parts.icon), [icon]) : null,
              h('span', toVueProps(parts.label), item.label),
              item.badge === undefined ? null : h('span', toVueProps(parts.badge), String(item.badge)),
            ]);
          })
        ),
        isShown(action) ? h('div', toVueProps(parts.action), [action]) : null,
      ]);
    };
  },
});

/* Search field */

export const MkSearchField = defineComponent({
  name: 'MkSearchField',
  inheritAttrs: false,
  props: {
    id: { type: String, default: undefined },
    /** Text of the field. Use with `v-model`. */
    modelValue: { type: String, default: undefined },
    /** Initial text without `v-model`. */
    defaultValue: { type: String, default: undefined },
    /** Shows a Cancel button while the field is in use. It clears the field and leaves it. */
    cancelable: { type: Boolean, default: false },
    placeholder: { type: String, default: undefined },
    name: { type: String, default: undefined },
    disabled: { type: Boolean, default: false },
    ariaLabel: { type: String, default: undefined },
  },
  emits: ['update:modelValue', 'submit', 'cancel'],
  setup(props, { attrs, emit, expose }) {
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
      return h('div', { ...toVueProps(parts.root), class: className as string, style: style as string }, [
        h('div', toVueProps(parts.field), [
          h('span', toVueProps(parts.icon), [searchIcon()]),
          h('input', { ...mergeProps(toVueProps(parts.input), rest), ref: input }),
          usable.value ? h('button', toVueProps(parts.clear), [closeIcon()]) : null,
        ]),
        props.cancelable && (snapshot.value.focused || snapshot.value.value)
          ? h('button', toVueProps(parts.cancel), text.cancel)
          : null,
      ]);
    };
  },
});
