<script setup lang="ts">
import { h } from 'vue';
import {
  MkAlert,
  MkAvatar,
  MkBadge,
  MkButton,
  MkCard,
  MkEmptyState,
  MkProgress,
  MkSeparator,
  MkSkeleton,
  MkSpinner,
} from '@monok-ui/vue';
import { useLog } from '../log';

const { log, add } = useLog();
const VALID_AVATAR =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" fill="%230062D6"/><text x="32" y="40" font-family="sans-serif" font-size="24" fill="white" text-anchor="middle">GH</text></svg>';
const BROKEN_AVATAR = 'data:image/png;base64,invalid';
const EmptyIcon = () =>
  h(
    'svg',
    { width: 20, height: 20, viewBox: '0 0 20 20', fill: 'none', stroke: 'currentColor', 'stroke-width': 1.6, 'aria-hidden': 'true' },
    [h('rect', { x: 3, y: 5, width: 14, height: 11, rx: 2 }), h('path', { d: 'M7 5V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v1M3 9h14' })]
  );
</script>

<template>
  <div style="display: flex; flex-direction: column; gap: 20px; max-width: 640px; padding: 24px">
    <div style="display: flex; flex-wrap: wrap; gap: 8px; align-items: center">
      <MkBadge tone="neutral">Neutral</MkBadge>
      <MkBadge tone="accent">Accent</MkBadge>
      <MkBadge tone="success">Success</MkBadge>
      <MkBadge tone="warning">Warning</MkBadge>
      <MkBadge tone="danger">Danger</MkBadge>
    </div>

    <MkCard title="Release notes" description="Version 0.2 highlights" :heading-level="2">
      <template #actions>
        <MkButton variant="surface" size="sm" @click="add('edit')">Edit</MkButton>
      </template>
      <p style="margin: 0">Display components share one DOM contract across React, Vue, and Angular.</p>
      <template #footer>
        <MkButton size="sm" @click="add('publish')">Publish</MkButton>
      </template>
    </MkCard>

    <div style="display: flex; align-items: center; gap: 12px">
      <MkAvatar name="Ada Lovelace" size="sm" />
      <MkAvatar name="Grace Hopper" :src="VALID_AVATAR" size="md" />
      <MkAvatar name="Alan Turing" :src="BROKEN_AVATAR" size="lg" />
      <MkSpinner />
    </div>

    <div style="display: flex; flex-direction: column; gap: 10px">
      <MkAlert tone="info" title="Heads up">Sync runs automatically every hour.</MkAlert>
      <MkAlert tone="success" title="Saved">All changes are published.</MkAlert>
      <MkAlert tone="warning" title="Check settings">Two webhooks need attention.</MkAlert>
      <MkAlert tone="danger" title="Payment failed" closable @close="add('closed')">
        Update your billing details to continue.
        <template #action>
          <MkButton variant="surface" size="sm" @click="add('retry')">Retry</MkButton>
        </template>
      </MkAlert>
    </div>

    <div style="display: flex; flex-direction: column; gap: 12px">
      <MkProgress label="Upload" :value="64" value-text="64%" />
      <MkProgress label="Syncing" />
    </div>

    <div style="display: flex; align-items: center; gap: 14px">
      <MkSkeleton shape="circle" />
      <div style="flex: 1; display: flex; flex-direction: column; gap: 8px">
        <MkSkeleton shape="text" :lines="3" />
      </div>
      <MkSkeleton shape="rect" :width="120" :height="44" />
    </div>

    <MkEmptyState title="No projects" description="Create one to get started." :heading-level="3">
      <template #icon><EmptyIcon /></template>
      <template #action>
        <MkButton size="sm" @click="add('create')">New project</MkButton>
      </template>
    </MkEmptyState>

    <div style="display: flex; flex-direction: column; gap: 12px">
      <MkSeparator />
      <MkSeparator label="Or" />
      <MkSeparator :decorative="false" />
      <div style="display: flex; align-items: center; gap: 12px; block-size: 20px">
        <span>Start</span>
        <MkSeparator orientation="vertical" :decorative="false" />
        <span>End</span>
      </div>
    </div>

    <output data-testid="log">{{ log }}</output>
  </div>
</template>
