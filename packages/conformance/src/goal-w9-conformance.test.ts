import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  DateRangePresets,
  MentionInput,
  MonokProvider,
  Transfer,
} from '@monok-ui/react';
import { MkDateRangePresets, MkTransfer } from '@monok-ui/vue';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

afterEach(() => {
  document.body.innerHTML = '';
});

describe('MUI-P-034: React & Vue Transfer, DateRangePresets & MentionInput', () => {
  it('moves items in Transfer, resolves DateRangePresets, and inserts @mention', async () => {
    expect(MkTransfer).toBeDefined();
    expect(MkDateRangePresets).toBeDefined();

    const onSelectRange = vi.fn();
    const onMentionChange = vi.fn();
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    await act(async () => {
      root.render(
        React.createElement(
          MonokProvider,
          null,
          React.createElement(Transfer, {
            items: [
              { id: '1', label: 'Button' },
              { id: '2', label: 'Sheet' },
            ],
          }),
          React.createElement(DateRangePresets, {
            anchorIso: '2026-12-26',
            onSelect: onSelectRange,
          }),
          React.createElement(MentionInput, {
            defaultValue: 'Hi @mo',
            options: [{ id: 'm1', label: 'monok-ui' }],
            onValueChange: onMentionChange,
          })
        )
      );
    });

    // Click first item in Source list -> moves to Target list
    const sourceBtn = container.querySelector('[aria-label="Source items"] button') as HTMLButtonElement;
    await act(async () => {
      sourceBtn.click();
    });
    expect(container.querySelectorAll('[aria-label="Target items"] button').length).toBe(1);

    // Click "近 7 天" preset
    const last7Btn = Array.from(container.querySelectorAll('[data-scope="date-range-presets"] button')).find(
      (b) => b.textContent?.includes('7')
    ) as HTMLButtonElement;
    await act(async () => {
      last7Btn.click();
    });
    expect(onSelectRange).toHaveBeenCalledWith(
      { start: '2026-12-20', end: '2026-12-26' },
      'last7d'
    );

    // Click @monok-ui mention option
    const mentionOpt = container.querySelector('[role="option"]') as HTMLButtonElement;
    await act(async () => {
      mentionOpt.click();
    });
    expect(onMentionChange).toHaveBeenCalledWith('Hi @monok-ui ');

    await act(async () => {
      root.unmount();
    });
  });
});
