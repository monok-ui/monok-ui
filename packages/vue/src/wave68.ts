import { defineComponent, h } from 'vue';
import { encodeBase64UrlUtf8, validateCspNonce } from '@monok-ui/core';

export const MkEncodedTokenPill = defineComponent({
  name: 'MkEncodedTokenPill',
  props: {
    value: { type: String, required: true },
  },
  setup(props) {
    return () =>
      h('code', { 'data-scope': 'encoded-token', 'data-part': 'root' }, encodeBase64UrlUtf8(props.value));
  },
});

export const MkCspNonceBadge = defineComponent({
  name: 'MkCspNonceBadge',
  props: {
    nonce: { type: String, default: undefined },
  },
  setup(props) {
    return () => {
      const check = validateCspNonce(props.nonce);
      const label = check.isValid
        ? `Nonce valid (${check.rawByteLength * 8}-bit)`
        : `Nonce invalid (${check.reason})`;
      return h(
        'span',
        { 'data-scope': 'csp-nonce', 'data-part': 'root', 'data-valid': check.isValid ? 'true' : 'false' },
        label
      );
    };
  },
});
