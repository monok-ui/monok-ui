<script setup lang="ts">
import '../react-web/shortcut-hint-row.css';

defineProps<{
  label: string;
  keys: readonly string[];
}>();
</script>

<template>
  <div class="mk-shortcut-row">
    <span class="mk-shortcut-row__label">{{ label }}</span>
    <span class="mk-shortcut-row__keys">
      <kbd v-for="(key, idx) in keys" :key="`${key}-${idx}`" class="mk-shortcut-row__kbd">{{ key }}</kbd>
    </span>
  </div>
</template>
