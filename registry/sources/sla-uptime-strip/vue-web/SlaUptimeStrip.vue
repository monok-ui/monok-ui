<script setup lang="ts">
export type UptimeStatus = 'operational' | 'degraded' | 'outage';

export interface UptimeDay {
  label: string;
  status: UptimeStatus;
}

defineProps<{
  serviceName: string;
  uptimePercent: string;
  days: UptimeDay[];
}>();
</script>

<template>
  <section :aria-label="`${serviceName} uptime ${uptimePercent}`" class="mk-cm-sla">
    <div class="mk-cm-sla-head">
      <span class="mk-cm-sla-name">{{ serviceName }}</span>
      <span class="mk-cm-sla-pct">{{ uptimePercent }}</span>
    </div>
    <div role="list" class="mk-cm-sla-pills">
      <span
        v-for="(day, index) in days"
        :key="`${day.label}-${index}`"
        role="listitem"
        :data-status="day.status"
        :aria-label="`${day.label}: ${day.status}`"
        class="mk-cm-sla-pill"
      />
    </div>
  </section>
</template>
