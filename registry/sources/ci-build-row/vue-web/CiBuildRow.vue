<script setup lang="ts">
defineProps<{
  workflow: string;
  branch: string;
  status: 'passed' | 'running' | 'failed';
  durationLabel: string;
  commitSha: string;
}>();
</script>

<template>
  <article class="mk-cm-ci" :data-status="status">
    <div class="mk-cm-ci-main">
      <span class="mk-cm-ci-dot" aria-hidden="true" />
      <span class="mk-cm-ci-name">{{ workflow }}</span>
      <code class="mk-cm-ci-branch">{{ branch }}</code>
    </div>
    <div class="mk-cm-ci-meta">
      <code class="mk-cm-ci-sha">{{ commitSha.slice(0, 7) }}</code>
      <span class="mk-cm-ci-dur">{{ durationLabel }}</span>
    </div>
  </article>
</template>
