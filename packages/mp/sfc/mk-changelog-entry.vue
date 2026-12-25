<template>
  <view
    :class="rootClass"
    role="article"
    data-scope="changelog-entry"
    :data-version="version"
    :data-tag="tag"
    @tap="handleSelect"
  >
    <view :class="`mk-${designId}-changelog-entry__header`">
      <view :class="`mk-${designId}-changelog-entry__meta`">
        <text :class="`mk-${designId}-changelog-entry__version`">{{ version }}</text>
        <text v-if="date" :class="`mk-${designId}-changelog-entry__date`">{{ date }}</text>
      </view>
      <text v-if="tag" :class="tagClass">{{ tag }}</text>
    </view>

    <text v-if="title" :class="`mk-${designId}-changelog-entry__title`">{{ title }}</text>
    <text v-if="summary" :class="`mk-${designId}-changelog-entry__summary`">{{ summary }}</text>

    <view v-if="items.length > 0" :class="`mk-${designId}-changelog-entry__items`" role="list">
      <view
        v-for="(entry, idx) in items"
        :key="`${version}-${idx}`"
        :class="`mk-${designId}-changelog-entry__item`"
        role="listitem"
      >
        <text :class="`mk-${designId}-changelog-entry__bullet`" aria-hidden="true">•</text>
        <text :class="`mk-${designId}-changelog-entry__item-text`">{{ entry }}</text>
      </view>
    </view>

    <slot />
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';

export type MkChangelogTag = 'added' | 'changed' | 'fixed' | 'breaking' | 'deprecated';

export interface MkChangelogEntryProps {
  /** Release note / changelog entry SFC template for uni-app easycom. */
  designId?: string;
  version: string;
  date?: string;
  title?: string;
  summary?: string;
  tag?: MkChangelogTag | string;
  items?: string[];
  highlighted?: boolean;
}

const props = withDefaults(defineProps<MkChangelogEntryProps>(), {
  designId: 'solid',
  date: '',
  title: '',
  summary: '',
  tag: '',
  items: () => [],
  highlighted: false,
});

const emit = defineEmits<{
  (e: 'select', version: string): void;
}>();

const rootClass = computed(() =>
  [
    `mk-${props.designId}-changelog-entry__root`,
    props.highlighted ? 'mk-changelog-highlighted' : '',
  ]
    .filter(Boolean)
    .join(' ')
);

const tagClass = computed(() =>
  [`mk-${props.designId}-changelog-entry__tag`, props.tag ? `mk-tag-${props.tag}` : '']
    .filter(Boolean)
    .join(' ')
);

function handleSelect() {
  emit('select', props.version);
}
</script>
