import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import {
  createInlineNoticeMachine,
  createUnifiedTimerMachine,
} from '@monok-ui/core';
import { InlineNotice, UnifiedTimer } from '@monok-ui/react';

describe('Wave 49: UnifiedTimer, InlineNotice & Wave 49 Adapters (MUI-P-252 / MUI-P-253)', () => {
  it('supports countdown completion and pause/resume in UnifiedTimer', () => {
    let now = 0;
    const onComplete = vi.fn();
    const timer = createUnifiedTimerMachine({
      countdown: true,
      startMs: 5_000,
      targetMs: 0,
      now: () => now,
      onComplete,
    });

    expect(timer.getSnapshot().parts.formatted).toBe('00:00:05');
    timer.send({ type: 'START' });
    now = 2_000;
    timer.send({ type: 'PAUSE' });
    expect(timer.getSnapshot().parts.formatted).toBe('00:00:03');

    now = 10_000; // Ignored while paused
    timer.send({ type: 'RESUME' });
    now = 13_500;
    timer.send({ type: 'TICK' });
    expect(timer.getSnapshot().status).toBe('completed');
    expect(onComplete).toHaveBeenCalledTimes(1);
    timer.destroy();
  });

  it('pauses InlineNotice auto-dismiss on hover, supports acknowledge, and renders SSR', () => {
    let now = 1000;
    const onDismiss = vi.fn();
    const onAcknowledge = vi.fn();
    const notice = createInlineNoticeMachine({
      autoDismissMs: 5000,
      now: () => now,
      onDismiss,
      onAcknowledge,
    });

    notice.send({ type: 'HOVER_ENTER' });
    now += 8000;
    notice.send({ type: 'TICK' });
    expect(notice.getSnapshot().open).toBe(true); // Paused while hovered

    notice.send({ type: 'HOVER_LEAVE' });
    now += 5100;
    notice.send({ type: 'TICK' });
    expect(notice.getSnapshot().open).toBe(false);
    expect(onDismiss).toHaveBeenCalledTimes(1);

    notice.send({ type: 'REOPEN' });
    notice.send({ type: 'ACKNOWLEDGE' });
    expect(notice.getSnapshot().acknowledged).toBe(true);
    expect(onAcknowledge).toHaveBeenCalledTimes(1);
    notice.destroy();

    expect(
      renderToStaticMarkup(React.createElement(UnifiedTimer, { countdown: true, startMs: 65_000 }))
    ).toContain('00:01:05');
    expect(
      renderToStaticMarkup(React.createElement(InlineNotice, { title: 'Synced 22 modules' }))
    ).toContain('Synced 22 modules');
  });
});
