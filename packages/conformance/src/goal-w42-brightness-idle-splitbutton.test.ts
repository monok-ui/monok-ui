import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import {
  createIdleTimerMachine,
  createSplitButtonMachine,
} from '@monok-ui/core';
import { IdleBanner, SplitButton } from '@monok-ui/react';

describe('Wave 42: IdleTimer, SplitButton & Wave 41 Adapters (MUI-P-215 / MUI-P-218)', () => {
  it('transitions IdleTimer active -> warning -> idle and resets on ACTIVITY', () => {
    let now = 0;
    const onWarning = vi.fn();
    const onIdle = vi.fn();
    const timer = createIdleTimerMachine({
      timeoutMs: 60_000,
      warningBeforeMs: 15_000,
      now: () => now,
      onWarning,
      onIdle,
    });

    expect(timer.getSnapshot().phase).toBe('active');
    now = 50_000;
    timer.send({ type: 'TICK' });
    expect(timer.getSnapshot().phase).toBe('warning');
    expect(onWarning).toHaveBeenCalledTimes(1);

    now = 65_000;
    timer.send({ type: 'TICK' });
    expect(timer.getSnapshot().phase).toBe('idle');
    expect(onIdle).toHaveBeenCalledTimes(1);

    timer.send({ type: 'ACTIVITY' });
    expect(timer.getSnapshot().phase).toBe('active');
    timer.destroy();
  });

  it('handles SplitButton primary press and keyboard menu toggle', () => {
    const onPrimary = vi.fn();
    const sb = createSplitButtonMachine({ onPrimaryAction: onPrimary });

    sb.send({ type: 'KEY_DOWN', key: 'ArrowDown' });
    expect(sb.getSnapshot().open).toBe(true);
    sb.send({ type: 'PRIMARY_PRESS' });
    expect(onPrimary).toHaveBeenCalledTimes(1);
    expect(sb.getSnapshot().open).toBe(false);

    sb.send({ type: 'TOGGLE_MENU' });
    expect(sb.getSnapshot().open).toBe(true);
    sb.send({ type: 'KEY_DOWN', key: 'Escape' });
    expect(sb.getSnapshot().open).toBe(false);
    sb.destroy();

    expect(
      renderToStaticMarkup(React.createElement(IdleBanner, { timeoutMs: 60_000 }))
    ).toBe('');
    const html = renderToStaticMarkup(
      React.createElement(SplitButton, {
        label: 'Publish',
        defaultOpen: true,
        options: [{ id: 'draft', label: 'Save draft', onSelect: () => {} }],
      })
    );
    expect(html).toContain('Publish');
    expect(html).toContain('Save draft');
    expect(html).toContain('aria-haspopup="menu"');
  });
});
