<template>
  <view
    :class="rootClass"
    :role="politeness === 'assertive' ? 'alert' : politeness === 'polite' ? 'status' : undefined"
    :aria-live="politeness"
    :aria-atomic="String(atomic)"
    :data-hidden="String(hidden)"
  >
    <text :class="`mk-${designId}-live-region__text`">{{ renderedText }}</text>
  </view>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';

export type MkLiveRegionPoliteness = 'polite' | 'assertive' | 'off';

export interface MkLiveRegionProps {
  /** Screen-reader live announcement SFC with ZWSP repeat toggle for uni-app easycom. */
  designId?: string;
  message?: string;
  politeness?: MkLiveRegionPoliteness;
  atomic?: boolean;
  hidden?: boolean;
}

const props = withDefaults(defineProps<MkLiveRegionProps>(), {
  designId: 'solid',
  message: '',
  politeness: 'polite',
  atomic: true,
  hidden: true,
});

const emit = defineEmits<{
  (e: 'announce', payload: { message: string; politeness: MkLiveRegionPoliteness; toggled: boolean }): void;
}>();

const lastMessage = ref('');
const toggled = ref(false);
const renderedText = ref('');

function announce(rawMessage: string, overridePoliteness?: MkLiveRegionPoliteness): string {
  const trimmed = rawMessage.trim();
  if (!trimmed) return '';
  const effectivePoliteness = overridePoliteness ?? props.politeness;
  if (trimmed === lastMessage.value) {
    toggled.value = !toggled.value;
  } else {
    lastMessage.value = trimmed;
    toggled.value = false;
  }
  const output = toggled.value ? `${trimmed}\u200B` : trimmed;
  renderedText.value = output;
  emit('announce', {
    message: trimmed,
    politeness: effectivePoliteness,
    toggled: toggled.value,
  });
  return output;
}

function clear() {
  lastMessage.value = '';
  toggled.value = false;
  renderedText.value = '';
}

watch(
  () => props.message,
  (next) => {
    if (next) announce(next);
    else clear();
  },
  { immediate: true }
);

const rootClass = computed(() =>
  [
    `mk-${props.designId}-live-region__root`,
    `mk-politeness-${props.politeness}`,
    props.hidden ? 'mk-live-region-hidden' : '',
  ]
    .filter(Boolean)
    .join(' ')
);

defineExpose({ announce, clear });
</script>
