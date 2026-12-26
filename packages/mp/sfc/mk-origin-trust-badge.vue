<template>
  <view
    :class="rootClass"
    role="status"
    data-scope="origin-trust-badge"
    :data-valid="parsed !== null ? 'true' : 'false'"
    :data-allowed="allowed ? 'true' : 'false'"
    :data-scheme="parsed?.scheme"
  >
    <text :class="`mk-${designId}-origin-trust-badge__origin`" data-part="origin">
      {{ parsed ? parsed.canonical : 'Invalid origin' }}
    </text>
    <text :class="`mk-${designId}-origin-trust-badge__status`" data-part="status">
      {{ statusLabel }}
    </text>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { isMpAllowedOrigin, parseMpSafeOrigin } from '@monok-ui/mp/safe-origin';

export interface MkOriginTrustBadgeProps {
  /** Zero-blur WHATWG Origin trust & allowlist badge SFC template for uni-app easycom. */
  designId?: string;
  origin?: string;
  allowlist?: readonly string[];
}

const props = withDefaults(defineProps<MkOriginTrustBadgeProps>(), {
  designId: 'solid',
  origin: '',
  allowlist: () => [],
});

const parsed = computed(() => parseMpSafeOrigin(props.origin));
const allowed = computed(() =>
  props.allowlist.length > 0 ? isMpAllowedOrigin(props.origin, props.allowlist) : parsed.value !== null
);

const statusLabel = computed(() => {
  if (!parsed.value) return 'Blocked';
  if (props.allowlist.length === 0) return parsed.value.scheme === 'https' ? 'HTTPS' : 'HTTP';
  return allowed.value ? 'Trusted' : 'Untrusted';
});

const rootClass = computed(() =>
  [
    `mk-${props.designId}-origin-trust-badge__root`,
    !parsed.value ? 'mk-invalid' : allowed.value ? 'mk-trusted' : 'mk-untrusted',
  ]
    .filter(Boolean)
    .join(' ')
);
</script>
