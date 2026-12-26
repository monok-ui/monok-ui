<script setup lang="ts">
withDefaults(
  defineProps<{
    actor: string;
    action: string;
    resource: string;
    timestamp: string;
    ipAddress?: string;
    severity?: 'info' | 'warning' | 'critical';
  }>(),
  { severity: 'info' }
);
</script>

<template>
  <article class="mk-cm-audit" :data-severity="severity">
    <div class="mk-cm-audit-main">
      <span class="mk-cm-audit-badge" :data-severity="severity">{{ severity }}</span>
      <span class="mk-cm-audit-text">
        <strong>{{ actor }}</strong> {{ action }} <code>{{ resource }}</code>
      </span>
    </div>
    <div class="mk-cm-audit-meta">
      <code v-if="ipAddress" class="mk-cm-audit-ip">{{ ipAddress }}</code>
      <time class="mk-cm-audit-time">{{ timestamp }}</time>
    </div>
  </article>
</template>

<style src="./audit-log-entry.css"></style>
