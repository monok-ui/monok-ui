import { describe, expect, it, vi } from 'vitest';
import { getAvatarInitials } from '@monok-ui/core/avatar';
import { createPullRefreshMachine } from '@monok-ui/core/pull-refresh';
import { createHoverCardMachine } from '@monok-ui/core/hover-card';
import { computeBreadcrumbItems } from '@monok-ui/core/breadcrumbs';

describe('Wave 33 core edge-case bug regressions (MUI-P-157)', () => {
  it('avatar falls back to maxChars=2 when maxChars is NaN or Infinity', () => {
    expect(getAvatarInitials('Alice Smith', { maxChars: Number.NaN })).toBe('AS');
    expect(getAvatarInitials('Monok', { maxChars: Number.POSITIVE_INFINITY })).toBe('MO');
  });

  it('pull-refresh guards NaN/Infinity threshold, maxPull, and damping', () => {
    const onRefresh = vi.fn();
    const m = createPullRefreshMachine({
      thresholdPx: Number.NaN,
      maxPullPx: Number.POSITIVE_INFINITY,
      damping: Number.NaN,
      onRefresh,
    });
    m.send({ type: 'PULL', rawDistancePx: 140 });
    const snap = m.getSnapshot();
    expect(Number.isFinite(snap.distancePx)).toBe(true);
    expect(Number.isFinite(snap.progress)).toBe(true);
    expect(snap.armed).toBe(true);
    m.send({ type: 'RELEASE' });
    expect(onRefresh).toHaveBeenCalledTimes(1);
    expect(m.getSnapshot().refreshing).toBe(true);
  });

  it('hover-card falls back to default delays when openDelayMs/closeDelayMs are NaN', () => {
    vi.useFakeTimers();
    try {
      const m = createHoverCardMachine({
        openDelayMs: Number.NaN,
        closeDelayMs: Number.NaN,
      });
      m.send({ type: 'POINTER_ENTER' });
      expect(m.getSnapshot().open).toBe(false);
      expect(m.getSnapshot().pending).toBe('opening');
      vi.advanceTimersByTime(299);
      expect(m.getSnapshot().open).toBe(false);
      vi.advanceTimersByTime(1);
      expect(m.getSnapshot().open).toBe(true);

      m.send({ type: 'POINTER_LEAVE' });
      vi.advanceTimersByTime(149);
      expect(m.getSnapshot().open).toBe(true);
      vi.advanceTimersByTime(1);
      expect(m.getSnapshot().open).toBe(false);
    } finally {
      vi.useRealTimers();
    }
  });

  it('breadcrumbs guards NaN itemsBeforeCollapse and itemsAfterCollapse', () => {
    const items = ['a', 'b', 'c', 'd', 'e'].map((id) => ({ id, label: id.toUpperCase(), href: `/${id}` }));
    const res = computeBreadcrumbItems(items, {
      maxItems: 3,
      itemsBeforeCollapse: Number.NaN,
      itemsAfterCollapse: Number.NaN,
    });
    expect(res.map((e) => e.id)).toEqual(['a', '__mk-breadcrumb-ellipsis__', 'e']);
    expect(res[1]?.collapsedItems?.map((i) => i.id)).toEqual(['b', 'c', 'd']);
  });
});
