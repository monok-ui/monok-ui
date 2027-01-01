import {
  computed,
  defineComponent,
  h,
  mergeProps,
  onBeforeUnmount,
  onMounted,
  ref,
  useId,
  type PropType,
  type VNodeChild,
} from 'vue';
import { createReorderMachine } from '@monok-ui/core';
import { attachReorderDrag, connectColorWell, connectReorderList, DEFAULT_COLOR_SWATCHES, normalizeHexColor } from '@monok-ui/dom';
import { toPartProps, partClass, useTheme } from './theme.js';
import { useTranslator } from './theme.js';
import { isShown } from './render.js';
import { Popover } from './popups.js';
import { useMachine } from '@monok-ui/adapters/vue';

/* ReorderList */

export interface VueReorderListItem {
  /** Identifies the row. */
  id: string;
  /** Main text of the row. */
  label: string;
  /** Smaller text under the label. */
  description?: string;
  /** Icon at the start. */
  icon?: VNodeChild;
  /** Shows the row, but it cannot be moved. */
  disabled?: boolean;
}

import { gripIcon, moveDownIcon, moveUpIcon } from './icons.js';

const moveIcon = (d: string) => (d.startsWith('M1 7') ? moveUpIcon() : moveDownIcon());

/**
 * @event reorder - A row was moved, by dragging, with its buttons or by keyboard. Receives all ids in order.
 * @slot {{ item: VueReorderListItem; index: number }} item - Content of a row, in place of icon and text.
 */
export const ReorderList = defineComponent({
  name: 'ReorderList',
  inheritAttrs: false,
  props: {
    /** Ordered items displayed as draggable rows. */
    items: { type: Array as PropType<readonly VueReorderListItem[]>, required: true },
    /** Disables dragging and keyboard reordering. */
    disabled: { type: Boolean, default: false },
    /** Accessible name for the list. */
    ariaLabel: { type: String, default: undefined },
  },
  emits: ['reorder'],
  setup(props, { attrs, emit, slots }) {
    const __mkTheme = useTheme();
    const translator = useTranslator();
    const instructionsId = useId();
    const listRef = ref<HTMLElement | null>(null);
    let dragController: ReturnType<typeof attachReorderDrag> | null = null;

    const { snapshot, send } = useMachine(createReorderMachine, () => ({
      items: props.items.map(({ id, label, disabled }) => ({ id, label, disabled })),
      disabled: props.disabled,
      messages: translator().messages,
      onReorder: (ids: string[]) => emit('reorder', ids),
    }));

    onMounted(() => {
      if (!listRef.value) return;
      dragController = attachReorderDrag(listRef.value, {
        isDisabled: () => props.disabled,
        onMove: (id, toIndex) => {
          send({ type: 'PICK_UP', id });
          send({ type: 'MOVE_TO', index: toIndex });
          send({ type: 'DROP' });
        },
      });
    });

    onBeforeUnmount(() => {
      dragController?.destroy();
      dragController = null;
    });

    return () => {
      const { messages, t } = translator();
      const { 'aria-label': attrLabel, ...rest } = attrs;
      const itemMap = new Map(props.items.map((item) => [item.id, item]));
      const parts = connectReorderList(snapshot.value, send, {
        label: props.ariaLabel ?? (attrLabel as string | undefined) ?? messages.actions,
        instructionsId,
        gripLabel: (itemLabel) => t('reorderGrip', { label: itemLabel }),
        moveUpLabel: (itemLabel) => `${messages.moveUp}: ${itemLabel}`,
        moveDownLabel: (itemLabel) => `${messages.moveDown}: ${itemLabel}`,
      });

      return h('div', mergeProps(toPartProps(parts.root, __mkTheme.value), rest), [
        h('p', toPartProps(parts.instructions), messages.reorderInstructions),
        h(
          'ul',
          { ...toPartProps(parts.list), ref: listRef },
          snapshot.value.items.map((row, index) => {
            const item = itemMap.get(row.id);
            if (!item) return null;
            return h('li', { key: row.id, ...toPartProps(parts.getItem(row)) }, [
              h(
                'div',
                toPartProps(parts.getContent()),
                slots.item
                  ? slots.item({ item, index })
                  : [
                      isShown(item.icon) ? h('span', toPartProps(parts.getIcon()), [item.icon]) : null,
                      h('span', toPartProps(parts.getText()), [
                        h('span', toPartProps(parts.getLabel()), item.label),
                        isShown(item.description)
                          ? h('span', toPartProps(parts.getDescription()), item.description)
                          : null,
                      ]),
                    ]
              ),
              h('button', toPartProps(parts.getMove(row, -1)), [moveIcon('M1 7l6-6 6 6')]),
              h('button', toPartProps(parts.getMove(row, 1)), [moveIcon('M1 1l6 6 6-6')]),
              h('button', toPartProps(parts.getGrip(row)), [gripIcon()]),
            ]);
          })
        ),
        h('div', toPartProps(parts.announcer), snapshot.value.announcement),
      ]);
    };
  },
});

