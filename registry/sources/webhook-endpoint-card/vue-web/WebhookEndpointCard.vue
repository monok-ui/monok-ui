<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{
  url: string;
  eventsCount: number;
  status: 'active' | 'paused' | 'failing';
  lastStatusCode?: number;
}>();

const safeEvents = computed(() =>
  Number.isFinite(props.eventsCount) && props.eventsCount >= 0 ? Math.floor(props.eventsCount) : 0
);
</script>

<template>
  <article class="mk-cm-wh" :data-status="status">
    <div class="mk-cm-wh-head">
      <code class="mk-cm-wh-url">{{ url }}</code>
      <span class="mk-cm-wh-pill">{{ status }}</span>
    </div>
    <div class="mk-cm-wh-meta">
      <span>{{ safeEvents }} subscribed events</span>
      <code v-if="lastStatusCode !== undefined">HTTP {{ lastStatusCode }}</code>
    </div>
  </article>
</template>
