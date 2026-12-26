<template>
  <view
    :class="rootClass"
    role="status"
    data-scope="accept-language-badge"
    :data-resolved="resolved ? 'true' : 'false'"
    :data-lang="resolved ?? undefined"
    :data-range-count="ranges.length"
  >
    <text :class="`mk-${designId}-accept-language-badge__lang`" data-part="lang">
      {{ resolved ?? 'No match' }}
    </text>
    <text
      v-if="showHeaderSummary && topQuality !== null"
      :class="`mk-${designId}-accept-language-badge__quality`"
      data-part="quality"
    >
      q={{ topQuality }}
    </text>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { negotiateMpLanguage, parseMpAcceptLanguage } from '@monok-ui/mp/accept-language';

export interface MkAcceptLanguageBadgeProps {
  /** Zero-blur RFC 9110 Accept-Language negotiation badge SFC template for uni-app easycom. */
  designId?: string;
  header?: string;
  supported?: readonly string[];
  fallback?: string;
  showHeaderSummary?: boolean;
}

const props = withDefaults(defineProps<MkAcceptLanguageBadgeProps>(), {
  designId: 'solid',
  header: '',
  supported: () => ['en-US', 'zh-CN'],
  fallback: undefined,
  showHeaderSummary: true,
});

const ranges = computed(() => parseMpAcceptLanguage(props.header));
const resolved = computed(() =>
  negotiateMpLanguage(props.header, props.supported, props.fallback)
);

const topQuality = computed<string | null>(() => {
  const first = ranges.value.find((r) => r.quality > 0);
  if (!first) return null;
  return first.quality.toFixed(2).replace(/\.?0+$/, '');
});

const rootClass = computed(() =>
  [
    `mk-${props.designId}-accept-language-badge__root`,
    resolved.value ? 'mk-resolved' : 'mk-unmatched',
  ]
    .filter(Boolean)
    .join(' ')
);
</script>
