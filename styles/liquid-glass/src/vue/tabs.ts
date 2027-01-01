import { defineComponent, h, useId, type PropType } from 'vue';
import { createTabsMachine, type TabItemSpec, type TabsActivationMode, type TabsOrientation } from '@monok-ui/core';
import { createTabsControl } from '@monok-ui/dom';
import { toPartProps, partClass, useTheme } from './theme.js';
import { useMachine } from '@monok-ui/adapters/vue';

export interface VueTabItem extends TabItemSpec {
  /** Text of the tab. */
  label: string;
  /** Panel text. For anything richer, use a slot named after the tab's `value`. */
  content?: string;
}

/**
 * A slot named after the `value` of a tab fills its panel, in place of its `content`.
 *
 * @event update:modelValue - Another tab was selected.
 * @event change - Fires together with `update:modelValue`, for use without `v-model`.
 */
export const Tabs = defineComponent({
  name: 'Tabs',
  props: {
    /** Selected tab. Use with `v-model`. */
    modelValue: { type: String, default: undefined },
    /** Initially selected tab. Defaults to the first enabled one. */
    defaultValue: { type: String, default: undefined },
    /** Tabs in order. */
    items: { type: Array as PropType<VueTabItem[]>, required: true },
    /** Accessible name for the row of tabs. */
    label: { type: String, default: undefined },
    /** Row or column of tabs. */
    orientation: { type: String as PropType<TabsOrientation>, default: 'horizontal' },
    /** `manual` waits for Enter or Space instead of selecting on arrow keys. */
    activationMode: { type: String as PropType<TabsActivationMode>, default: 'automatic' },
    /** Arrow keys wrap around at the ends. */
    loop: { type: Boolean, default: true },
  },
  emits: ['update:modelValue', 'change'],
  setup(props, { emit, slots }) {
    const __mkTheme = useTheme();
    const { snapshot, send, machine } = useMachine(createTabsMachine, () => ({
      value: props.modelValue,
      defaultValue: props.defaultValue,
      items: props.items.map(({ value, disabled }) => ({ value, disabled })),
      orientation: props.orientation,
      activationMode: props.activationMode,
      loop: props.loop,
      onValueChange: (value: string) => {
        emit('update:modelValue', value);
        emit('change', value);
      },
    }));
    const control = createTabsControl({ id: useId(), send, getSnapshot: machine.getSnapshot });

    return () => {
      const parts = control.connect(snapshot.value, { label: props.label });
      return h('div', toPartProps(parts.root, __mkTheme.value), [
        h(
          'div',
          toPartProps(parts.list),
          props.items.map((item) =>
            h('button', { key: item.value, ...toPartProps(parts.getTriggerProps(item)) }, item.label)
          )
        ),
        ...props.items.map((item) =>
          h(
            'div',
            { key: item.value, ...toPartProps(parts.getPanelProps(item.value)) },
            slots[item.value]?.() ?? item.content
          )
        ),
      ]);
    };
  },
});