/* ColorWell */

/**
 * @event update:modelValue - Another color was chosen. Receives it as uppercase `#RRGGBB`.
 */
export const ColorWell = defineComponent({
  name: 'ColorWell',
  inheritAttrs: false,
  props: {
    /** Controlled hex color (`#RRGGBB`). Use with `v-model`. */
    modelValue: { type: String, default: undefined },
    /** Initial hex color when uncontrolled. */
    defaultValue: { type: String, default: '#007AFF' },
    /** Accessible name for the color well and swatch radio group. */
    label: { type: String, default: undefined },
    /** Preset hex colors displayed inside the popover grid. */
    swatches: { type: Array as PropType<readonly string[]>, default: () => DEFAULT_COLOR_SWATCHES },
    /** Disables opening the picker. */
    disabled: { type: Boolean, default: false },
  },
  emits: ['update:modelValue'],
  setup(props, { attrs, emit }) {
    const __mkTheme = useTheme();
    const translator = useTranslator();
    const innerValue = ref(normalizeHexColor(props.defaultValue));
    const currentValue = computed(() =>
      props.modelValue !== undefined ? normalizeHexColor(props.modelValue) : innerValue.value
    );

    const commit = (next: string) => {
      const prev = currentValue.value;
      const hex = normalizeHexColor(next, prev);
      if (props.modelValue === undefined) innerValue.value = hex;
      if (hex !== prev) emit('update:modelValue', hex);
    };

    return () => {
      const { messages, direction } = translator();
      const parts = connectColorWell({
        value: currentValue.value,
        label: props.label ?? messages.chooseColor,
        customLabel: messages.customColor,
        disabled: props.disabled,
        swatches: props.swatches,
        direction,
        onSelect: commit,
      });

      const triggerBtn = h('button', mergeProps(toPartProps(parts.trigger, __mkTheme.value), attrs), [
        h('span', toPartProps(parts.ring), [
          h('span', {
            ...toPartProps(parts.swatchPreview),
            style: { backgroundColor: currentValue.value },
          }),
        ]),
      ]);

      if (props.disabled) return triggerBtn;

      return h(
        Popover,
        { 'aria-label': props.label ?? messages.chooseColor },
        {
          trigger: () => triggerBtn,
          default: () =>
            h('div', toPartProps(parts.panel), [
              h(
                'div',
                toPartProps(parts.grid),
                parts.normalizedSwatches.map((hex, index) =>
                  h('button', {
                    key: `${hex}-${index}`,
                    ...toPartProps(parts.getSwatch(hex, index)),
                    style: { backgroundColor: hex },
                  })
                )
              ),
              h('div', toPartProps(parts.customRow), [
                h('label', toPartProps(parts.customLabel), [
                  h('span', messages.customColor),
                  h('input', toPartProps(parts.customInput)),
                ]),
              ]),
            ]),
        }
      );
    };
  },
});
