<script setup lang="ts">
export interface ReleaseNoteHighlight {
  kind: 'added' | 'fixed' | 'security';
  text: string;
}

withDefaults(
  defineProps<{
    version: string;
    date: string;
    title: string;
    highlights?: ReleaseNoteHighlight[];
  }>(),
  { highlights: () => [] }
);

const kindLabels: Record<ReleaseNoteHighlight['kind'], string> = {
  added: 'Added',
  fixed: 'Fixed',
  security: 'Security',
};
</script>

<template>
  <article class="mk-cm-release">
    <header class="mk-cm-release-head">
      <span class="mk-cm-release-version">{{ version }}</span>
      <time class="mk-cm-release-date" :datetime="date">{{ date }}</time>
    </header>
    <h3 class="mk-cm-release-title">{{ title }}</h3>
    <ul class="mk-cm-release-list">
      <li v-for="(item, index) in highlights" :key="`${item.kind}-${index}`" class="mk-cm-release-item">
        <span :class="['mk-cm-release-badge', `mk-cm-release-badge--${item.kind}`]">
          {{ kindLabels[item.kind] }}
        </span>
        <span>{{ item.text }}</span>
      </li>
    </ul>
  </article>
</template>
