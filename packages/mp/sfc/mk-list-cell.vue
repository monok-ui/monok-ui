<template>
  <view
    :class="rootClass"
    :role="clickable ? 'button' : 'listitem'"
    :aria-disabled="disabled ? 'true' : undefined"
    :hover-class="clickable && !disabled ? 'mk-pressed' : 'none'"
    :hover-start-time="0"
    :hover-stay-time="90"
    @tap="handleTap"
  >
    <view v-if="$slots.prefix" :class="`mk-${designId}-list-cell__prefix`">
      <slot name="prefix" />
    </view>

    <view :class="`mk-${designId}-list-cell__content`">
      <slot name="title">
        <text v-if="title" :class="`mk-${designId}-list-cell__title`">{{ title }}</text>
      </slot>
      <text v-if="description" :class="`mk-${designId}-list-cell__description`">{{ description }}</text>
    </view>

    <view :class="`mk-${designId}-list-cell__aside`">
      <slot>
        <text v-if="value !== ''" :class="`mk-${designId}-list-cell__value`">{{ value }}</text>
      </slot>
      <slot name="suffix">
        <text v-if="arrow" :class="`mk-${designId}-list-cell__arrow`" aria-hidden="true">›</text>
      </slot>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';

export interface MkListCellProps {
  /** Touch-friendly list row SFC template for uni-app easycom. */
  designId?: string;
  title?: string;
  description?: string;
  value?: string | number;
  arrow?: boolean;
  border?: boolean;
  clickable?: boolean;
  disabled?: boolean;
}

const props = withDefaults(defineProps<MkListCellProps>(), {
  designId: 'solid',
  title: '',
  description: '',
  value: '',
  arrow: false,
  border: true,
  clickable: false,
  disabled: false,
});

const emit = defineEmits<{
  (e: 'click', event: unknown): void;
}>();

const rootClass = computed(() =>
  [
    `mk-${props.designId}-list-cell__root`,
    props.border ? 'mk-list-cell-bordered' : '',
    props.clickable ? 'mk-list-cell-clickable' : '',
    props.disabled ? 'mk-state-disabled' : '',
  ]
    .filter(Boolean)
    .join(' ')
);

function handleTap(event: unknown) {
  if (props.disabled || !props.clickable) return;
  emit('click', event);
}
</script>
