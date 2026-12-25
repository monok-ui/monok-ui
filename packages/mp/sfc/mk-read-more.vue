<template>
  <view :class="rootClass" :data-expanded="String(isExpanded)">
    <view
      :class="`mk-${designId}-read-more__content`"
      :style="contentStyle"
    >
      <slot>
        <text>{{ text }}</text>
      </slot>
    </view>
    <view
      :class="`mk-${designId}-read-more__trigger`"
      role="button"
      :aria-expanded="String(isExpanded)"
      :aria-disabled="String(disabled)"
      :hover-class="!disabled ? 'mk-pressed' : 'none'"
      :hover-start-time="0"
      :hover-stay-time="90"
      @tap="handleToggle"
    >
      <text>{{ isExpanded ? collapseLabel : expandLabel }}</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';

export interface MkReadMoreProps {
  /** Expandable clamped-text SFC template for uni-app easycom. */
  designId?: string;
  text?: string;
  lines?: number;
  expanded?: boolean;
  defaultExpanded?: boolean;
  expandLabel?: string;
  collapseLabel?: string;
  disabled?: boolean;
}

const props = withDefaults(defineProps<MkReadMoreProps>(), {
  designId: 'solid',
  text: '',
  lines: 3,
  expanded: undefined,
  defaultExpanded: false,
  expandLabel: 'Read more',
  collapseLabel: 'Show less',
  disabled: false,
});

const emit = defineEmits<{
  (e: 'update:expanded', expanded: boolean): void;
  (e: 'toggle', expanded: boolean): void;
}>();

const internalExpanded = ref(props.defaultExpanded);
const isExpanded = computed(() =>
  props.expanded !== undefined ? props.expanded : internalExpanded.value
);

const safeLines = computed(() =>
  Number.isFinite(props.lines) ? Math.max(1, Math.floor(props.lines)) : 3
);

const rootClass = computed(() =>
  [
    `mk-${props.designId}-read-more__root`,
    isExpanded.value ? 'mk-state-expanded' : 'mk-state-collapsed',
    props.disabled ? 'mk-state-disabled' : '',
  ]
    .filter(Boolean)
    .join(' ')
);

const contentStyle = computed<Record<string, string>>(() => {
  if (isExpanded.value) return {};
  return {
    display: '-webkit-box',
    overflow: 'hidden',
    WebkitBoxOrient: 'vertical',
    WebkitLineClamp: String(safeLines.value),
  };
});

function handleToggle() {
  if (props.disabled) return;
  const next = !isExpanded.value;
  if (props.expanded === undefined) {
    internalExpanded.value = next;
  }
  emit('update:expanded', next);
  emit('toggle', next);
}
</script>
