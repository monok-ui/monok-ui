<template>
  <view
    :class="rootClass"
    role="status"
    data-scope="payload-encoding-pill"
    :data-matched="negotiated !== null ? 'true' : 'false'"
    :data-encoding="negotiated ?? undefined"
  >
    <text :class="`mk-${designId}-payload-encoding-pill__encoding`" data-part="encoding">
      {{ negotiated ?? 'No match' }}
    </text>
    <text
      v-if="showStatus"
      :class="`mk-${designId}-payload-encoding-pill__status`"
      data-part="status"
    >
      {{ negotiated ? 'Negotiated' : '406' }}
    </text>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { negotiateMpContentEncoding } from '@monok-ui/mp/content-encoding';

export interface MkPayloadEncodingPillProps {
  /** Zero-DOM RFC 9110 §12.5.3 Accept-Encoding pill SFC template for uni-app easycom. */
  designId?: string;
  header?: string;
  supported?: readonly string[];
  tieBreak?: 'server' | 'client';
  showStatus?: boolean;
}

const props = withDefaults(defineProps<MkPayloadEncodingPillProps>(), {
  designId: 'solid',
  header: '',
  supported: () => ['br', 'gzip', 'identity'],
  tieBreak: 'server',
  showStatus: true,
});

const negotiated = computed(() =>
  negotiateMpContentEncoding(props.header, props.supported, { tieBreak: props.tieBreak })
);

const rootClass = computed(() =>
  [
    `mk-${props.designId}-payload-encoding-pill__root`,
    negotiated.value ? 'mk-matched' : 'mk-none',
  ]
    .filter(Boolean)
    .join(' ')
);
</script>
