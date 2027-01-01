<template>
  <view role="listbox" :aria-label="label">
    <view
      v-for="item in items"
      :key="item.value"
      :class="part('popup', 'row', { selected: item.value === value, disabled: item.disabled })"
      hover-class="mk-pressed"
      role="option"
      :aria-selected="item.value === value"
      :aria-disabled="Boolean(item.disabled)"
      @tap="emit('select', item.value)"
    >
      <view v-if="$slots.icon" :class="part('select', 'icon')" aria-hidden="true">
        <slot name="icon" :item="item" />
      </view>
      <view :class="part('field', 'text')">
        <text>{{ item.label }}</text>
        <text v-if="item.description" :class="part('field', 'description')">{{ item.description }}</text>
      </view>
      <text v-if="item.value === value" :class="part('popup', 'check')" aria-hidden="true">✓</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { usePart } from './internal/shared';

const part = usePart();

export interface MkOption {
  /** Unique value that `v-model` receives. */
  value: string;
  /** Visible text, also searched by a combobox. */
  label: string;
  /** Second line under the label. */
  description?: string;
  /** Extra words that match in a combobox without being shown. */
  keywords?: string[];
  /** Shows the option, but it cannot be chosen. */
  disabled?: boolean;
}

/** Building block of select and combobox: the list of options. */
defineProps<{ items: MkOption[]; value: string | null; label?: string }>();
const emit = defineEmits<{ (e: 'select', value: string): void }>();
</script>
