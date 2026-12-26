<script setup lang="ts">
export type IncidentPhase = 'investigating' | 'identified' | 'monitoring' | 'resolved';

defineProps<{
  phase: IncidentPhase;
  timestamp: string;
  message: string;
}>();

const phaseLabels: Record<IncidentPhase, string> = {
  investigating: 'Investigating',
  identified: 'Identified',
  monitoring: 'Monitoring',
  resolved: 'Resolved',
};
</script>

<template>
  <div role="listitem" :data-phase="phase" class="mk-cm-incident-row">
    <div class="mk-cm-incident-meta">
      <span :class="['mk-cm-incident-phase', `mk-cm-incident-phase--${phase}`]">
        {{ phaseLabels[phase] }}
      </span>
      <time class="mk-cm-incident-time">{{ timestamp }}</time>
    </div>
    <p class="mk-cm-incident-msg">{{ message }}</p>
  </div>
</template>
