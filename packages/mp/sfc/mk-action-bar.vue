<template>
  <view
    v-if="snapshot.isOpen"
    :class="rootClass"
    role="region"
    :aria-label="ariaLabel"
    data-scope="action-bar"
    :data-selected-count="String(snapshot.selectedCount)"
    :data-open="String(snapshot.isOpen)"
    :data-busy="String(snapshot.isBusy)"
    :data-disabled="String(snapshot.disabled)"
  >
    <text :class="`mk-${designId}-action-bar__count`" data-part="count">
      {{ formattedCount }}
    </text>

    <view :class="`mk-${designId}-action-bar__actions`">
      <view
        v-for="act in actions"
        :key="act.id"
        :class="[
          `mk-${designId}-action-bar__action`,
          act.tone === 'danger' ? 'mk-tone-danger' : '',
          snapshot.busyActionId === act.id ? 'mk-busy' : '',
        ]"
        role="button"
        data-part="action"
        :data-action-id="act.id"
        :aria-disabled="isActionDisabled(act) ? 'true' : undefined"
        :hover-class="isActionDisabled(act) ? '' : 'mk-pressed'"
        :hover-start-time="0"
        :hover-stay-time="90"
        @tap.stop="handleAction(act)"
      >
        <text>{{ act.label }}</text>
      </view>

      <view
        :class="`mk-${designId}-action-bar__clear`"
        role="button"
        data-part="clear"
        :aria-disabled="snapshot.disabled || snapshot.isBusy ? 'true' : undefined"
        :hover-class="snapshot.disabled || snapshot.isBusy ? '' : 'mk-pressed'"
        :hover-start-time="0"
        :hover-stay-time="90"
        @tap.stop="handleClear"
      >
        <text>{{ clearLabel }}</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import {
  createMpActionBarModel,
  type MpActionBarSnapshot,
} from '@monok-ui/mp/action-bar';

export interface MkActionBarAction {
  id: string;
  label: string;
  tone?: 'default' | 'danger';
  disabled?: boolean;
}

export interface MkActionBarProps {
  /** Zero-blur bulk-selection action bar SFC template for uni-app easycom. */
  designId?: string;
  selectedCount: number;
  countTemplate?: string;
  actions?: MkActionBarAction[];
  clearLabel?: string;
  ariaLabel?: string;
  disabled?: boolean;
}

const props = withDefaults(defineProps<MkActionBarProps>(), {
  designId: 'solid',
  countTemplate: '{count} selected',
  actions: () => [],
  clearLabel: 'Clear',
  ariaLabel: 'Selection actions',
  disabled: false,
});

const emit = defineEmits<{
  (e: 'action', actionId: string): void;
  (e: 'clear', previousCount: number): void;
}>();

const model = createMpActionBarModel({
  selectedCount: props.selectedCount,
  disabled: props.disabled,
  onAction: (actionId) => emit('action', actionId),
  onClear: (previousCount) => emit('clear', previousCount),
});

const snapshot = ref<MpActionBarSnapshot>(model.getSnapshot());
const unsubscribe = model.subscribe((next) => {
  snapshot.value = next;
});

watch(
  () => props.selectedCount,
  (nextCount) => {
    model.setSelectedCount(nextCount);
  }
);

watch(
  () => props.disabled,
  (nextDisabled) => {
    model.setDisabled(Boolean(nextDisabled));
  }
);

onBeforeUnmount(() => {
  unsubscribe();
});

const formattedCount = computed(() =>
  props.countTemplate.includes('{count}')
    ? props.countTemplate.replace('{count}', String(snapshot.value.selectedCount))
    : props.countTemplate
);

const rootClass = computed(() =>
  [
    `mk-${props.designId}-action-bar__root`,
    snapshot.value.isBusy ? 'mk-busy' : '',
    snapshot.value.disabled ? 'mk-disabled' : '',
  ]
    .filter(Boolean)
    .join(' ')
);

function isActionDisabled(act: MkActionBarAction): boolean {
  return snapshot.value.disabled || snapshot.value.isBusy || Boolean(act.disabled);
}

function handleAction(act: MkActionBarAction) {
  if (isActionDisabled(act)) return;
  model.triggerAction(act.id);
}

function handleClear() {
  model.clear();
}

defineExpose({
  startAction: (actionId: string) => model.startAction(actionId),
  finishAction: () => model.finishAction(),
  clear: () => model.clear(),
  reset: () => model.reset(),
});
</script>
