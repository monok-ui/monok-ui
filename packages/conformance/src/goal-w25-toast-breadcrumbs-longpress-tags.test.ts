import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  computeBreadcrumbItems,
  createToastQueueMachine,
  enqueuePromiseToast,
} from '@monok-ui/core';

afterEach(() => {
  vi.useRealTimers();
});

describe('Wave 25: Toast promise/dedupe & Breadcrumbs', () => {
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
});
