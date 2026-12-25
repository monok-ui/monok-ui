<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue';

export type ChangelogCategory = 'breaking' | 'added' | 'changed' | 'fixed';

export interface ChangelogItem {
  category: ChangelogCategory;
  text: string;
  issueId?: string;
}

const props = withDefaults(
  defineProps<{
    version: string;
    date: string;
    title?: string;
    summary?: string;
    items: readonly ChangelogItem[];
    permalink?: string;
    latest?: boolean;
  }>(),
  {
    latest: false,
  }
);

const emit = defineEmits<{
  (e: 'copy-link', permalink: string): void;
}>();

const LABELS: Readonly<Record<ChangelogCategory, string>> = {
  breaking: 'Breaking',
  added: 'Added',
  changed: 'Changed',
  fixed: 'Fixed',
};

const copied = ref(false);
let timer: ReturnType<typeof setTimeout> | null = null;

function handleCopy() {
  if (!props.permalink) return;
  emit('copy-link', props.permalink);
  copied.value = true;
  if (timer !== null) clearTimeout(timer);
  timer = setTimeout(() => {
    copied.value = false;
  }, 1600);
}

onBeforeUnmount(() => {
  if (timer !== null) clearTimeout(timer);
});
</script>

<template>
  <article class="mk-community-changelog" :data-latest="latest ? 'true' : undefined">
    <header class="mk-community-changelog__header">
      <div class="mk-community-changelog__meta">
        <span class="mk-community-changelog__version">{{ version }}</span>
        <span v-if="latest" class="mk-community-changelog__badge">Latest</span>
        <time class="mk-community-changelog__date" :datetime="date">{{ date }}</time>
      </div>
      <button
        v-if="permalink"
        type="button"
        class="mk-community-changelog__copy"
        :aria-label="copied ? `Copied link for ${version}` : `Copy link for ${version}`"
        @click="handleCopy"
      >
        {{ copied ? 'Copied' : 'Copy link' }}
      </button>
    </header>

    <h3 v-if="title" class="mk-community-changelog__title">{{ title }}</h3>
    <p v-if="summary" class="mk-community-changelog__summary">{{ summary }}</p>

    <ul class="mk-community-changelog__list">
      <li
        v-for="(item, idx) in items"
        :key="`${item.category}-${idx}`"
        class="mk-community-changelog__item"
        :data-category="item.category"
      >
        <span class="mk-community-changelog__tag">{{ LABELS[item.category] }}</span>
        <span class="mk-community-changelog__text">{{ item.text }}</span>
        <code v-if="item.issueId" class="mk-community-changelog__issue">{{ item.issueId }}</code>
      </li>
    </ul>
  </article>
</template>
