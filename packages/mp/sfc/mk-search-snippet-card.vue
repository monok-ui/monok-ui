<template>
  <view
    :class="`mk-${designId}-search-snippet-card__root`"
    data-scope="search-snippet-card"
    :data-match-count="matchCount"
  >
    <view v-if="title" :class="`mk-${designId}-search-snippet-card__header`" data-part="header">
      <text :class="`mk-${designId}-search-snippet-card__title`" data-part="title">
        {{ title }}
      </text>
      <text
        v-if="matchCount > 0"
        :class="`mk-${designId}-search-snippet-card__count`"
        data-part="count"
      >
        {{ matchCount }}
      </text>
    </view>
    <view :class="`mk-${designId}-search-snippet-card__body`" data-part="body">
      <text
        v-for="(seg, idx) in segments"
        :key="idx"
        :class="seg.matched ? `mk-${designId}-search-snippet-card__mark` : `mk-${designId}-search-snippet-card__plain`"
        :data-part="seg.matched ? 'mark' : 'text'"
      >
        {{ seg.text }}
      </text>
    </view>
    <text v-if="url" :class="`mk-${designId}-search-snippet-card__url`" data-part="url">
      {{ url }}
    </text>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { splitMpHighlightSegments } from '@monok-ui/mp/highlight-match';

export interface MkSearchSnippetCardProps {
  /** Zero-DOM XSS-safe search snippet card SFC template for uni-app easycom. */
  designId?: string;
  title?: string;
  snippet?: string;
  query?: string | readonly string[];
  url?: string;
  caseSensitive?: boolean;
  wholeWord?: boolean;
}

const props = withDefaults(defineProps<MkSearchSnippetCardProps>(), {
  designId: 'solid',
  title: '',
  snippet: '',
  query: '',
  url: '',
  caseSensitive: false,
  wholeWord: false,
});

const segments = computed(() =>
  splitMpHighlightSegments(props.snippet, props.query, {
    caseSensitive: props.caseSensitive,
    wholeWord: props.wholeWord,
  })
);

const matchCount = computed(() => segments.value.filter((s) => s.matched).length);
</script>
