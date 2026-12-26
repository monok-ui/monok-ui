<template>
  <view
    :class="rootClass"
    role="status"
    data-scope="cors-origin-pill"
    :data-valid="parsed !== null ? 'true' : 'false'"
    :data-allowed="allowed ? 'true' : 'false'"
    :data-credentials="withCredentials ? 'true' : 'false'"
  >
    <text :class="`mk-${designId}-cors-origin-pill__host`" data-part="host">
      {{ displayHost }}
    </text>
    <text :class="`mk-${designId}-cors-origin-pill__policy`" data-part="policy">
      {{ policyLabel }}
    </text>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { isMpAllowedOrigin, parseMpSafeOrigin } from '@monok-ui/mp/safe-origin';

export interface MkCorsOriginPillProps {
  /** Zero-blur CORS origin verification pill SFC template for uni-app easycom. */
  designId?: string;
  origin?: string;
  allowlist?: readonly string[];
  withCredentials?: boolean;
}

const props = withDefaults(defineProps<MkCorsOriginPillProps>(), {
  designId: 'solid',
  origin: '',
  allowlist: () => [],
  withCredentials: false,
});

const parsed = computed(() => parseMpSafeOrigin(props.origin));
const allowed = computed(() =>
  props.allowlist.includes('*') && !props.withCredentials
    ? parsed.value !== null
    : isMpAllowedOrigin(props.origin, props.allowlist)
);

const displayHost = computed(() => {
  if (!parsed.value) return 'null';
  return parsed.value.port === null ? parsed.value.host : `${parsed.value.host}:${parsed.value.port}`;
});

const policyLabel = computed(() => {
  if (!parsed.value) return 'Deny';
  if (!allowed.value) return 'Deny';
  return props.withCredentials ? 'Allow-Creds' : 'Allow';
});

const rootClass = computed(() =>
  [
    `mk-${props.designId}-cors-origin-pill__root`,
    allowed.value ? 'mk-allowed' : 'mk-denied',
    props.withCredentials ? 'mk-credentials' : '',
  ]
    .filter(Boolean)
    .join(' ')
);
</script>
