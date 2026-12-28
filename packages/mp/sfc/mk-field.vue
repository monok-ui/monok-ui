<template>
  <view class="mk-field" style="display: flex; flex-direction: column; gap: 6px">
    <text v-if="label" :class="part('field', 'label')">{{ label }}</text>
    <slot />
    <text v-if="error" :class="part('field', 'error')" role="alert">{{ error }}</text>
    <text v-if="description" :class="part('field', 'description')">{{ description }}</text>
  </view>
</template>

<script setup lang="ts">
import { usePart } from './internal/shared';

const part = usePart();

/** Building block of every field: label, error and help text. */
defineProps<{ label?: string; description?: string; error?: string }>();
</script>
