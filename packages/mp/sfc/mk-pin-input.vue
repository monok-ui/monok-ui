<template>
  <view :class="part('pin-input', 'root', { disabled: snapshot.disabled, complete: snapshot.complete })">
    <view :class="part('pin-input', 'cells')" role="group" :aria-label="label || ariaLabel">
      <input
        v-for="(cell, index) in snapshot.cells"
        :key="index"
        :class="part('pin-input', 'cell', { active: index === snapshot.activeIndex, filled: Boolean(cell), disabled: snapshot.disabled })"
        :type="numericOnly ? 'number' : 'text'"
        :password="mask"
        :value="cell"
        :maxlength="length"
        :disabled="snapshot.disabled"
        :focus="focusedIndex === index"
        :aria-label="`${label || ariaLabel || 'Code'} ${index + 1}`"
        @focus="onFocus(index)"
        @input="onInput($event, index)"
      />
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { createPinInputMachine } from '@monok-ui/core/pin-input';
import { useMachine, usePart } from './internal/shared';

const part = usePart();

export interface MkPinInputProps {
  /** Number of code cells. */
  length?: number;
  /** Controlled code string. Use with `v-model`. */
  modelValue?: string;
  /** Initial code string without `v-model`. */
  defaultValue?: string;
  /** Restricts input to digits. */
  numericOnly?: boolean;
  /** Masks entered characters. */
  mask?: boolean;
  /** Disables all cells. */
  disabled?: boolean;
  /** Name of the field for screen readers. It is not shown, so write a visible label yourself. */
  label?: string;
  /** Accessible name when `label` is omitted. */
  ariaLabel?: string;
}

const props = withDefaults(defineProps<MkPinInputProps>(), {
  length: 4,
  modelValue: undefined,
  defaultValue: '',
  numericOnly: true,
  mask: false,
  disabled: false,
  label: undefined,
  ariaLabel: undefined,
});

const emit = defineEmits<{
  /** The characters changed, by typing, pasting or deleting. */
  (e: 'update:modelValue', value: string): void;
  /** All characters are filled in. Fires again when one of them is replaced. */
  (e: 'complete', value: string): void;
}>();

const focusedIndex = ref(-1);

const { snapshot, send } = useMachine(createPinInputMachine, () => ({
  length: props.length,
  value: props.modelValue,
  defaultValue: props.defaultValue,
  numericOnly: props.numericOnly,
  disabled: props.disabled,
  onValueChange: (value: string) => emit('update:modelValue', value),
  onComplete: (value: string) => emit('complete', value),
}));

function onFocus(index: number) {
  focusedIndex.value = index;
  send({ type: 'FOCUS', index });
}

function onInput(event: { detail?: { value?: string } }, index: number) {
  const typed = event.detail?.value ?? '';
  const before = snapshot.value.cells[index] ?? '';
  let raw = props.numericOnly ? typed.replace(/\D+/g, '') : typed.replace(/\s+/g, '');
  // What is not allowed changes nothing.
  if (typed.length > 0 && (raw.length === 0 || (raw === before && typed !== raw))) return;
  // One more character in a full cell replaces it, on whichever side it was typed.
  if (before && raw.length === 2 && raw.includes(before)) raw = raw.replace(before, '');
  if (raw.length === 0) {
    send({ type: 'BACKSPACE', index });
    focusedIndex.value = Math.max(0, index - 1);
  } else if (raw.length > 1) {
    send({ type: 'PASTE', text: raw, index });
    focusedIndex.value = Math.min(props.length - 1, index + raw.length);
  } else {
    send({ type: 'SET_CHAR', index, char: raw });
    focusedIndex.value = Math.min(props.length - 1, index + 1);
  }
}
</script>
