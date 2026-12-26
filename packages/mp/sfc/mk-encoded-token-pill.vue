<template>
  <view
    :class="rootClass"
    role="status"
    :aria-label="ariaLabel"
    data-scope="encoded-token-pill"
    :data-mode="mode"
    :data-valid="isValid ? 'true' : 'false'"
  >
    <text v-if="label" :class="`mk-${designId}-encoded-token-pill__key`" data-part="key">
      {{ label }}
    </text>
    <text :class="`mk-${designId}-encoded-token-pill__value`" data-part="value" selectable>
      {{ output }}
    </text>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { decodeMpBase64UrlUtf8, encodeMpBase64UrlUtf8 } from '@monok-ui/mp/base64-url';

export interface MkEncodedTokenPillProps {
  /** Zero-blur RFC 4648 Base64URL token preview pill SFC template for uni-app easycom. */
  designId?: string;
  value: string;
  mode?: 'encode' | 'decode';
  label?: string;
}

const props = withDefaults(defineProps<MkEncodedTokenPillProps>(), {
  designId: 'solid',
  mode: 'encode',
  label: '',
});

const decoded = computed(() =>
  props.mode === 'decode' ? decodeMpBase64UrlUtf8(props.value) : null
);

const isValid = computed(() => (props.mode === 'decode' ? decoded.value !== null : true));

const output = computed(() => {
  if (props.mode === 'encode') {
    return encodeMpBase64UrlUtf8(props.value);
  }
  return decoded.value ?? 'Invalid Base64URL';
});

const ariaLabel = computed(() => {
  const prefix = props.label ? `${props.label}: ` : '';
  return isValid.value
    ? `${prefix}${props.mode === 'encode' ? 'Encoded' : 'Decoded'} token ${output.value}`
    : `${prefix}Invalid Base64URL token`;
});

const rootClass = computed(() =>
  [
    `mk-${props.designId}-encoded-token-pill__root`,
    `mk-mode-${props.mode}`,
    isValid.value ? '' : 'mk-invalid',
  ]
    .filter(Boolean)
    .join(' ')
);
</script>
