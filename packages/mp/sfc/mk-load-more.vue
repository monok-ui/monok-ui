<template>
  <view
    :class="rootClass"
    role="status"
    aria-live="polite"
    :data-status="status"
    :hover-class="interactive ? 'mk-pressed' : 'none'"
    :hover-start-time="0"
    :hover-stay-time="90"
    @tap="handleTap"
  >
    <slot :status="status">
      <text :class="`mk-${designId}-load-more__label`">{{ labelText }}</text>
    </slot>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';

export type MkLoadMoreStatus = 'idle' | 'loading' | 'no-more' | 'error';

export interface MkLoadMoreProps {
  /** Infinite-scroll list footer status SFC template for uni-app easycom. */
  designId?: string;
  status?: MkLoadMoreStatus;
  idleLabel?: string;
  loadingLabel?: string;
  noMoreLabel?: string;
  errorLabel?: string;
}

const props = withDefaults(defineProps<MkLoadMoreProps>(), {
  designId: 'solid',
  status: 'idle',
  idleLabel: 'Load more',
  loadingLabel: 'Loading...',
  noMoreLabel: 'No more items',
  errorLabel: 'Failed to load — tap to retry',
});

const emit = defineEmits<{
  (e: 'load'): void;
  (e: 'retry'): void;
}>();

const interactive = computed(() => props.status === 'idle' || props.status === 'error');

const rootClass = computed(() =>
  [
    `mk-${props.designId}-load-more__root`,
    `mk-status-${props.status}`,
    interactive.value ? 'mk-interactive' : '',
  ]
    .filter(Boolean)
    .join(' ')
);

const labelText = computed(() => {
  if (props.status === 'loading') return props.loadingLabel;
  if (props.status === 'no-more') return props.noMoreLabel;
  if (props.status === 'error') return props.errorLabel;
  return props.idleLabel;
});

function handleTap() {
  if (props.status === 'idle') {
    emit('load');
  } else if (props.status === 'error') {
    emit('retry');
  }
}
</script>
