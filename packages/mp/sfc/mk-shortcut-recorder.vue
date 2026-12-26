<template>
  <view
    :class="rootClass"
    data-scope="shortcut-recorder"
    :data-recording="String(snapshot.recording)"
    :data-conflict="String(Boolean(snapshot.conflict))"
    :data-disabled="String(snapshot.disabled)"
  >
    <text v-if="label" :class="`mk-${designId}-shortcut-recorder__label`">{{ label }}</text>

    <view :class="`mk-${designId}-shortcut-recorder__row`">
      <view
        :class="`mk-${designId}-shortcut-recorder__trigger`"
        role="button"
        :aria-pressed="String(snapshot.recording)"
        :aria-disabled="snapshot.disabled ? 'true' : undefined"
        :hover-class="snapshot.disabled ? '' : 'mk-pressed'"
        :hover-start-time="0"
        :hover-stay-time="90"
        @tap.stop="handleToggleRecording"
      >
        <text>{{ triggerText }}</text>
      </view>

      <view
        v-if="snapshot.binding"
        :class="`mk-${designId}-shortcut-recorder__clear`"
        role="button"
        :aria-label="clearLabel"
        :aria-disabled="snapshot.disabled ? 'true' : undefined"
        :hover-class="snapshot.disabled ? '' : 'mk-pressed'"
        :hover-start-time="0"
        :hover-stay-time="90"
        @tap.stop="handleClear"
      >
        <text>{{ clearLabel }}</text>
      </view>
    </view>

    <text
      v-if="snapshot.conflict"
      :class="`mk-${designId}-shortcut-recorder__conflict`"
      role="alert"
      aria-live="polite"
    >
      {{ conflictText }}
    </text>
  </view>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import {
  createMpShortcutRecorderModel,
  type MpShortcutPlatform,
  type MpShortcutRecorderSnapshot,
} from '@monok-ui/mp/shortcut-recorder';

export interface MkShortcutRecorderProps {
  /** Zero-DOM shortcut recorder SFC template for uni-app easycom. */
  designId?: string;
  modelValue?: string;
  reserved?: string[];
  platform?: MpShortcutPlatform;
  label?: string;
  placeholder?: string;
  recordingText?: string;
  clearLabel?: string;
  disabled?: boolean;
}

const props = withDefaults(defineProps<MkShortcutRecorderProps>(), {
  designId: 'solid',
  modelValue: '',
  reserved: () => [],
  platform: 'other',
  label: '',
  placeholder: 'Tap to assign shortcut',
  recordingText: 'Press keys…',
  clearLabel: 'Clear',
  disabled: false,
});

const emit = defineEmits<{
  (e: 'update:modelValue', binding: string): void;
  (e: 'change', detail: { binding: string; displayLabel: string }): void;
  (e: 'conflict', detail: { binding: string; reserved: string; displayLabel: string }): void;
}>();

const model = createMpShortcutRecorderModel({
  defaultBinding: props.modelValue,
  reserved: props.reserved,
  platform: props.platform,
  disabled: props.disabled,
  onChange: (binding, displayLabel) => {
    emit('update:modelValue', binding);
    emit('change', { binding, displayLabel });
  },
  onConflict: (binding, reserved, displayLabel) => {
    emit('conflict', { binding, reserved, displayLabel });
  },
});

const snapshot = ref<MpShortcutRecorderSnapshot>(model.getSnapshot());
const unsubscribe = model.subscribe((next) => {
  snapshot.value = next;
});

onBeforeUnmount(() => {
  unsubscribe();
});

watch(
  () => props.modelValue,
  (next) => {
    model.setBinding(next ?? '');
  }
);

watch(
  () => props.platform,
  (next) => {
    model.setPlatform(next === 'mac' ? 'mac' : 'other');
  }
);

watch(
  () => props.reserved,
  (next) => {
    model.setReserved(Array.isArray(next) ? next : []);
  },
  { deep: true }
);

watch(
  () => props.disabled,
  (next) => {
    model.setDisabled(Boolean(next));
  }
);

const rootClass = computed(() =>
  [
    `mk-${props.designId}-shortcut-recorder__root`,
    snapshot.value.recording ? 'mk-recording' : '',
    snapshot.value.conflict ? 'mk-conflict' : '',
    snapshot.value.disabled ? 'mk-disabled' : '',
  ]
    .filter(Boolean)
    .join(' ')
);

const triggerText = computed(() => {
  if (snapshot.value.recording) return props.recordingText;
  return snapshot.value.displayLabel || props.placeholder;
});

const conflictText = computed(() =>
  snapshot.value.conflictLabel ? `Conflicts with ${snapshot.value.conflictLabel}` : ''
);

function handleToggleRecording() {
  if (snapshot.value.disabled) return;
  if (snapshot.value.recording) {
    model.stopRecording();
  } else {
    model.startRecording();
  }
}

function handleClear() {
  if (snapshot.value.disabled) return;
  model.clear();
}
</script>
