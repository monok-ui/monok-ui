import { defineComponent, h, type PropType } from 'vue';
import {
  createAngleSliderMachine,
  createGridListMachine,
  type GridListItem,
  type GridListSelectionMode,
} from '@monok-ui/core';
import { useMachine } from './use-machine.js';

export const MkAngleSlider = defineComponent({
  name: 'MkAngleSlider',
  props: {
    label: { type: String, default: 'Angle' },
    defaultValue: { type: Number, default: 0 },
    value: { type: Number, default: undefined },
    min: { type: Number, default: 0 },
    max: { type: Number, default: 360 },
    step: { type: Number, default: 1 },
    wrap: { type: Boolean, default: true },
    disabled: { type: Boolean, default: false },
  },
  emits: ['valueChange'],
  setup(props, { emit }) {
    const { snapshot, send } = useMachine(createAngleSliderMachine, () => ({
      defaultValue: props.defaultValue,
      value: props.value,
      min: props.min,
      max: props.max,
      step: props.step,
      wrap: props.wrap,
      disabled: props.disabled,
      onValueChange: (val: number) => emit('valueChange', val),
    }));

    return () =>
      h(
        'div',
        {
          'data-scope': 'angle-slider',
          'data-part': 'root',
          style: { '--mk-angle': snapshot.value.angleCss },
        },
        [
          h('div', { 'data-part': 'label' }, props.label),
          h('div', { 'data-part': 'control' }, [
            h('div', {
              role: 'slider',
              tabindex: snapshot.value.disabled ? -1 : 0,
              'aria-label': props.label,
              'aria-valuemin': snapshot.value.min,
              'aria-valuemax': snapshot.value.max,
              'aria-valuenow': snapshot.value.value,
              'aria-valuetext': `${snapshot.value.value}°`,
              'data-part': 'thumb',
              onKeydown: (e: KeyboardEvent) => {
                if (e.isComposing || e.keyCode === 229) return;
                send({ type: 'KEY_DOWN', key: e.key, shiftKey: e.shiftKey });
              },
            }),
          ]),
          h('output', { 'data-part': 'value' }, `${snapshot.value.value}°`),
        ]
      );
  },
});

export const MkGridList = defineComponent({
  name: 'MkGridList',
  props: {
    ariaLabel: { type: String, default: 'Items' },
    items: { type: Array as PropType<GridListItem[]>, required: true },
    selectionMode: { type: String as PropType<GridListSelectionMode>, default: 'multiple' },
    disabled: { type: Boolean, default: false },
  },
  emits: ['selectionChange', 'activate'],
  setup(props, { emit }) {
    const { snapshot, send } = useMachine(createGridListMachine, () => ({
      items: props.items,
      selectionMode: props.selectionMode,
      disabled: props.disabled,
      onSelectionChange: (ids: string[]) => emit('selectionChange', ids),
      onActivate: (id: string) => emit('activate', id),
    }));

    return () =>
      h(
        'div',
        {
          role: 'grid',
          'aria-label': props.ariaLabel,
          'data-scope': 'grid-list',
          'data-part': 'root',
        },
        snapshot.value.items.map((item) => {
          const selected = snapshot.value.selectedIds.includes(item.id);
          const focused = snapshot.value.focusedId === item.id;
          return h(
            'div',
            {
              key: item.id,
              role: 'row',
              tabindex: item.disabled || snapshot.value.disabled ? -1 : focused ? 0 : -1,
              'aria-selected': snapshot.value.selectionMode === 'none' ? undefined : selected,
              'data-part': 'item',
              'data-selected': selected ? 'true' : undefined,
              onClick: () => {
                send({ type: 'FOCUS_ITEM', id: item.id });
                send({ type: 'TOGGLE_SELECT', id: item.id });
              },
              onKeydown: (e: KeyboardEvent) => {
                if (e.isComposing || e.keyCode === 229) return;
                send({
                  type: 'KEY_DOWN',
                  key: e.key,
                  shiftKey: e.shiftKey,
                  ctrlKey: e.ctrlKey,
                  metaKey: e.metaKey,
                });
              },
            },
            [h('div', { role: 'gridcell', 'data-part': 'cell' }, item.textValue)]
          );
        })
      );
  },
});
