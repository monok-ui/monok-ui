<script setup lang="ts">
import { computed } from 'vue';
import './status-incident-card.css';

interface IncidentUpdate {
  id: string;
  timestamp: string;
  message: string;
}

const props = withDefaults(
  defineProps<{
    title: string;
    severity: 'operational' | 'degraded' | 'outage';
    services: string[];
    updates?: IncidentUpdate[];
    showSubscribe?: boolean;
  }>(),
  {
    updates: () => [],
    showSubscribe: false,
  }
);

const emit = defineEmits<{ subscribe: [] }>();

const statusLabel = computed(() =>
  props.severity === 'operational'
    ? 'Resolved'
    : props.severity === 'degraded'
      ? 'Degraded performance'
      : 'Major outage'
);
</script>

<template>
  <article class="mk-cm-incident" :data-severity="severity">
    <header class="mk-cm-incident-head">
      <div>
        <span class="mk-cm-incident-badge" :data-severity="severity">{{ statusLabel }}</span>
        <h3 class="mk-cm-incident-title">{{ title }}</h3>
      </div>
      <button
        v-if="showSubscribe"
        type="button"
        class="mk-cm-incident-btn"
        @click="emit('subscribe')"
      >
        Subscribe
      </button>
    </header>
    <ul v-if="services.length > 0" class="mk-cm-incident-services" aria-label="Affected services">
      <li v-for="service in services" :key="service" class="mk-cm-incident-chip">{{ service }}</li>
    </ul>
    <ol v-if="updates.length > 0" class="mk-cm-incident-updates">
      <li v-for="u in updates" :key="u.id" class="mk-cm-incident-update">
        <time class="mk-cm-incident-time">{{ u.timestamp }}</time>
        <p class="mk-cm-incident-msg">{{ u.message }}</p>
      </li>
    </ol>
  </article>
</template>
