<script setup lang="ts">
import { ref } from 'vue';

const props = withDefaults(
  defineProps<{
    tone?: 'action' | 'ink' | 'surface' | 'success';
    disabled?: boolean;
  }>(),
  { tone: 'action', disabled: false }
);

const emit = defineEmits<{ (e: 'press'): void }>();
const pressed = ref(false);

function handleClick() {
  if (props.disabled) return;
  emit('press');
}
</script>

<template>
  <button
    type="button"
    class="mk-solid-button"
    data-mk-design="solid"
    :data-mk-tone="props.tone"
    :data-mk-pressed="pressed ? 'true' : 'false'"
    :disabled="props.disabled"
    @pointerdown="pressed = true"
    @pointerup="pressed = false"
    @pointercancel="pressed = false"
    @click="handleClick"
  >
    <slot />
  </button>
</template>
