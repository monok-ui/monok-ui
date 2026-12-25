<template>
  <view :class="rootClass">
    <view v-if="label || required" :class="`mk-${designId}-form-field__header`">
      <text v-if="label" :class="`mk-${designId}-form-field__label`">{{ label }}</text>
      <text v-if="required" :class="`mk-${designId}-form-field__required`" aria-hidden="true">*</text>
    </view>

    <view :class="`mk-${designId}-form-field__control`">
      <slot />
    </view>

    <text v-if="error" :class="`mk-${designId}-form-field__error`" role="alert">
      {{ error }}
    </text>
    <text v-else-if="hint" :class="`mk-${designId}-form-field__hint`">
      {{ hint }}
    </text>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';

export interface MkFormFieldProps {
  /** Accessible form field wrapper SFC template for uni-app easycom. */
  designId?: string;
  label?: string;
  hint?: string;
  error?: string;
  required?: boolean;
  disabled?: boolean;
  inline?: boolean;
}

const props = withDefaults(defineProps<MkFormFieldProps>(), {
  designId: 'solid',
  label: '',
  hint: '',
  error: '',
  required: false,
  disabled: false,
  inline: false,
});

const rootClass = computed(() =>
  [
    `mk-${props.designId}-form-field__root`,
    props.error ? 'mk-state-invalid' : '',
    props.disabled ? 'mk-state-disabled' : '',
    props.inline ? 'mk-form-field-inline' : '',
  ]
    .filter(Boolean)
    .join(' ')
);
</script>
