import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  computeBreadcrumbItems,
  createLongPressMachine,
  createTagInputMachine,
  createToastQueueMachine,
  enqueuePromiseToast,
} from '@monok-ui/core';
import { Breadcrumbs, Fieldset, TagInput } from '@monok-ui/react';
import { MkBreadcrumbs, MkFieldset, MkTagInput } from '@monok-ui/vue';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

afterEach(() => {
  vi.useRealTimers();
});

describe('Wave 25: Toast promise/dedupe, Breadcrumbs, LongPress, Fieldset & TagInput', () => {
  it('supports toast dedupe counts, in-place UPDATE, and enqueuePromiseToast settle paths', async () => {
    const queue = createToastQueueMachine({ dedupe: true, defaultDurationMs: 0 });
    queue.send({ type: 'ENQUEUE', toast: { title: 'Network offline', tone: 'error' } });
    queue.send({ type: 'ENQUEUE', toast: { title: 'Network offline', tone: 'error' } });
    expect(queue.getSnapshot().count).toBe(1);
    expect(queue.getSnapshot().items[0]?.count).toBe(2);

    const resolved = await enqueuePromiseToast(queue, Promise.resolve('Saved 3 files'), {
      id: 'save-job',
      loading: 'Saving…',
      success: (v) => v,
      error: 'Failed',
      durationMs: 0,
    });
    expect(resolved).toBe('Saved 3 files');
    expect(queue.getSnapshot().items.find((i) => i.id === 'save-job')).toMatchObject({
      title: 'Saved 3 files',
      tone: 'success',
    });

    await expect(
      enqueuePromiseToast(queue, Promise.reject(new Error('Boom')), {
        id: 'fail-job',
        loading: 'Deploying…',
        success: 'Done',
        error: (err) => `Err: ${(err as Error).message}`,
        durationMs: 0,
      })
    ).rejects.toThrow('Boom');
    expect(queue.getSnapshot().items.find((i) => i.id === 'fail-job')).toMatchObject({
      title: 'Err: Boom',
      tone: 'error',
    });

    // In-place UPDATE preserves array position
    const idsBefore = queue.getSnapshot().items.map((i) => i.id);
    queue.send({ type: 'UPDATE', toast: { id: 'save-job', description: 'Updated inline' } });
    expect(queue.getSnapshot().items.map((i) => i.id)).toEqual(idsBefore);
    expect(queue.getSnapshot().items.find((i) => i.id === 'save-job')?.description).toBe('Updated inline');
    queue.destroy();
  });

  it('collapses overflow Breadcrumbs deterministically and marks last entry current', () => {
    const collapsed = computeBreadcrumbItems(
      [
        { id: '1', label: 'Home', href: '/' },
        { id: '2', label: 'Docs', href: '/docs' },
        { id: '3', label: 'Core', href: '/docs/core' },
        { id: '4', label: 'Machines', href: '/docs/core/machines' },
        { id: '5', label: 'Toast', href: '/docs/core/machines/toast' },
      ],
      { maxItems: 3 }
    );
    expect(collapsed.map((c) => c.kind)).toEqual(['item', 'ellipsis', 'item']);
    expect(collapsed[1]?.collapsedItems?.map((i) => i.id)).toEqual(['2', '3', '4']);
    expect(collapsed[2]?.isCurrent).toBe(true);
    expect(collapsed[2]?.href).toBeUndefined();
  });

  it('fires LongPress after thresholdMs and cancels on pointer drift beyond maxMovePx', () => {
    vi.useFakeTimers();
    const onLongPress = vi.fn();
    const onCancel = vi.fn();
    const lp = createLongPressMachine({ thresholdMs: 400, maxMovePx: 10, onLongPress, onCancel });

    // Drift beyond 10px cancels cleanly
    lp.send({ type: 'START', x: 0, y: 0 });
    lp.send({ type: 'MOVE', x: 15, y: 0 });
    vi.advanceTimersByTime(500);
    expect(onLongPress).not.toHaveBeenCalled();
    expect(onCancel).toHaveBeenCalledTimes(1);

    // Steady hold triggers once
    lp.send({ type: 'START', x: 10, y: 10 });
    lp.send({ type: 'MOVE', x: 14, y: 12 });
    vi.advanceTimersByTime(400);
    expect(onLongPress).toHaveBeenCalledTimes(1);
    expect(lp.getSnapshot().triggered).toBe(true);
    lp.destroy();
  });

  it('tokenizes TagInput with paste splitting, case-insensitive dedupe, maxTags, and Backspace', () => {
    const onTagsChange = vi.fn();
    const tags = createTagInputMachine({ defaultTags: ['React'], maxTags: 3, onTagsChange });
    tags.send({ type: 'PASTE', text: 'react, Vue; Angular\nSvelte' });
    expect(tags.getSnapshot().tags).toEqual(['React', 'Vue', 'Angular']);
    expect(tags.getSnapshot().atLimit).toBe(true);

    tags.send({ type: 'REMOVE_LAST' });
    expect(tags.getSnapshot().tags).toEqual(['React', 'Vue']);
    tags.send({ type: 'REMOVE_TAG', tag: 'React' });
    expect(tags.getSnapshot().tags).toEqual(['Vue']);
    expect(onTagsChange).toHaveBeenCalledTimes(3);
    tags.destroy();
  });

  it('renders React DOM (IME-safe TagInput, Breadcrumbs, Fieldset) and Vue SSR cleanly', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    act(() => {
      root.render(
        React.createElement(
          React.Fragment,
          null,
          React.createElement(Breadcrumbs, {
            items: [
              { id: 'home', label: 'Home', href: '/' },
              { id: 'cur', label: 'Settings' },
            ],
          }),
          React.createElement(Fieldset, {
            legend: 'Notifications',
            description: 'Choose delivery channels',
            children: React.createElement(TagInput, { defaultTags: ['email'] }),
          })
        )
      );
    });

    expect(container.querySelector('[aria-current="page"]')?.textContent).toBe('Settings');
    expect(container.querySelector('legend')?.textContent).toBe('Notifications');
    expect(container.querySelector('button[aria-label="Remove email"]')).toBeTruthy();

    const vueHtml = await renderToString(
      createSSRApp({
        render() {
          return h('div', [
            h(MkBreadcrumbs, { items: [{ id: 'a', label: 'A', href: '/' }, { id: 'b', label: 'B' }] }),
            h(MkFieldset, { legend: 'Group' }, { default: () => h(MkTagInput, { defaultTags: ['ui'] }) }),
          ]);
        },
      })
    );
    expect(vueHtml).toContain('aria-current="page"');
    expect(vueHtml).toContain('Remove ui');

    act(() => root.unmount());
    container.remove();
  });
});
