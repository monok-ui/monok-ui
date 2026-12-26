<script setup lang="ts">
withDefaults(
  defineProps<{
    environment: string;
    currentSha: string;
    targetSha: string;
    disabled?: boolean;
  }>(),
  { disabled: false }
);

const emit = defineEmits<{ (e: 'rollback'): void }>();
</script>

<template>
  <div role="region" aria-label="Deployment rollback" class="mk-cm-rollback">
    <div class="mk-cm-rollback-info">
      <span class="mk-cm-rollback-env">{{ environment }}</span>
      <span class="mk-cm-rollback-sha">{{ currentSha.slice(0, 7) }} → {{ targetSha.slice(0, 7) }}</span>
    </div>
    <button
      type="button"
      :disabled="disabled"
      class="mk-cm-rollback-btn"
      @click="emit('rollback')"
    >
      Roll back
    </button>
  </div>
</template>
