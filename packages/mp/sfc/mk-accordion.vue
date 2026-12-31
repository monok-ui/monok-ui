<template>
  <view :class="part('accordion', 'root')">
    <view v-for="item in items" :key="item.value" :class="part('accordion', 'item')">
      <view
        :class="part('accordion', 'trigger', { state: isOpen(item.value) ? 'open' : 'closed', disabled: item.disabled })"
        :hover-class="item.disabled ? 'none' : 'mk-pressed'"
        role="button"
        :aria-expanded="isOpen(item.value)"
        :aria-disabled="Boolean(item.disabled)"
        @tap="onToggle(item)"
      >
        <text :class="part('accordion', 'title')">{{ item.title }}</text>
        <view
          :class="part('accordion', 'indicator', { state: isOpen(item.value) ? 'open' : 'closed' })"
          aria-hidden="true"
        >
          <view :class="part('accordion', 'chevron')" />
        </view>
      </view>
      <view v-if="isOpen(item.value)" :class="part('accordion', 'content')">
        <text>{{ item.content }}</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { createAccordionMachine } from '@monok-ui/core/accordion';
import { useMachine, usePart } from './internal/shared';

const part = usePart();

export interface MkAccordionItem {
  /** Unique item identifier. */
  value: string;
  /** Row heading text. */
  title: string;
  /** Collapsible content text. */
  content: string;
  /** Disables expanding or collapsing this row. */
  disabled?: boolean;
}

export interface MkAccordionProps {
  /** Sections rendered inside the accordion. */
  items: readonly MkAccordionItem[];
  /** Expanded item values. Use with `v-model`. */
  modelValue?: string[];
  /** Initially expanded item values without `v-model`. */
  defaultValue?: string[];
  /** Allows multiple sections to stay open at once. */
  multiple?: boolean;
  /** Allows closing the last open section. */
  collapsible?: boolean;
}

const props = withDefaults(defineProps<MkAccordionProps>(), {
  modelValue: undefined,
  defaultValue: () => [],
  multiple: false,
  collapsible: true,
});

const emit = defineEmits<{
  /** A section was opened or closed. Passes the values of all open sections. */
  (e: 'update:modelValue', value: string[]): void;
  /** Fires together with `update:modelValue`, for use without `v-model`. */
  (e: 'change', value: string[]): void;
}>();

const { snapshot, send } = useMachine(createAccordionMachine, () => ({
  value: props.modelValue,
  defaultValue: props.defaultValue,
  items: props.items.map(({ value, disabled }) => ({ value, disabled })),
  multiple: props.multiple,
  collapsible: props.collapsible,
  onValueChange: (value: string[]) => {
    emit('update:modelValue', value);
    emit('change', value);
  },
}));

const isOpen = (value: string) => snapshot.value.value.includes(value);
const onToggle = (item: MkAccordionItem) => {
  if (!item.disabled) send({ type: 'TOGGLE', value: item.value });
};
</script>
