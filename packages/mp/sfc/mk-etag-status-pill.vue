<template>
  <view
    :class="rootClass"
    role="status"
    data-scope="etag-status-pill"
    :data-valid="parsed !== null ? 'true' : 'false'"
    :data-weak="parsed?.isWeak ? 'true' : 'false'"
    :data-matched="matched === null ? undefined : matched ? 'true' : 'false'"
  >
    <text :class="`mk-${designId}-etag-status-pill__tag`" data-part="tag">
      {{ displayTag }}
    </text>
    <text
      v-if="statusText"
      :class="`mk-${designId}-etag-status-pill__status`"
      data-part="status"
    >
      {{ statusText }}
    </text>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { matchesMpIfNoneMatch, parseMpETag } from '@monok-ui/mp/etag';

export interface MkETagStatusPillProps {
  /** Zero-blur RFC 9110 ETag & If-None-Match status pill SFC template for uni-app easycom. */
  designId?: string;
  etag?: string;
  ifNoneMatch?: string;
}

const props = withDefaults(defineProps<MkETagStatusPillProps>(), {
  designId: 'solid',
  etag: '',
  ifNoneMatch: '',
});

const parsed = computed(() => parseMpETag(props.etag));

const matched = computed<boolean | null>(() => {
  if (!props.ifNoneMatch.trim()) return null;
  if (!parsed.value && props.ifNoneMatch.trim() !== '*') return false;
  return matchesMpIfNoneMatch(props.ifNoneMatch, props.etag);
});

const displayTag = computed(() => {
  if (!parsed.value) return 'Invalid ETag';
  return parsed.value.isWeak ? `W/"${parsed.value.opaqueTag}"` : `"${parsed.value.opaqueTag}"`;
});

const statusText = computed(() => {
  if (!parsed.value) return '';
  if (matched.value === true) return '304 Match';
  if (matched.value === false) return '200 Stale';
  return parsed.value.isWeak ? 'Weak' : 'Strong';
});

const rootClass = computed(() =>
  [
    `mk-${props.designId}-etag-status-pill__root`,
    !parsed.value ? 'mk-invalid' : matched.value === true ? 'mk-match' : matched.value === false ? 'mk-stale' : '',
    parsed.value?.isWeak ? 'mk-weak' : '',
  ]
    .filter(Boolean)
    .join(' ')
);
</script>
