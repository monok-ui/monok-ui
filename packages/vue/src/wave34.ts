import { defineComponent, h, type PropType } from 'vue';
import {
  createMenubarMachine,
  createRangeSliderMachine,
  type MenubarTriggerSpec,
  type RangeThumb,
} from '@monok-ui/core';
import { isImeComposing } from '@monok-ui/dom';
import { useMachine } from './use-machine.js';

export const MkRangeSlider = defineComponent({
  name: 'MkRangeSlider',
  props: {
    defaultValue: { type: Array as unknown as PropType<[number, number]>, default: () => [20, 80] },
    min: { type: Number, default: 0 },
    max: { type: Number, default: 100 },
    step: { type: Number, default: 1 },
    minDistance: { type: Number, default: 0 },
    direction: { type: String as PropType<'ltr' | 'rtl'>, default: 'ltr' },
    disabled: { type: Boolean, default: false },
    ariaLabel: { type: String, default: 'Range' },
    startLabel: { type: String, default: 'Minimum' },
    endLabel: { type: String, default: 'Maximum' },
  },
  emits: ['valueChange'],
  setup(props, { emit }) {
    const { snapshot, send } = useMachine(createRangeSliderMachine, () => ({
      defaultValue: props.defaultValue,
      min: props.min,
      max: props.max,
      step: props.step,
      minDistance: props.minDistance,
      direction: props.direction,
      disabled: props.disabled,
      onValueChange: (val: [number, number]) => emit('valueChange', val),
    }));

    const onThumbKey = (thumb: RangeThumb) => (e: KeyboardEvent) => {
      if (isImeComposing(e)) return;
      if (
        e.key === 'ArrowLeft' ||
        e.key === 'ArrowRight' ||
        e.key === 'ArrowUp' ||
        e.key === 'ArrowDown' ||
        e.key === 'PageUp' ||
        e.key === 'PageDown' ||
        e.key === 'Home' ||
        e.key === 'End'
      ) {
        e.preventDefault();
        send({ type: 'KEY', thumb, key: e.key });
      }
    };

    return () =>
      h(
        'div',
        {
          role: 'group',
          'aria-label': props.ariaLabel,
          'data-scope': 'range-slider',
          'data-part': 'root',
          'data-disabled': snapshot.value.disabled ? 'true' : undefined,
        },
        [
          h('div', { 'data-part': 'track' }, [
            h('div', {
              'data-part': 'range',
              style: {
                insetInlineStart: `${snapshot.value.startRatio * 100}%`,
                inlineSize: `${Math.max(0, (snapshot.value.endRatio - snapshot.value.startRatio) * 100)}%`,
              },
            }),
            h('div', {
              role: 'slider',
              'data-part': 'thumb',
              'data-thumb': 'start',
              'aria-label': props.startLabel,
              'aria-valuemin': snapshot.value.min,
              'aria-valuemax': snapshot.value.end,
              'aria-valuenow': snapshot.value.start,
              tabindex: snapshot.value.disabled ? -1 : 0,
              style: { insetInlineStart: `${snapshot.value.startRatio * 100}%` },
              onFocus: () => send({ type: 'FOCUS_THUMB', thumb: 'start' }),
              onKeydown: onThumbKey('start'),
            }),
            h('div', {
              role: 'slider',
              'data-part': 'thumb',
              'data-thumb': 'end',
              'aria-label': props.endLabel,
              'aria-valuemin': snapshot.value.start,
              'aria-valuemax': snapshot.value.max,
              'aria-valuenow': snapshot.value.end,
              tabindex: snapshot.value.disabled ? -1 : 0,
              style: { insetInlineStart: `${snapshot.value.endRatio * 100}%` },
              onFocus: () => send({ type: 'FOCUS_THUMB', thumb: 'end' }),
              onKeydown: onThumbKey('end'),
            }),
          ]),
        ]
      );
  },
});

export const MkMenubar = defineComponent({
  name: 'MkMenubar',
  props: {
    menus: { type: Array as PropType<MenubarTriggerSpec[]>, required: true },
    direction: { type: String as PropType<'ltr' | 'rtl'>, default: 'ltr' },
    loopFocus: { type: Boolean, default: true },
    ariaLabel: { type: String, default: 'Application menu' },
  },
  emits: ['select'],
  setup(props, { emit }) {
    const { snapshot, send } = useMachine(createMenubarMachine, () => ({
      menus: props.menus,
      direction: props.direction,
      loopFocus: props.loopFocus,
      onSelect: (menuId: string, itemId: string) => emit('select', menuId, itemId),
    }));

    return () =>
      h(
        'div',
        { role: 'menubar', 'aria-label': props.ariaLabel, 'data-scope': 'menubar', 'data-part': 'root' },
        props.menus.map((menu) => {
          const isOpen = snapshot.value.openMenuId === menu.id;
          const isFocused = snapshot.value.focusedMenuId === menu.id;
          return h('div', { key: menu.id, 'data-part': 'menu-group' }, [
            h(
              'button',
              {
                type: 'button',
                role: 'menuitem',
                'aria-haspopup': 'menu',
                'aria-expanded': isOpen,
                disabled: menu.disabled,
                tabindex: menu.disabled ? -1 : isFocused ? 0 : -1,
                'data-part': 'trigger',
                'data-open': isOpen ? 'true' : undefined,
                onFocus: () => send({ type: 'FOCUS_MENU', menuId: menu.id }),
                onClick: () =>
                  isOpen
                    ? send({ type: 'CLOSE_ALL' })
                    : send({ type: 'OPEN_MENU', menuId: menu.id }),
                onKeydown: (e: KeyboardEvent) => {
                  if (isImeComposing(e)) return;
                  e.preventDefault();
                  send({ type: 'KEY', key: e.key });
                },
              },
              menu.label
            ),
            isOpen
              ? h(
                  'div',
                  { role: 'menu', 'data-part': 'popup', 'aria-label': menu.label },
                  menu.items.map((item) =>
                    h(
                      'button',
                      {
                        key: item.id,
                        type: 'button',
                        role: 'menuitem',
                        disabled: item.disabled,
                        'data-part': 'item',
                        'data-highlighted': snapshot.value.focusedItemId === item.id ? 'true' : undefined,
                        onClick: () => send({ type: 'SELECT_ITEM', menuId: menu.id, itemId: item.id }),
                        onKeydown: (e: KeyboardEvent) => {
                          if (isImeComposing(e)) return;
                          e.preventDefault();
                          send({ type: 'KEY', key: e.key });
                        },
                      },
                      item.label
                    )
                  )
                )
              : null,
          ]);
        })
      );
  },
});
