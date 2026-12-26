import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createCommandPaletteMachine, createRadioGroupMachine } from '@monok-ui/core';
import {
  CommandPalette,
  EmptyState,
  Kbd,
  LivePill,
  MonokProvider,
  SegmentedControl,
  Skeleton,
} from '@monok-ui/react';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

afterEach(() => {
  document.body.innerHTML = '';
  document.body.style.overflow = '';
});

describe('Batch 3A core machines: CommandPalette & RadioGroup/Segmented', () => {
  it('filters commands, skips disabled items, and executes active command', () => {
    const onSelect = vi.fn();
    const cmd = createCommandPaletteMachine({
      defaultOpen: true,
      items: [
        { id: 'new-file', label: 'New Component', keywords: ['scaffold'] },
        { id: 'disabled-cmd', label: 'Legacy Action', disabled: true },
        { id: 'theme-dark', label: 'Switch to Dark Mode', group: 'Theme' },
      ],
      onSelect,
    });

    expect(cmd.getSnapshot().activeId).toBe('new-file');
    cmd.send({ type: 'NAVIGATE', direction: 'next' });
    expect(cmd.getSnapshot().activeId).toBe('theme-dark');

    cmd.send({ type: 'SET_QUERY', query: 'scaffold' });
    expect(cmd.getSnapshot().filteredItems.map((i) => i.id)).toEqual(['new-file']);
    cmd.send({ type: 'EXECUTE' });
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ id: 'new-file' }));
    expect(cmd.getSnapshot().open).toBe(false);
    cmd.destroy();
  });

  it('RadioGroup navigates enabled options and loops', () => {
    const onChange = vi.fn();
    const rg = createRadioGroupMachine({
      items: [{ value: 'day' }, { value: 'week', disabled: true }, { value: 'month' }],
      defaultValue: 'day',
      onValueChange: onChange,
    });
    rg.send({ type: 'NAVIGATE', direction: 'next' });
    expect(rg.getSnapshot().value).toBe('month');
    rg.send({ type: 'NAVIGATE', direction: 'next' });
    expect(rg.getSnapshot().value).toBe('day');
    rg.destroy();
  });
});

describe('Batch 3A React SaaS & Consumer Mobile widgets', () => {
  it('renders SegmentedControl, Kbd, LivePill, EmptyState, Skeleton & CommandPalette (Cmd+K)', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);
    const onExec = vi.fn();

    await act(async () => {
      root.render(
        React.createElement(
          MonokProvider,
          { design: 'solid', preset: 'crisp', mode: 'light' },
          React.createElement(SegmentedControl, {
            defaultValue: 'solid',
            items: [
              { value: 'solid', label: 'Solid' },
              { value: 'editorial', label: 'Editorial' },
            ],
          }),
          React.createElement(LivePill, { label: 'Flight BA178 · On Time' }),
          React.createElement(Kbd, null, '⌘K'),
          React.createElement(Skeleton, { width: 120, height: 14 }),
          React.createElement(EmptyState, { title: 'No drafts', description: 'Run monok add' }),
          React.createElement(CommandPalette, {
            hotkey: 'Mod+K',
            items: [{ id: 'open-flight', label: 'Open FlightCard', group: 'Registry' }],
            onSelect: onExec,
          })
        )
      );
    });

    // Cmd+K opens CommandPalette
    expect(document.querySelector('[role="dialog"]')).toBeNull();
    await act(async () => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true }));
    });
    expect(document.querySelector('[role="dialog"]')).not.toBeNull();

    const opt = document.querySelector('[role="option"]') as HTMLButtonElement;
    await act(async () => {
      opt.click();
    });
    expect(onExec).toHaveBeenCalledWith(expect.objectContaining({ id: 'open-flight' }));
    expect(document.querySelector('[role="dialog"]')).toBeNull();

    // SegmentedControl click updates state
    const edBtn = container.querySelectorAll('[role="radio"]')[1] as HTMLButtonElement;
    await act(async () => {
      edBtn.click();
    });
    expect(edBtn.getAttribute('aria-checked')).toBe('true');

    await act(async () => {
      root.unmount();
    });
  });
});
