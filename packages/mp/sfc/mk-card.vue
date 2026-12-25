<template>
  <view
    :class="rootClass"
    :role="clickable ? 'button' : undefined"
    :hover-class="clickable && !disabled ? 'mk-pressed' : 'none'"
    :hover-start-time="0"
    :hover-stay-time="90"
    @tap="handleTap"
  >
    <view v-if="$slots.header || title || subtitle || $slots.extra" :class="`mk-${designId}-card__header`">
      <slot name="header">
        <view :class="`mk-${designId}-card__headings`">
          <text v-if="title" :class="`mk-${designId}-card__title`">{{ title }}</text>
          <text v-if="subtitle" :class="`mk-${designId}-card__subtitle`">{{ subtitle }}</text>
        </view>
        <view v-if="$slots.extra" :class="`mk-${designId}-card__extra`">
          <slot name="extra" />
        </view>
      </slot>
    </view>

    <view :class="`mk-${designId}-card__body`">
      <slot>
        <text v-if="description" :class="`mk-${designId}-card__description`">{{ description }}</text>
      </slot>
    </view>

    <view v-if="$slots.footer" :class="`mk-${designId}-card__footer`">
      <slot name="footer" />
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';

export type MkCardElevation = 'flat' | 'raised' | 'floating';

export interface MkCardProps {
  /** Surface card container SFC template for uni-app easycom. */
  designId?: string;
  title?: string;
  subtitle?: string;
  description?: string;
  elevation?: MkCardElevation;
  bordered?: boolean;
  clickable?: boolean;
  disabled?: boolean;
}

const props = withDefaults(defineProps<MkCardProps>(), {
  designId: 'solid',
  title: '',
  subtitle: '',
  description: '',
  elevation: 'raised',
  bordered: true,
  clickable: false,
  disabled: false,
});

const emit = defineEmits<{
  (e: 'click', event: unknown): void;
}>();

const rootClass = computed(() =>
  [
    `mk-${props.designId}-card__root`,
    `mk-elevation-${props.elevation}`,
    props.bordered ? 'mk-card-bordered' : '',
    props.clickable ? 'mk-card-clickable' : '',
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
