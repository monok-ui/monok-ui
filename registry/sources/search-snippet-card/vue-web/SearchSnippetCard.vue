<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{
  title: string;
  url: string;
  excerpt: string;
  query: string;
}>();

function splitMatch(text: string, query: string): Array<{ text: string; hit: boolean }> {
  const q = query.trim().toLowerCase();
  if (!q) return [{ text, hit: false }];
  const lower = text.toLowerCase();
  const out: Array<{ text: string; hit: boolean }> = [];
  let cursor = 0;
  while (cursor < text.length) {
    const idx = lower.indexOf(q, cursor);
    if (idx === -1) {
      out.push({ text: text.slice(cursor), hit: false });
      break;
    }
    if (idx > cursor) out.push({ text: text.slice(cursor, idx), hit: false });
    out.push({ text: text.slice(idx, idx + q.length), hit: true });
    cursor = idx + q.length;
  }
  return out;
}

const titleParts = computed(() => splitMatch(props.title, props.query));
const excerptParts = computed(() => splitMatch(props.excerpt, props.query));
</script>

<template>
  <article class="mk-snippet-card">
    <div class="mk-snippet-url">{{ url }}</div>
    <h3 class="mk-snippet-title">
      <template v-for="(part, i) in titleParts" :key="i">
        <mark v-if="part.hit" class="mk-snippet-mark">{{ part.text }}</mark>
        <template v-else>{{ part.text }}</template>
      </template>
    </h3>
    <p class="mk-snippet-excerpt">
      <template v-for="(part, i) in excerptParts" :key="i">
        <mark v-if="part.hit" class="mk-snippet-mark">{{ part.text }}</mark>
        <template v-else>{{ part.text }}</template>
      </template>
    </p>
  </article>
</template>
