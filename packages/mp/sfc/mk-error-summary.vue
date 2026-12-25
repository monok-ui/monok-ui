<template>
  <view
    v-if="items.length > 0"
    :class="rootClass"
    role="alert"
    :aria-label="title"
  >
    <text :class="`mk-${designId}-error-summary__title`">{{ title }}</text>
    <text v-if="description" :class="`mk-${designId}-error-summary__description`">
      {{ description }}
    </text>
    <view :class="`mk-${designId}-error-summary__list`" role="list">
      <view
        v-for="item in items"
        :key="`${item.fieldId}-${item.message}`"
        :class="`mk-${designId}-error-summary__item`"
        role="listitem"
        hover-class="mk-pressed"
        :hover-start-time="0"
        :hover-stay-time="90"
        @tap="handleSelect(item)"
      >
        <text :class="`mk-${designId}-error-summary__link`">
          {{ item.label ? `${item.label}: ${item.message}` : item.message }}
        </text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';

export interface MkErrorSummaryItem {
  /** Target field identifier emitted when the user taps an item for jump-to-field recovery. */
  fieldId: string;
  message: string;
  label?: string;
}

export interface MkErrorSummaryProps {
  /** GOV.UK-pattern accessible ErrorSummary SFC template for uni-app easycom. */
  designId?: string;
  title?: string;
  description?: string;
  items: MkErrorSummaryItem[];
}

const props = withDefaults(defineProps<MkErrorSummaryProps>(), {
  designId: 'solid',
  title: 'There is a problem',
  description: '',
});

const emit = defineEmits<{
  (e: 'select', item: MkErrorSummaryItem): void;
}>();

const rootClass = computed(() =>
  [`mk-${props.designId}-error-summary__root`, 'mk-error-summary'].join(' ')
);

function handleSelect(item: MkErrorSummaryItem) {
  emit('select', item);
}
</script>
