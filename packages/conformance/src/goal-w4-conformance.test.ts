import '@angular/compiler';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  createContextMenuMachine,
  createCountdownMachine,
  createFileUploadMachine,
  createHoverCardMachine,
  formatCountdownMs,
} from '@monok-ui/core';
import {
  AvatarGroup,
  ContextMenu,
  CopyButton,
  CountDown,
  Fab,
  FileUpload,
  FormField,
  HoverCard,
  MonokProvider,
  Price,
  Result,
  Timeline,
  Watermark,
} from '@monok-ui/react';
import {
  MkAvatarGroup,
  MkCopyButton,
  MkCountDown,
  MkFormField,
  MkPrice,
  MkResult,
  MkTimeline,
  MkWatermark,
} from '@monok-ui/vue';

import {
  MkAccordionComponent,
  MkAlertDialogComponent,
  MkNumberInputComponent,
  MkProgressComponent,
  MkRatingComponent,
  MkSegmentedControlComponent,
  MkSelectComponent,
  MkSliderComponent,
} from '@monok-ui/angular';
import * as RnWave4 from '@monok-ui/react-native';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

afterEach(() => {
  document.body.innerHTML = '';
  vi.useRealTimers();
});

describe('MUI-P-015: Wave 4 core machines', () => {
  it('CountDown formats ms accurately, pauses, ticks to zero, and fires onFinish', () => {
    const onFinish = vi.fn();
    expect(formatCountdownMs(90_061_250, { showDays: true, showMilliseconds: true }).formatted).toBe(
      '1d 01:01:01.25'
    );

    const m = createCountdownMachine({ durationMs: 3000, onFinish });
    m.send({ type: 'TICK', elapsedMs: 1000 });
    expect(m.getSnapshot().remainingMs).toBe(2000);
    m.send({ type: 'PAUSE' });
    m.send({ type: 'TICK', elapsedMs: 1000 });
    expect(m.getSnapshot().remainingMs).toBe(2000);
    m.send({ type: 'START' });
    m.send({ type: 'TICK', elapsedMs: 2500 });
    expect(m.getSnapshot().completed).toBe(true);
    expect(onFinish).toHaveBeenCalledTimes(1);
    m.destroy();
  });

  it('HoverCard respects open/close delays and cancels stale timers on rapid leave', () => {
    vi.useFakeTimers();
    const m = createHoverCardMachine({ openDelayMs: 200, closeDelayMs: 100 });
    m.send({ type: 'POINTER_ENTER' });
    vi.advanceTimersByTime(100);
    m.send({ type: 'POINTER_LEAVE' });
    vi.advanceTimersByTime(200);
    expect(m.getSnapshot().open).toBe(false);

    m.send({ type: 'POINTER_ENTER' });
    vi.advanceTimersByTime(200);
    expect(m.getSnapshot().open).toBe(true);
    m.send({ type: 'ESCAPE' });
    expect(m.getSnapshot().open).toBe(false);
    m.destroy();
  });

  it('ContextMenu opens at pointer coordinates, skips disabled items, and selects via Enter', () => {
    const onSelect = vi.fn();
    const m = createContextMenuMachine({
      items: [
        { id: 'copy', label: 'Copy' },
        { id: 'skip', label: 'Skip', disabled: true },
        { id: 'del', label: 'Delete', destructive: true },
      ],
      onSelect,
    });
    m.send({ type: 'OPEN_AT', x: 120, y: 240 });
    expect(m.getSnapshot()).toMatchObject({ open: true, anchorX: 120, anchorY: 240, highlightedId: 'copy' });
    m.send({ type: 'NAVIGATE', direction: 'next' });
    expect(m.getSnapshot().highlightedId).toBe('del');
    m.send({ type: 'SELECT' });
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ id: 'del' }));
    expect(m.getSnapshot().open).toBe(false);
    m.destroy();
  });

  it('FileUpload validates accept, maxSizeBytes, and maxFiles with rejection reasons', () => {
    const onReject = vi.fn();
    const m = createFileUploadMachine({
      accept: ['image/*', '.svg'],
      maxSizeBytes: 1000,
      maxFiles: 1,
      onReject,
    });
    m.send({
      type: 'ADD_FILES',
      files: [
        { id: '1', name: 'bad.exe', size: 100, type: 'application/octet-stream' },
        { id: '2', name: 'huge.png', size: 2000, type: 'image/png' },
        { id: '3', name: 'ok.svg', size: 500, type: 'image/svg+xml' },
        { id: '4', name: 'extra.png', size: 200, type: 'image/png' },
      ],
    });
    expect(m.getSnapshot().files.map((f) => f.id)).toEqual(['3']);
    expect(onReject).toHaveBeenCalledWith([
      { name: 'bad.exe', reason: 'type' },
      { name: 'huge.png', reason: 'size' },
      { name: 'extra.png', reason: 'count' },
    ]);
    m.destroy();
  });
});

