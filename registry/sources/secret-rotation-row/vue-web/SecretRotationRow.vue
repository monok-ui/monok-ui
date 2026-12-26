<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{
  secretName: string;
  lastRotatedLabel: string;
  expiresInDays: number;
}>();

const safeDays = computed(() => (Number.isFinite(props.expiresInDays) ? Math.floor(props.expiresInDays) : 0));
const urgency = computed(() => (safeDays.value <= 7 ? 'urgent' : safeDays.value <= 30 ? 'soon' : 'healthy'));
</script>

<template>
  <article class="mk-cm-rot" :data-urgency="urgency">
    <div class="mk-cm-rot-main">
      <code class="mk-cm-rot-name">{{ secretName }}</code>
      <span class="mk-cm-rot-meta">Rotated {{ lastRotatedLabel }}</span>
    </div>
    <span class="mk-cm-rot-badge">
      {{ safeDays <= 0 ? 'Expired' : `Due in ${safeDays}d` }}
    </span>
  </article>
</template>
