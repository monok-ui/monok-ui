<template>
  <view :class="part('tabs', 'root')">
    <scroll-view scroll-x style="width: 100%">
      <view :class="part('tabs', 'list')" style="display: inline-flex" role="tablist" :aria-label="label">
        <view
          v-for="item in items"
          :key="item.value"
          :class="triggerClass(item)"
          role="tab"
          :aria-selected="item.value === snapshot.value"
          :aria-disabled="Boolean(item.disabled)"
          @tap="onSelect(item)"
        >
          {{ item.label }}
        </view>
      </view>
    </scroll-view>
    <view :class="part('tabs', 'panel')" role="tabpanel">
      <text v-if="content">{{ content }}</text>
      <slot />
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { createTabsMachine } from '@monok-ui/core/tabs';
import { useMachine, usePart } from './internal/shared';

const part = usePart();

export interface MkTabItem {
  /** Unique value of the tab. */
  value: string;
  /** Text of the tab. */
  label: string;
  /** Panel text. For anything richer, use the default slot and `v-if` on the selected value. */
  content?: string;
  /** Shows the tab, but it cannot be selected. */
  disabled?: boolean;
}

export interface MkTabsProps {
  /** Tabs in order, each with a label and, when it is only text, its panel content. */
  items: MkTabItem[];
  /** Selected tab. Use with `v-model`. */
  modelValue?: string;
  /** Initially selected tab. Defaults to the first enabled one. */
  defaultValue?: string;
  /** Accessible name for the row of tabs. */
  label?: string;
}

/** @slot default - Panel content, shown for every tab. Use `v-if` on the selected value inside it. */
const props = withDefaults(defineProps<MkTabsProps>(), {
  modelValue: undefined,
  defaultValue: undefined,
  label: undefined,
});
const emit = defineEmits<{
  /** Another tab was selected. */
  (e: 'update:modelValue', value: string): void;
  /** Fires together with `update:modelValue`, for use without `v-model`. */
  (e: 'change', value: string): void;
}>();

const { snapshot, send } = useMachine(createTabsMachine, () => ({
  value: props.modelValue,
  defaultValue: props.defaultValue,
  items: props.items.map(({ value, disabled }) => ({ value, disabled })),
  onValueChange: (value: string) => {
    emit('update:modelValue', value);
    emit('change', value);
  },
}));
const content = computed(
  () => props.items.find((item) => item.value === snapshot.value.value)?.content ?? ''
);
const triggerClass = (item: MkTabItem) =>
  part('tabs', 'trigger', {
    state: item.value === snapshot.value.value ? 'active' : 'inactive',
    disabled: item.disabled,
  });
const onSelect = (item: MkTabItem) => {
  if (!item.disabled) send({ type: 'SELECT', value: item.value });
};
</script>
