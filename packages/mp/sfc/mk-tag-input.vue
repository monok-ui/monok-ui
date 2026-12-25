<template>
  <view
    :class="[
      `mk-${designId}-tag-input__root`,
      disabled ? 'mk-state-disabled' : '',
      atLimit ? 'mk-tag-input-limit' : '',
    ]"
    :aria-disabled="disabled ? 'true' : undefined"
  >
    <view :class="`mk-${designId}-tag-input__list`">
      <view
        v-for="tag in modelValue"
        :key="tag"
        :class="`mk-${designId}-tag-input__tag`"
      >
        <text :class="`mk-${designId}-tag-input__label`">{{ tag }}</text>
        <view
          v-if="!disabled && !readonly"
          :class="`mk-${designId}-tag-input__remove`"
          role="button"
          :aria-label="`Remove ${tag}`"
          hover-class="mk-pressed"
          :hover-start-time="0"
          :hover-stay-time="90"
          @tap.stop="removeTag(tag)"
        >
          <text>×</text>
        </view>
      </view>
    </view>

    <input
      :class="`mk-${designId}-tag-input__control`"
      :value="draft"
      :placeholder="placeholder"
      :disabled="disabled || readonly || atLimit"
      confirm-type="done"
      @input="handleInput"
      @confirm="commitDraft"
    />
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';

export interface MkTagInputProps {
  /** Touch-friendly multi-tag input SFC template for uni-app easycom. */
  designId?: string;
  modelValue?: string[];
  placeholder?: string;
  maxTags?: number;
  disabled?: boolean;
  readonly?: boolean;
  allowDuplicates?: boolean;
}

const props = withDefaults(defineProps<MkTagInputProps>(), {
  designId: 'solid',
  modelValue: () => [],
  placeholder: 'Add tag',
  maxTags: 0,
  disabled: false,
  readonly: false,
  allowDuplicates: false,
});

const emit = defineEmits<{
  (e: 'update:modelValue', tags: string[]): void;
  (e: 'change', tags: string[]): void;
}>();

const draft = ref('');

const normalizedLimit = computed(() =>
  Number.isFinite(props.maxTags) && props.maxTags > 0 ? Math.trunc(props.maxTags) : null
);

const atLimit = computed(
  () => normalizedLimit.value !== null && props.modelValue.length >= normalizedLimit.value
);

function handleInput(event: { detail?: { value?: string } }) {
  const next = event?.detail?.value ?? '';
  if (next.includes(',') || next.includes(';') || next.includes('\n')) {
    commitText(next);
    draft.value = '';
    return;
  }
  draft.value = next;
}

function commitText(rawText: string) {
  if (props.disabled || props.readonly) return;
  const parts = rawText
    .split(/[,;\r\n]+/)
    .map((part) => part.trim())
    .filter((part) => part.length > 0);
  if (parts.length === 0) return;

  const next = [...props.modelValue];
  const seen = new Set(next.map((t) => t.toLowerCase()));
  let changed = false;

  for (const part of parts) {
    if (normalizedLimit.value !== null && next.length >= normalizedLimit.value) break;
    const key = part.toLowerCase();
    if (!props.allowDuplicates && seen.has(key)) continue;
    next.push(part);
    seen.add(key);
    changed = true;
  }

  if (changed) {
    emit('update:modelValue', next);
    emit('change', next);
  }
}

function commitDraft() {
  commitText(draft.value);
  draft.value = '';
}

function removeTag(tag: string) {
  if (props.disabled || props.readonly) return;
  const needle = tag.toLowerCase();
  const idx = props.modelValue.findIndex((item) => item.toLowerCase() === needle);
  if (idx < 0) return;
  const next = props.modelValue.filter((_, i) => i !== idx);
  emit('update:modelValue', next);
  emit('change', next);
}

defineExpose({ commitDraft, removeTag });
</script>
