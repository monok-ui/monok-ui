<template>
  <view
    :class="rootClass"
    role="status"
    data-scope="encoding-badge"
    :data-coding="resolved ?? undefined"
    :data-matched="resolved !== null ? 'true' : 'false'"
  >
    <text :class="`mk-${designId}-encoding-badge__coding`" data-part="coding">
      {{ resolved ?? 'Not acceptable' }}
    </text>
    <text
      v-if="showStatus"
      :class="`mk-${designId}-encoding-badge__status`"
      data-part="status"
    >
      {{ resolved ? (resolved === 'identity' ? 'Plain' : 'Compressed') : '406' }}
    </text>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { negotiateMpContentEncoding } from '@monok-ui/mp/content-encoding';

export interface MkEncodingBadgeProps {
  /** Zero-blur RFC 9110 §12.5.3 `Accept-Encoding` negotiation badge SFC template for uni-app easycom. */
  designId?: string;
  header?: string;
  supported?: string[];
  tieBreak?: 'server' | 'client';
  showStatus?: boolean;
}

const props = withDefaults(defineProps<MkEncodingBadgeProps>(), {
  designId: 'solid',
  header: '',
  supported: () => ['br', 'gzip', 'identity'],
  tieBreak: 'server',
  showStatus: true,
});

const resolved = computed(() =>
  negotiateMpContentEncoding(props.header, props.supported, { tieBreak: props.tieBreak })
);

const rootClass = computed(() =>
  [
    `mk-${props.designId}-encoding-badge__root`,
    resolved.value ? 'mk-matched' : 'mk-unmatched',
  ]
    .filter(Boolean)
    .join(' ')
);
</script>
