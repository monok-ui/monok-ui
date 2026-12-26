import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  createPopoverMachine,
  createProgressMachine,
  createSwipeRowMachine,
  createTooltipMachine,
} from '@monok-ui/core';
import {
  AlertBanner,
  Avatar,
  MonokProvider,
  Popover,
  Progress,
  Steps,
  Tooltip,
} from '@monok-ui/react';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

afterEach(() => {
  document.body.innerHTML = '';
});

describe('Batch 5A core machines: Tooltip, Progress, Popover, SwipeRow', () => {
  it('Tooltip handles delayed open/close and immediate Escape dismissal', () => {
    vi.useFakeTimers();
    const tip = createTooltipMachine({ openDelayMs: 200, closeDelayMs: 100 });
    tip.send({ type: 'POINTER_ENTER' });
    vi.advanceTimersByTime(100);
    expect(tip.getSnapshot().open).toBe(false);
    vi.advanceTimersByTime(100);
    expect(tip.getSnapshot().open).toBe(true);
    tip.send({ type: 'ESCAPE' });
    expect(tip.getSnapshot().open).toBe(false);
    tip.destroy();
    vi.useRealTimers();
  });

  it('Progress handles determinate clamping and indeterminate states', () => {
    const p = createProgressMachine({ defaultValue: 150, min: 0, max: 100 });
    expect(p.getSnapshot().percent).toBe(100);
    expect(p.getSnapshot().indeterminate).toBe(false);
    p.send({ type: 'SET', value: null });
    expect(p.getSnapshot().indeterminate).toBe(true);
    p.destroy();
  });

  it('Popover & SwipeRow enforce discrete state contracts cleanly', () => {
    const pop = createPopoverMachine({ defaultOpen: false });
    pop.send({ type: 'TOGGLE' });
    expect(pop.getSnapshot().open).toBe(true);
    pop.send({ type: 'CLOSE' });
    expect(pop.getSnapshot().present).toBe(false);
    pop.destroy();

    const row = createSwipeRowMachine({ leftThresholdPx: 50, rightThresholdPx: 50 });
    row.send({ type: 'SETTLE_DRAG', deltaX: 25 });
    expect(row.getSnapshot().revealState).toBe('closed');
    row.send({ type: 'SETTLE_DRAG', deltaX: -65 });
    expect(row.getSnapshot().revealState).toBe('revealed-right');
    row.send({ type: 'CLOSE' });
    expect(row.getSnapshot().isOpen).toBe(false);
    row.destroy();
  });
});

describe('Batch 5A React feedback & overlay primitives', () => {
  it('renders Progress, Avatar, AlertBanner, Tooltip, Popover & Steps', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    await act(async () => {
      root.render(
        React.createElement(
          MonokProvider,
          null,
          React.createElement(Progress, { value: 64, label: 'Sync' }),
          React.createElement(Avatar, { name: 'Monok Kit' }),
          React.createElement(AlertBanner, { tone: 'success', title: 'Synced', description: '21 manifests ready' }),
          React.createElement(Tooltip, {
            content: 'Copy SHA-256',
            children: React.createElement('button', { id: 'tip-trigger' }, 'Copy'),
          }),
          React.createElement(
            Popover,
            { trigger: React.createElement('span', { id: 'pop-trigger' }, 'Menu') },
            React.createElement('div', null, 'Popover Body')
          ),
          React.createElement(Steps, {
            currentIndex: 1,
            items: [
              { id: '1', label: 'Core' },
              { id: '2', label: 'Design Packs' },
              { id: '3', label: 'Verify' },
            ],
          })
        )
      );
    });

    expect(container.querySelector('[role="progressbar"]')?.getAttribute('aria-valuenow')).toBe('64');
    expect(container.querySelector('[data-scope="steps"] [aria-current="step"]')?.textContent).toContain('Design Packs');

    const popTrigger = container.querySelector('#pop-trigger') as HTMLElement;
    await act(async () => {
      popTrigger.click();
    });
    expect(document.querySelector('[data-scope="popover"][data-part="content"]')).not.toBeNull();

    const tipTrigger = container.querySelector('#tip-trigger') as HTMLElement;
    await act(async () => {
      tipTrigger.focus();
    });
    expect(document.querySelector('[role="tooltip"]')?.textContent).toBe('Copy SHA-256');
    await act(async () => {
      root.unmount();
    });
  });
});
