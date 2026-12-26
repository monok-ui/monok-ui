<template>
  <view
    :class="rootClass"
    data-scope="masked-value"
    :data-kind="kind"
    :data-revealed="revealed ? 'true' : 'false'"
  >
    <text :class="`mk-${designId}-masked-value__display`" data-part="display">{{ displayText }}</text>
    <view
      v-if="toggleable"
      :class="`mk-${designId}-masked-value__toggle`"
      role="button"
      :aria-pressed="revealed ? 'true' : 'false'"
      :aria-label="revealed ? hideLabel : revealLabel"
      hover-class="mk-pressed"
      :hover-start-time="0"
      :hover-stay-time="90"
      @tap.stop="emit('toggle', !revealed)"
    >
      <text>{{ revealed ? hideLabel : revealLabel }}</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { maskMpEmail, maskMpLast4, maskMpSecret } from '@monok-ui/mp/privacy-mask';

export type MkMaskedValueKind = 'last4' | 'email' | 'secret';

export interface MkMaskedValueProps {
  /** Zero-blur PII/secret masked value SFC template for uni-app easycom. */
  designId?: string;
  value: string;
  kind?: MkMaskedValueKind;
  revealed?: boolean;
  toggleable?: boolean;
  revealLabel?: string;
  hideLabel?: string;
}

const props = withDefaults(defineProps<MkMaskedValueProps>(), {
  designId: 'solid',
  kind: 'secret',
  revealed: false,
  toggleable: false,
  revealLabel: 'Reveal',
  hideLabel: 'Hide',
});

const emit = defineEmits<{
  (e: 'toggle', nextRevealed: boolean): void;
}>();

const displayText = computed(() => {
  if (!props.value) return '';
  if (props.revealed) return props.value;
  if (props.kind === 'last4') return maskMpLast4(props.value);
  if (props.kind === 'email') return maskMpEmail(props.value);
  return maskMpSecret(props.value);
});

const rootClass = computed(() => `mk-${props.designId}-masked-value__root`);
</script>
