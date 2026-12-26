<template>
  <view
    :class="rootClass"
    role="status"
    data-scope="link-rel-badge"
    :data-rel="primaryLink?.rel"
    :data-count="links.length"
    :data-valid="primaryLink !== null ? 'true' : 'false'"
  >
    <text :class="`mk-${designId}-link-rel-badge__rel`" data-part="rel">
      {{ primaryLink ? primaryLink.rel : 'No link' }}
    </text>
    <text
      v-if="showTarget && primaryLink"
      :class="`mk-${designId}-link-rel-badge__target`"
      data-part="target"
    >
      {{ primaryLink.url }}
    </text>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { parseMpLinkHeader } from '@monok-ui/mp/link-header';

export interface MkLinkRelBadgeProps {
  /** Zero-blur RFC 8288 Web Linking (`Link:`) relation badge SFC template for uni-app easycom. */
  designId?: string;
  header?: string;
  rel?: string;
  showTarget?: boolean;
}

const props = withDefaults(defineProps<MkLinkRelBadgeProps>(), {
  designId: 'solid',
  header: '',
  rel: '',
  showTarget: true,
});

const links = computed(() => parseMpLinkHeader(props.header));

const primaryLink = computed(() => {
  const wanted = props.rel.trim().toLowerCase();
  if (wanted) return links.value.find((item) => item.rel === wanted) ?? null;
  return links.value[0] ?? null;
});

const rootClass = computed(() =>
  [
    `mk-${props.designId}-link-rel-badge__root`,
    primaryLink.value ? 'mk-valid' : 'mk-empty',
  ]
    .filter(Boolean)
    .join(' ')
);
</script>
