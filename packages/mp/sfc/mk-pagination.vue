<template>
  <view
    :class="part('pagination', 'root')"
    role="navigation"
    :aria-label="label || theme.messages.paginationLabel"
  >
    <view
      :class="part('pagination', 'prev', { disabled: !snapshot.canPrev })"
      role="button"
      :aria-label="theme.messages.previousPage"
      :aria-disabled="!snapshot.canPrev"
      @tap="send({ type: 'PREV' })"
    >
      <view :class="part('pagination', 'chevron-left')" aria-hidden="true" />
    </view>
    <view :class="part('pagination', 'pages')">
      <block v-for="(token, idx) in snapshot.tokens" :key="idx">
        <text v-if="token === 'ellipsis'" :class="part('pagination', 'ellipsis')">…</text>
        <view
          v-else
          :class="part('pagination', 'item', { current: token === snapshot.page })"
          role="button"
          :aria-current="token === snapshot.page ? 'page' : undefined"
          @tap="send({ type: 'SET_PAGE', page: token })"
        >
          {{ token }}
        </view>
      </block>
    </view>
    <view
      :class="part('pagination', 'next', { disabled: !snapshot.canNext })"
      role="button"
      :aria-label="theme.messages.nextPage"
      :aria-disabled="!snapshot.canNext"
      @tap="send({ type: 'NEXT' })"
    >
      <view :class="part('pagination', 'chevron-right')" aria-hidden="true" />
    </view>
  </view>
</template>

<script setup lang="ts">
import { createPaginationMachine } from '@monok-ui/core/pagination';
import { useMachine, usePart, useTheme } from './internal/shared';

const part = usePart();
const theme = useTheme();

export interface MkPaginationProps {
  /** Controlled active page (1-based). Use with `v-model:page`. */
  page?: number;
  /** Initial active page without `v-model:page`. */
  defaultPage?: number;
  /** Total number of items across all pages. */
  totalItems: number;
  /** Number of items per page. */
  pageSize?: number;
  /** Number of page buttons shown beside the active page. */
  siblingCount?: number;
  /** Accessible name for the pagination navigation. */
  label?: string;
}

const props = withDefaults(defineProps<MkPaginationProps>(), {
  page: undefined,
  defaultPage: 1,
  pageSize: 10,
  siblingCount: 1,
  label: undefined,
});

const emit = defineEmits<{
  /** Another page was chosen. */
  (e: 'update:page', page: number): void;
  /** Fires together with `update:page`, for use without `v-model:page`. */
  (e: 'change', page: number): void;
}>();

const { snapshot, send } = useMachine(createPaginationMachine, () => ({
  page: props.page,
  defaultPage: props.defaultPage,
  totalItems: props.totalItems,
  pageSize: props.pageSize,
  siblingCount: props.siblingCount,
  onPageChange: (page: number) => {
    emit('update:page', page);
    emit('change', page);
  },
}));
</script>