describe('MUI-P-016: React & Vue Wave 4 components', () => {
  it('renders React Wave 4 suite cleanly and exports Vue parity components', async () => {
    expect(MkCountDown).toBeDefined();
    expect(MkResult).toBeDefined();
    expect(MkPrice).toBeDefined();
    expect(MkAvatarGroup).toBeDefined();
    expect(MkCopyButton).toBeDefined();
    expect(MkFormField).toBeDefined();
    expect(MkTimeline).toBeDefined();
    expect(MkWatermark).toBeDefined();

    const onCopy = vi.fn();
    const onError = vi.fn();
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    await act(async () => {
      root.render(
        React.createElement(
          MonokProvider,
          null,
          React.createElement(CountDown, { durationMs: 65_000, autoStart: false }),
          React.createElement(Result, { status: 'success', title: 'Published' }),
          React.createElement(Price, { value: 1299.5, currency: '¥', decimals: 2 }),
          React.createElement(AvatarGroup, {
            max: 2,
            items: [
              { id: '1', label: 'Alice' },
              { id: '2', label: 'Bob' },
              { id: '3', label: 'Chen' },
            ],
          }),
          React.createElement(HoverCard, {
            openDelayMs: 0,
            trigger: React.createElement('span', null, 'Hover me'),
          }, 'Preview content'),
          React.createElement(ContextMenu, {
            items: [{ id: 'open', label: 'Open' }],
          }, React.createElement('div', { id: 'ctx-area' }, 'Right click')),
          React.createElement(FileUpload, { accept: ['.json'] }),
          React.createElement(CopyButton, { value: 'monok add @monok/solid-button', onCopy, onError }),
          React.createElement(Watermark, { text: 'Monok UI' }, React.createElement('div', null, 'Body')),
          React.createElement(Fab, {
            label: 'Quick actions',
            items: [{ id: 'new', label: 'New', icon: '+', onSelect: () => {} }],
          }),
          React.createElement(Timeline, { items: [{ id: 't1', title: 'Wave 4', timestamp: '06:00' }] }),
          React.createElement(FormField, {
            label: 'Package ID',
            error: 'Required',
            required: true,
            children: (props) => React.createElement('input', props),
          })
        )
      );
    });

    expect(container.querySelector('[data-scope="countdown"]')?.textContent).toBe('00:01:05');
    expect(container.querySelector('[data-scope="price"]')?.textContent).toBe('¥1,299.50');
    expect(container.querySelector('[data-scope="avatar-group"]')?.textContent).toContain('+1');
    expect(container.querySelector('[role="alert"][data-part="error"]')?.textContent).toBe('Required');
    expect(
      container.querySelector('[data-scope="form-field"] input')?.getAttribute('aria-invalid')
    ).toBe('true');

    // Angular & RN Wave 4 exports sanity
    expect(MkAccordionComponent).toBeDefined();
    expect(MkSliderComponent).toBeDefined();
    expect(MkSelectComponent).toBeDefined();
    expect(MkNumberInputComponent).toBeDefined();
    expect(MkSegmentedControlComponent).toBeDefined();
    expect(MkAlertDialogComponent).toBeDefined();
    expect(MkProgressComponent).toBeDefined();
    expect(MkRatingComponent).toBeDefined();
    expect(RnWave4.ActionSheet).toBeDefined();
    expect(RnWave4.NoticeBar).toBeDefined();
    expect(RnWave4.Price).toBeDefined();
    expect(RnWave4.CountDown).toBeDefined();

    // Right-click opens ContextMenu
    const ctxArea = container.querySelector('#ctx-area') as HTMLElement;
    await act(async () => {
      ctxArea.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 40, clientY: 80 }));
    });
    expect(document.querySelector('[role="menu"][aria-label="Actions"]')).not.toBeNull();

    // CopyButton says whether copying worked
    const copyBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('复制')
    ) as HTMLButtonElement;
    const writeText = vi.fn().mockRejectedValueOnce(new Error('denied')).mockResolvedValue(undefined);
    vi.stubGlobal('navigator', { clipboard: { writeText } });
    await act(async () => {
      copyBtn.click();
    });
    expect(copyBtn.getAttribute('data-state')).toBe('error');
    expect(copyBtn.textContent).toBe('复制失败');
    expect(onError).toHaveBeenCalledTimes(1);
    expect(onCopy).not.toHaveBeenCalled();
    await act(async () => {
      copyBtn.click();
    });
    expect(copyBtn.getAttribute('data-state')).toBe('completed');
    expect(onCopy).toHaveBeenCalledWith('monok add @monok/solid-button');
    vi.unstubAllGlobals();

    await act(async () => {
      root.unmount();
    });
  });
});
