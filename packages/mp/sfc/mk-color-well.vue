<template>
  <view
    v-if="disabled"
    :class="part('color-well', 'trigger', { disabled: true })"
    role="button"
    :aria-label="`${resolvedLabel}: ${currentValue}`"
    aria-disabled="true"
  >
    <view :class="part('color-well', 'ring')" aria-hidden="true">
      <view :class="part('color-well', 'preview')" :style="previewStyle" />
    </view>
  </view>
  <mk-popover v-else v-model:open="popoverOpen" :label="resolvedLabel">
    <template #trigger>
      <view
        :class="part('color-well', 'trigger')"
        role="button"
        :aria-label="`${resolvedLabel}: ${currentValue}`"
      >
        <view :class="part('color-well', 'ring')" aria-hidden="true">
          <view :class="part('color-well', 'preview')" :style="previewStyle" />
        </view>
      </view>
    </template>
    <view :class="part('color-well', 'panel')">
      <view :class="part('color-well', 'grid')" role="radiogroup" :aria-label="resolvedLabel">
        <view
          v-for="(hex, index) in normalizedSwatches"
          :key="`${hex}-${index}`"
          :class="part('color-well', 'swatch', { checked: hex === currentValue })"
          :style="`background-color: ${hex};`"
          role="radio"
          :aria-checked="hex === currentValue"
          :aria-label="hex"
          @tap="selectSwatch(hex)"
        />
      </view>
      <view :class="part('color-well', 'custom')">
        <text :class="part('color-well', 'custom-label')">{{ theme.messages.customColor }}</text>
        <input
          :class="part('color-well', 'custom-input')"
          type="text"
          :value="currentValue"
          maxlength="7"
          :aria-label="theme.messages.customColor"
          @confirm="onCustomConfirm"
          @blur="onCustomConfirm"
        />
      </view>
    </view>
  </mk-popover>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { DEFAULT_COLOR_SWATCHES, normalizeHexColor } from '@monok-ui/core/touch';
import { usePart, useTheme } from './internal/shared';
import MkPopover from './mk-popover.vue';

const part = usePart();
const theme = useTheme();

export interface MkColorWellProps {
  /** Controlled hex color (`#RRGGBB`). Use with `v-model`. */
  modelValue?: string;
  /** Initial hex color when uncontrolled. */
  defaultValue?: string;
  /** Accessible name for the color well and swatch grid. */
  label?: string;
  /** Preset hex colors displayed inside the picker grid. */
  swatches?: readonly string[];
  /** Disables opening the picker. */
  disabled?: boolean;
}

const props = withDefaults(defineProps<MkColorWellProps>(), {
  modelValue: undefined,
  defaultValue: '#007AFF',
  label: undefined,
  swatches: () => DEFAULT_COLOR_SWATCHES,
  disabled: false,
});

const emit = defineEmits<{
  /** Another color was chosen, from the grid or typed in. Passes it as uppercase `#RRGGBB`. */
  (e: 'update:modelValue', value: string): void
}>();

const popoverOpen = ref(false);
const innerValue = ref(normalizeHexColor(props.defaultValue));
const currentValue = computed(() =>
  props.modelValue !== undefined ? normalizeHexColor(props.modelValue) : innerValue.value
);
const resolvedLabel = computed(() => props.label ?? theme.value.messages.chooseColor);
const normalizedSwatches = computed(() =>
  props.swatches.map((hex) => normalizeHexColor(hex, '#000000'))
);
const previewStyle = computed(() => `background-color: ${currentValue.value};`);

function commit(next: string) {
  const prev = currentValue.value;
  const hex = normalizeHexColor(next, prev);
  if (props.modelValue === undefined) innerValue.value = hex;
  if (hex !== prev) emit('update:modelValue', hex);
}

function selectSwatch(hex: string) {
  commit(hex);
  popoverOpen.value = false;
}

function onCustomConfirm(event: { detail?: { value?: string } }) {
  const raw = event.detail?.value;
  if (raw) commit(raw);
}
</script>
