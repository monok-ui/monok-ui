<script setup lang="ts">
import { h } from 'vue';
import {
  MkAlert, Avatar, Badge, Button, Card, EmptyState, Progress, Separator, Skeleton, Spinner } from '@monok-style/vue';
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
      <Badge tone="neutral">Neutral</Badge>
      <Badge tone="accent">Accent</Badge>
      <Badge tone="success">Success</Badge>
      <Badge tone="warning">Warning</Badge>
      <Badge tone="danger">Danger</Badge>
    </div>

    <Card title="Release notes" description="Version 0.2 highlights" :heading-level="2">
      <template #actions>
        <Button variant="surface" size="sm" @click="add('edit')">Edit</Button>
      </template>
      <p style="margin: 0">Display components share one DOM contract across React, Vue, and Angular.</p>
      <template #footer>
        <Button size="sm" @click="add('publish')">Publish</Button>
      </template>
    </Card>

    <div style="display: flex; align-items: center; gap: 12px">
      <Avatar name="Ada Lovelace" size="sm" />
      <Avatar name="Grace Hopper" :src="VALID_AVATAR" size="md" />
      <Avatar name="Alan Turing" :src="BROKEN_AVATAR" size="lg" />
      <Spinner />
    </div>

    <div style="display: flex; flex-direction: column; gap: 10px">
      <MkAlert tone="info" title="Heads up">Sync runs automatically every hour.</MkAlert>
      <MkAlert tone="success" title="Saved">All changes are published.</MkAlert>
      <MkAlert tone="warning" title="Check settings">Two webhooks need attention.</MkAlert>
      <MkAlert tone="danger" title="Payment failed" closable @close="add('closed')">
        Update your billing details to continue.
        <template #action>
          <Button variant="surface" size="sm" @click="add('retry')">Retry</Button>
        </template>
      </MkAlert>
    </div>

    <div style="display: flex; flex-direction: column; gap: 12px">
      <Progress label="Upload" :value="64" value-text="64%" />
      <Progress label="Syncing" />
    </div>

    <div style="display: flex; align-items: center; gap: 14px">
      <Skeleton shape="circle" />
      <div style="flex: 1; display: flex; flex-direction: column; gap: 8px">
        <Skeleton shape="text" :lines="3" />
      </div>
      <Skeleton shape="rect" :width="120" :height="44" />
    </div>

    <EmptyState title="No projects" description="Create one to get started." :heading-level="3">
      <template #icon><EmptyIcon /></template>
      <template #action>
        <Button size="sm" @click="add('create')">New project</Button>
      </template>
    </EmptyState>

    <div style="display: flex; flex-direction: column; gap: 12px">
      <Separator />
      <Separator label="Or" />
      <Separator :decorative="false" />
      <div style="display: flex; align-items: center; gap: 12px; block-size: 20px">
        <span>Start</span>
        <Separator orientation="vertical" :decorative="false" />
        <span>End</span>
      </div>
    </div>

    <output data-testid="log">{{ log }}</output>
  </div>
</template>
