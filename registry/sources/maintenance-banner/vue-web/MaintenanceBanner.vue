<script setup lang="ts">
import { computed } from 'vue';

const props = withDefaults(
  defineProps<{
    title: string;
    windowLabel: string;
    services?: string[];
    statusUrl?: string;
  }>(),
  { services: () => [] }
);

const safeHref = computed(() =>
  props.statusUrl && /^https:\/\//i.test(props.statusUrl.trim()) ? props.statusUrl.trim() : undefined
);
</script>

<template>
  <aside role="status" class="mk-cm-maint">
    <div class="mk-cm-maint-main">
      <strong class="mk-cm-maint-title">{{ title }}</strong>
      <span class="mk-cm-maint-window">{{ windowLabel }}</span>
      <div v-if="services.length > 0" class="mk-cm-maint-tags">
        <span v-for="svc in services" :key="svc" class="mk-cm-maint-tag">{{ svc }}</span>
      </div>
    </div>
    <a v-if="safeHref" :href="safeHref" target="_blank" rel="noopener noreferrer" class="mk-cm-maint-link">
      Status page
    </a>
  </aside>
</template>
