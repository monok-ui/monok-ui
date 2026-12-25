<template>
  <view :class="rootClass">
    <view
      v-if="!editing"
      :class="`mk-${designId}-editable__preview`"
      role="button"
      :aria-disabled="String(disabled || readonly)"
      :hover-class="!disabled && !readonly ? 'mk-pressed' : 'none'"
      :hover-start-time="0"
      :hover-stay-time="90"
      @tap="startEdit"
    >
      <text :class="[`mk-${designId}-editable__text`, isEmpty ? 'mk-state-empty' : '']">
        {{ displayText }}
      </text>
    </view>

    <input
      v-else
      :class="`mk-${designId}-editable__input`"
      :value="draft"
      :placeholder="placeholder"
      :focus="editing"
      :confirm-type="confirmType"
      :disabled="disabled"
      @input="handleInput"
      @confirm="handleConfirm"
      @blur="handleBlur"
    />
  </view>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';

export interface MkEditableProps {
  /** Inline click-to-edit SFC template for uni-app easycom. */
  designId?: string;
  modelValue?: string;
  placeholder?: string;
  disabled?: boolean;
  readonly?: boolean;
  trimOnCommit?: boolean;
  submitOnBlur?: boolean;
  confirmType?: 'done' | 'send' | 'search' | 'next' | 'go';
}

const props = withDefaults(defineProps<MkEditableProps>(), {
  designId: 'solid',
  modelValue: '',
  placeholder: 'Tap to edit',
  disabled: false,
  readonly: false,
  trimOnCommit: false,
  submitOnBlur: true,
  confirmType: 'done',
});

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void;
  (e: 'edit'): void;
  (e: 'commit', value: string): void;
  (e: 'cancel', previousValue: string): void;
}>();

const editing = ref(false);
const draft = ref(props.modelValue);

watch(
  () => props.modelValue,
  (next) => {
    if (!editing.value) draft.value = next;
  }
);

const isEmpty = computed(() => props.modelValue.length === 0);
const displayText = computed(() => (isEmpty.value ? props.placeholder : props.modelValue));

const rootClass = computed(() =>
  [
    `mk-${props.designId}-editable__root`,
    editing.value ? 'mk-state-editing' : 'mk-state-preview',
    props.disabled ? 'mk-state-disabled' : '',
    props.readonly ? 'mk-state-readonly' : '',
  ]
    .filter(Boolean)
    .join(' ')
);

function startEdit() {
  if (props.disabled || props.readonly || editing.value) return;
  draft.value = props.modelValue;
  editing.value = true;
  emit('edit');
}

function handleInput(event: { detail?: { value?: string } }) {
  draft.value = event?.detail?.value ?? '';
}

function commitDraft() {
  if (!editing.value) return;
  const committed = props.trimOnCommit ? draft.value.trim() : draft.value;
  editing.value = false;
  draft.value = committed;
  if (committed !== props.modelValue) {
    emit('update:modelValue', committed);
  }
  emit('commit', committed);
}

function cancelDraft() {
  if (!editing.value) return;
  editing.value = false;
  draft.value = props.modelValue;
  emit('cancel', props.modelValue);
}

function handleConfirm() {
  commitDraft();
}

function handleBlur() {
  if (!editing.value) return;
  if (props.submitOnBlur) commitDraft();
  else cancelDraft();
}

defineExpose({ edit: startEdit, commit: commitDraft, cancel: cancelDraft });
</script>
