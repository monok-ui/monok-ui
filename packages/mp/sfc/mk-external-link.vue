<template>
  <view
    :class="rootClass"
    role="link"
    :aria-label="ariaLabel"
    :aria-disabled="isBlocked || disabled ? 'true' : undefined"
    data-scope="external-link"
    :data-external="isExternal ? 'true' : 'false'"
    :data-blocked="isBlocked ? 'true' : 'false'"
    :data-rel="resolvedRel || undefined"
    :hover-class="isBlocked || disabled ? '' : 'mk-pressed'"
    :hover-start-time="0"
    :hover-stay-time="90"
    @tap="handleTap"
  >
    <text :class="`mk-${designId}-external-link__label`" data-part="anchor">
      {{ label || href }}
    </text>
    <text
      v-if="isExternal && showIndicator"
      :class="`mk-${designId}-external-link__indicator`"
      data-part="indicator"
      aria-hidden="true"
    >
      ↗
    </text>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';

export interface MkExternalLinkProps {
  /** Zero-blur external link SFC template with safe scheme blocking for uni-app easycom. */
  designId?: string;
  href: string;
  label?: string;
  target?: string;
  baseOrigin?: string;
  stripReferrer?: boolean;
  ugc?: boolean;
  showIndicator?: boolean;
  disabled?: boolean;
}

const props = withDefaults(defineProps<MkExternalLinkProps>(), {
  designId: 'solid',
  label: '',
  target: '_blank',
  baseOrigin: '',
  stripReferrer: true,
  ugc: false,
  showIndicator: true,
  disabled: false,
});

const emit = defineEmits<{
  (e: 'navigate', payload: { href: string; external: boolean; rel?: string }): void;
  (e: 'blocked', href: string): void;
}>();

const BLOCKED_SCHEME_RE = /^(?:javascript|data|vbscript):/i;
const STRIP_CTRL_WS_RE = /[\u0000-\u0020\u007f]+/g;

const isBlocked = computed(() =>
  BLOCKED_SCHEME_RE.test(props.href.replace(STRIP_CTRL_WS_RE, ''))
);

const isExternal = computed(() => {
  const trimmed = props.href.trim();
  if (!trimmed || trimmed.startsWith('#') || isBlocked.value) return false;
  if (!/^https?:\/\//i.test(trimmed)) return false;
  if (!props.baseOrigin) return true;
  const origin = props.baseOrigin.trim().toLowerCase().replace(/\/+$/, '');
  const lower = trimmed.toLowerCase();
  if (
    lower === origin ||
    lower.startsWith(`${origin}/`) ||
    lower.startsWith(`${origin}?`) ||
    lower.startsWith(`${origin}#`)
  ) {
    return false;
  }
  return true;
});

const resolvedRel = computed(() => {
  const tokens = new Set<string>();
  if (props.target === '_blank') {
    tokens.add('noopener');
    if (props.stripReferrer !== false) tokens.add('noreferrer');
  } else if (props.stripReferrer) {
    tokens.add('noreferrer');
  }
  if (props.ugc) tokens.add('ugc');
  return tokens.size > 0 ? Array.from(tokens).join(' ') : undefined;
});

const ariaLabel = computed(() => {
  const text = props.label || props.href;
  if (isBlocked.value) return `Blocked link ${text}`;
  return isExternal.value ? `${text} (opens external link)` : text;
});

const rootClass = computed(() =>
  [
    `mk-${props.designId}-external-link__root`,
    isExternal.value ? 'mk-external' : '',
    isBlocked.value ? 'mk-blocked' : '',
    props.disabled ? 'mk-disabled' : '',
  ]
    .filter(Boolean)
    .join(' ')
);

function handleTap() {
  if (props.disabled) return;
  if (isBlocked.value) {
    emit('blocked', props.href);
    return;
  }
  emit('navigate', {
    href: props.href.trim(),
    external: isExternal.value,
    rel: resolvedRel.value,
  });
}
</script>
