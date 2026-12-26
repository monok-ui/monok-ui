<script setup lang="ts">
defineProps<{
  domain: string;
  recordType: 'TXT' | 'CNAME';
  status: 'verified' | 'pending' | 'failed';
  checkedAtLabel?: string;
}>();
</script>

<template>
  <article class="mk-cm-dom" :data-status="status">
    <div class="mk-cm-dom-head">
      <code class="mk-cm-dom-host">{{ domain }}</code>
      <span class="mk-cm-dom-pill">{{ recordType }} · {{ status }}</span>
    </div>
    <span v-if="checkedAtLabel" class="mk-cm-dom-checked">Last checked {{ checkedAtLabel }}</span>
  </article>
</template>
