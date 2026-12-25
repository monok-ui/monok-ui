<template>
  <view
    :class="[
      `mk-${designId}-fieldset__root`,
      disabled ? 'mk-state-disabled' : '',
      error ? 'mk-state-invalid' : '',
    ]"
    role="group"
    :aria-label="legend || undefined"
    :aria-disabled="disabled ? 'true' : undefined"
  >
    <text v-if="legend" :class="`mk-${designId}-fieldset__legend`">{{ legend }}</text>
    <text v-if="description" :class="`mk-${designId}-fieldset__description`">{{ description }}</text>
    <view :class="`mk-${designId}-fieldset__content`">
      <slot />
    </view>
    <text v-if="error" :class="`mk-${designId}-fieldset__error`" role="alert">{{ error }}</text>
  </view>
</template>

<script setup lang="ts">
export interface MkFieldsetProps {
  /** Grouped form section SFC template for uni-app easycom. */
  designId?: string;
  legend?: string;
  description?: string;
  error?: string;
  disabled?: boolean;
}

withDefaults(defineProps<MkFieldsetProps>(), {
  designId: 'solid',
  legend: '',
  description: '',
  error: '',
  disabled: false,
});
</script>
