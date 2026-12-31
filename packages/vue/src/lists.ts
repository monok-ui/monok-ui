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
import {
  attachReorderDrag,
  connectColorWell,
  connectReorderList,
  DEFAULT_COLOR_SWATCHES,
  normalizeHexColor,
  toVueProps,
} from '@monok-ui/dom';
import { useTranslator } from './i18n.js';
import { isShown } from './internal/render.js';
import { MkPopover } from './popups.js';
import { useMachine } from './use-machine.js';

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

const gripIcon = () =>
  h(
    'svg',
    {
      width: 21,
      height: 14,
      viewBox: '0 0 21 14',
      fill: 'currentColor',
      'aria-hidden': 'true',
      focusable: 'false',
    },
    [
      h('rect', { x: 0, y: 1, width: 21, height: 1.5, rx: 0.75 }),
      h('rect', { x: 0, y: 6.25, width: 21, height: 1.5, rx: 0.75 }),
      h('rect', { x: 0, y: 11.5, width: 21, height: 1.5, rx: 0.75 }),
    ]
  );

const moveIcon = (path: string) =>
  h(
    'svg',
    {
      width: 14,
      height: 8,
      viewBox: '0 0 14 8',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': 1.75,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      'aria-hidden': 'true',
      focusable: 'false',
    },
    [h('path', { d: path })]
  );

/**
 * @event reorder - A row was moved, by dragging, with its buttons or by keyboard. Receives all ids in order.
 * @slot {{ item: VueReorderListItem; index: number }} item - Content of a row, in place of icon and text.
 */
export const MkReorderList = defineComponent({
  name: 'MkReorderList',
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

      return h('div', mergeProps(toVueProps(parts.root), rest), [
        h('p', toVueProps(parts.instructions), messages.reorderInstructions),
        h(
          'ul',
          { ...toVueProps(parts.list), ref: listRef },
          snapshot.value.items.map((row, index) => {
            const item = itemMap.get(row.id);
            if (!item) return null;
            return h('li', { key: row.id, ...toVueProps(parts.getItem(row)) }, [
              h(
                'div',
                toVueProps(parts.getContent()),
                slots.item
                  ? slots.item({ item, index })
                  : [
                      isShown(item.icon) ? h('span', toVueProps(parts.getIcon()), [item.icon]) : null,
                      h('span', toVueProps(parts.getText()), [
                        h('span', toVueProps(parts.getLabel()), item.label),
                        isShown(item.description)
                          ? h('span', toVueProps(parts.getDescription()), item.description)
                          : null,
                      ]),
                    ]
              ),
              h('button', toVueProps(parts.getMove(row, -1)), [moveIcon('M1 7l6-6 6 6')]),
              h('button', toVueProps(parts.getMove(row, 1)), [moveIcon('M1 1l6 6 6-6')]),
              h('button', toVueProps(parts.getGrip(row)), [gripIcon()]),
            ]);
          })
        ),
        h('div', toVueProps(parts.announcer), snapshot.value.announcement),
      ]);
    };
  },
});

/* ColorWell */

/**
 * @event update:modelValue - Another color was chosen. Receives it as uppercase `#RRGGBB`.
 */
export const MkColorWell = defineComponent({
  name: 'MkColorWell',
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

      const triggerBtn = h('button', mergeProps(toVueProps(parts.trigger), attrs), [
        h('span', toVueProps(parts.ring), [
          h('span', {
            ...toVueProps(parts.swatchPreview),
            style: { backgroundColor: currentValue.value },
          }),
        ]),
      ]);

      if (props.disabled) return triggerBtn;

      return h(
        MkPopover,
        { 'aria-label': props.label ?? messages.chooseColor },
        {
          trigger: () => triggerBtn,
          default: () =>
            h('div', toVueProps(parts.panel), [
              h(
                'div',
                toVueProps(parts.grid),
                parts.normalizedSwatches.map((hex, index) =>
                  h('button', {
                    key: `${hex}-${index}`,
                    ...toVueProps(parts.getSwatch(hex, index)),
                    style: { backgroundColor: hex },
                  })
                )
              ),
              h('div', toVueProps(parts.customRow), [
                h('label', toVueProps(parts.customLabel), [
                  h('span', messages.customColor),
                  h('input', toVueProps(parts.customInput)),
                ]),
              ]),
            ]),
        }
      );
    };
  },
});
