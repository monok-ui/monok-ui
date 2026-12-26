<script setup lang="ts">
withDefaults(
  defineProps<{
    endpointName: string;
    maskedSecret: string;
    lastRotated?: string;
    revealed?: boolean;
  }>(),
  { revealed: false }
);

const emit = defineEmits<{
  toggleReveal: [];
  rotate: [];
}>();
</script>

<template>
  <article class="mk-cm-secret">
    <div class="mk-cm-secret-main">
      <strong>{{ endpointName }}</strong>
      <code>{{ maskedSecret }}</code>
      <span v-if="lastRotated" class="mk-cm-secret-meta">Rotated {{ lastRotated }}</span>
    </div>
    <div class="mk-cm-secret-actions">
      <button type="button" class="mk-cm-secret-btn" @click="emit('toggleReveal')">
        {{ revealed ? 'Hide' : 'Reveal' }}
      </button>
      <button type="button" class="mk-cm-secret-btn" @click="emit('rotate')">
        Rotate
      </button>
    </div>
  </article>
</template>

<style src="./webhook-secret-card.css"></style>
