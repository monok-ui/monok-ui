<script setup lang="ts">
withDefaults(
  defineProps<{
    recordType: 'A' | 'AAAA' | 'CNAME' | 'MX' | 'TXT';
    host: string;
    value: string;
    ttlSeconds?: number;
    propagated?: boolean;
  }>(),
  { ttlSeconds: 300, propagated: true }
);

const emit = defineEmits<{ copy: [value: string] }>();
</script>

<template>
  <article class="mk-cm-dns" :data-type="recordType">
    <div class="mk-cm-dns-main">
      <span class="mk-cm-dns-type">{{ recordType }}</span>
      <strong>{{ host }}</strong>
      <code class="mk-cm-dns-value">{{ value }}</code>
    </div>
    <div class="mk-cm-dns-meta">
      <span>TTL {{ ttlSeconds }}s</span>
      <span class="mk-cm-dns-status" :data-propagated="propagated ? 'true' : 'false'">
        {{ propagated ? 'Propagated' : 'Pending' }}
      </span>
      <button type="button" @click="emit('copy', value)">Copy</button>
    </div>
  </article>
</template>

<style src="./dns-record-row.css"></style>
