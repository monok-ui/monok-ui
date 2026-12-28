import { defineComponent, h, type PropType } from 'vue';
import {
  createColorSwatchPickerMachine,
  createNavigationRailMachine,
  type ColorSwatchItem,
  type NavigationLayoutMode,
  type NavigationRailItem,
} from '@monok-ui/core';
import { isImeComposing } from '@monok-ui/dom';
import { useMachine } from './use-machine.js';

export const MkColorSwatchPicker = defineComponent({
  name: 'MkColorSwatchPicker',
  props: {
    swatches: { type: Array as PropType<ColorSwatchItem[]>, required: true },
    defaultValue: { type: String as PropType<string | null>, default: null },
    columns: { type: Number, default: 4 },
    direction: { type: String as PropType<'ltr' | 'rtl'>, default: 'ltr' },
    disabled: { type: Boolean, default: false },
    ariaLabel: { type: String, default: 'Choose color' },
  },
  emits: ['valueChange'],
  setup(props, { emit }) {
    const { snapshot, send } = useMachine(createColorSwatchPickerMachine, () => ({
      swatches: props.swatches,
      defaultValue: props.defaultValue,
      columns: props.columns,
      direction: props.direction,
      disabled: props.disabled,
      onValueChange: (hex: string, item: ColorSwatchItem) => emit('valueChange', hex, item),
    }));

    return () =>
      h(
        'div',
        {
          role: 'radiogroup',
          'aria-label': props.ariaLabel,
          'data-scope': 'color-swatch-picker',
          'data-part': 'root',
          style: {
            display: 'grid',
            gridTemplateColumns: `repeat(${snapshot.value.columns}, minmax(32px, auto))`,
            gap: '8px',
          },
        },
        snapshot.value.items.map((item, idx) =>
          h(
            'button',
            {
              key: item.value,
              type: 'button',
              role: 'radio',
              'aria-label': `${item.label} (${item.value})`,
              'aria-checked': item.selected,
              disabled: item.disabled,
              tabindex: item.disabled ? -1 : item.focused ? 0 : -1,
              'data-part': 'swatch',
              'data-value': item.value,
              'data-selected': item.selected ? 'true' : undefined,
              style: {
                backgroundColor: item.value,
                color: item.textColor,
                inlineSize: '32px',
                blockSize: '32px',
                borderRadius: '999px',
              },
              onFocus: () => send({ type: 'FOCUS_INDEX', index: idx }),
              onClick: () => send({ type: 'SELECT_INDEX', index: idx }),
              onKeydown: (e: KeyboardEvent) => {
                if (isImeComposing(e)) return;
                if (
                  e.key === 'ArrowRight' ||
                  e.key === 'ArrowLeft' ||
                  e.key === 'ArrowUp' ||
                  e.key === 'ArrowDown' ||
                  e.key === 'Home' ||
                  e.key === 'End' ||
                  e.key === 'Enter' ||
                  e.key === ' '
                ) {
                  e.preventDefault();
                  send({ type: 'KEY', key: e.key });
                }
              },
            },
            item.selected ? '✓' : ''
          )
        )
      );
  },
});

export const MkNavigationRail = defineComponent({
  name: 'MkNavigationRail',
  props: {
    items: { type: Array as PropType<NavigationRailItem[]>, required: true },
    defaultActiveId: { type: String as PropType<string | null>, default: null },
    viewportWidthPx: { type: Number, default: 1280 },
    ariaLabel: { type: String, default: 'Primary navigation' },
  },
  emits: ['activeChange', 'modeChange'],
  setup(props, { emit }) {
    const { snapshot, send } = useMachine(createNavigationRailMachine, () => ({
      items: props.items,
      defaultActiveId: props.defaultActiveId,
      viewportWidthPx: props.viewportWidthPx,
      onActiveChange: (id: string) => emit('activeChange', id),
      onModeChange: (mode: NavigationLayoutMode) => emit('modeChange', mode),
    }));

    return () =>
      h(
        'nav',
        {
          'aria-label': props.ariaLabel,
          'data-scope': 'navigation-rail',
          'data-part': 'root',
          'data-mode': snapshot.value.mode,
          'data-bottom-bar': snapshot.value.isBottomBar ? 'true' : undefined,
        },
        [
          !snapshot.value.isBottomBar
            ? h(
                'button',
                {
                  type: 'button',
                  'data-part': 'toggle',
                  'aria-expanded': snapshot.value.mode === 'expanded',
                  onClick: () => send({ type: 'TOGGLE_EXPANDED' }),
                },
                snapshot.value.mode === 'expanded' ? '«' : '»'
              )
            : null,
          ...props.items.map((item) => {
            const active = snapshot.value.activeId === item.id;
            const focused = snapshot.value.focusedId === item.id;
            return h(
              'button',
              {
                key: item.id,
                type: 'button',
                'data-part': 'item',
                'data-active': active ? 'true' : undefined,
                'aria-current': active ? 'page' : undefined,
                'aria-label': item.label,
                disabled: item.disabled,
                tabindex: item.disabled ? -1 : focused ? 0 : -1,
                onClick: () => send({ type: 'SELECT', id: item.id }),
                onKeydown: (e: KeyboardEvent) => {
                  if (isImeComposing(e)) return;
                  if (
                    e.key === 'ArrowDown' ||
                    e.key === 'ArrowUp' ||
                    e.key === 'ArrowLeft' ||
                    e.key === 'ArrowRight' ||
                    e.key === 'Home' ||
                    e.key === 'End' ||
                    e.key === 'Enter' ||
                    e.key === ' '
                  ) {
                    e.preventDefault();
                    send({ type: 'KEY', key: e.key });
                  }
                },
              },
              snapshot.value.showLabels ? item.label : item.label.slice(0, 1).toUpperCase()
            );
          }),
        ]
      );
  },
});
