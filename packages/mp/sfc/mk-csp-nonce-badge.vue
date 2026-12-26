<template>
  <view
    :class="rootClass"
    role="status"
    :aria-label="ariaLabel"
    data-scope="csp-nonce-badge"
    :data-valid="check.isValid ? 'true' : 'false'"
    :data-bytes="check.rawByteLength"
    :data-reason="check.reason || undefined"
  >
    <text :class="`mk-${designId}-csp-nonce-badge__status`" data-part="status">
      {{ statusText }}
    </text>
    <text :class="`mk-${designId}-csp-nonce-badge__entropy`" data-part="entropy">
      {{ check.rawByteLength * 8 }}b
    </text>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { validateMpCspNonce } from '@monok-ui/mp/csp-nonce';

export interface MkCspNonceBadgeProps {
  /** Zero-blur W3C CSP Level 3 nonce entropy badge SFC template for uni-app easycom. */
  designId?: string;
  nonce?: string | null;
  minRawBytes?: number;
}

const props = withDefaults(defineProps<MkCspNonceBadgeProps>(), {
  designId: 'solid',
  nonce: '',
  minRawBytes: 16,
});

const check = computed(() => validateMpCspNonce(props.nonce, props.minRawBytes));

const statusText = computed(() => {
  if (check.value.isValid) return 'Valid CSP nonce';
  if (check.value.reason === 'empty') return 'Missing nonce';
  if (check.value.reason === 'invalid_charset') return 'Invalid charset';
  return 'Low entropy';
});

const ariaLabel = computed(
  () => `${statusText.value} (${check.value.rawByteLength} raw bytes)`
);

const rootClass = computed(() =>
  [
    `mk-${props.designId}-csp-nonce-badge__root`,
    check.value.isValid ? 'mk-valid' : 'mk-invalid',
  ]
    .filter(Boolean)
    .join(' ')
);
</script>
