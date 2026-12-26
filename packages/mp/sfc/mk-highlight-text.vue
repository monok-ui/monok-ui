<template>
  <view
    :class="`mk-${designId}-highlight-text__root`"
    data-scope="highlight-text"
    :data-match-count="matchCount"
  >
    <text
      v-for="(seg, idx) in segments"
      :key="idx"
      :class="seg.matched ? `mk-${designId}-highlight-text__mark` : `mk-${designId}-highlight-text__plain`"
      :data-part="seg.matched ? 'mark' : 'text'"
    >
      {{ seg.text }}
    </text>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { splitMpHighlightSegments } from '@monok-ui/mp/highlight-match';

export interface MkHighlightTextProps {
  /** Zero-DOM XSS-safe text-match highlighter SFC template for uni-app easycom. */
  designId?: string;
  text?: string;
  query?: string | readonly string[];
  caseSensitive?: boolean;
  wholeWord?: boolean;
}

const props = withDefaults(defineProps<MkHighlightTextProps>(), {
  designId: 'solid',
  text: '',
  query: '',
  caseSensitive: false,
  wholeWord: false,
});

const segments = computed(() =>
  splitMpHighlightSegments(props.text, props.query, {
    caseSensitive: props.caseSensitive,
    wholeWord: props.wholeWord,
  })
);

const matchCount = computed(() => segments.value.filter((s) => s.matched).length);
</script>
