<script setup lang="ts">
defineProps<{
  version: string;
  date: string;
  title: string;
  summary: string;
  tags?: string[];
}>();
</script>

<template>
  <article class="mk-changelog-card">
    <div class="mk-changelog-head">
      <span class="mk-changelog-version">{{ version }}</span>
      <time class="mk-changelog-date">{{ date }}</time>
    </div>
    <h3 class="mk-changelog-title">{{ title }}</h3>
    <p class="mk-changelog-summary">{{ summary }}</p>
    <div v-if="tags && tags.length > 0" class="mk-changelog-tags">
      <span v-for="tag in tags" :key="tag" class="mk-changelog-tag">{{ tag }}</span>
    </div>
  </article>
</template>
