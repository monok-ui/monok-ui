<template>
  <view
    :class="rootClass"
    role="status"
    :aria-label="ariaLabel"
    data-scope="json-path-pill"
    :data-valid="parsedTokens !== null ? 'true' : 'false'"
    :data-root="isRoot ? 'true' : 'false'"
    :data-depth="parsedTokens ? parsedTokens.length : 0"
  >
    <text :class="`mk-${designId}-json-path-pill__label`" data-part="label" selectable>
      {{ displayText }}
    </text>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';

export interface MkJsonPathPillProps {
  /** Zero-blur RFC 6901 JSON Pointer pill SFC template for uni-app easycom. */
  designId?: string;
  pointer: string;
  separator?: string;
}

const props = withDefaults(defineProps<MkJsonPathPillProps>(), {
  designId: 'solid',
  separator: ' › ',
});

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const INVALID_TILDE_RE = /~(?![01])/;

const parsedTokens = computed<string[] | null>(() => {
  if (props.pointer === '') return [];
  if (!props.pointer.startsWith('/')) return null;
  const rawTokens = props.pointer.slice(1).split('/');
  const out: string[] = [];
  for (const token of rawTokens) {
    if (INVALID_TILDE_RE.test(token)) return null;
    const decoded = token.replace(/~1/g, '/').replace(/~0/g, '~');
    if (FORBIDDEN_KEYS.has(decoded)) return null;
    out.push(decoded);
  }
  return out;
});

const isRoot = computed(() => parsedTokens.value !== null && parsedTokens.value.length === 0);

const displayText = computed(() => {
  if (parsedTokens.value === null) return props.pointer;
  if (parsedTokens.value.length === 0) return '(root)';
  return parsedTokens.value.join(props.separator);
});

const ariaLabel = computed(() => {
  if (parsedTokens.value === null) return `Invalid JSON Pointer ${props.pointer}`;
  if (parsedTokens.value.length === 0) return 'JSON Pointer root';
  return `JSON Pointer ${parsedTokens.value.join(', ')}`;
});

const rootClass = computed(() =>
  [
    `mk-${props.designId}-json-path-pill__root`,
    isRoot.value ? 'mk-root' : '',
    parsedTokens.value === null ? 'mk-invalid' : '',
  ]
    .filter(Boolean)
    .join(' ')
);
</script>
