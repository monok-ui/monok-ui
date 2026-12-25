<template>
  <view :class="`mk-${designId}-empty-card__root`" role="status">
    <view :class="`mk-${designId}-empty-card__visual`" aria-hidden="true">
      <slot name="icon">
        <text :class="`mk-${designId}-empty-card__glyph`">{{ icon }}</text>
      </slot>
    </view>

    <view :class="`mk-${designId}-empty-card__body`">
      <text v-if="title" :class="`mk-${designId}-empty-card__title`">{{ title }}</text>
      <text v-if="description" :class="`mk-${designId}-empty-card__description`">
        {{ description }}
      </text>
    </view>

    <view v-if="actionLabel || $slots.default" :class="`mk-${designId}-empty-card__actions`">
      <slot>
        <button
          :class="actionClass"
          :disabled="actionDisabled"
          :hover-class="!actionDisabled ? 'mk-pressed' : 'none'"
          :hover-start-time="0"
          :hover-stay-time="90"
          @tap="handleAction"
        >
          {{ actionLabel }}
        </button>
      </slot>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';

export interface MkEmptyCardProps {
  /** Card-framed empty state SFC template for uni-app easycom. */
  designId?: string;
  icon?: string;
  title?: string;
  description?: string;
  actionLabel?: string;
  actionDisabled?: boolean;
}

const props = withDefaults(defineProps<MkEmptyCardProps>(), {
  designId: 'solid',
  icon: '○',
  title: 'Nothing here yet',
  description: '',
  actionLabel: '',
  actionDisabled: false,
});

const emit = defineEmits<{
  (e: 'action'): void;
}>();

const actionClass = computed(() =>
  [`mk-${props.designId}-empty-card__action`, props.actionDisabled ? 'mk-disabled' : '']
    .filter(Boolean)
    .join(' ')
);

function handleAction() {
  if (props.actionDisabled) return;
  emit('action');
}
</script>
