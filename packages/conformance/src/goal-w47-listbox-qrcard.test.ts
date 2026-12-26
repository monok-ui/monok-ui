import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import {
  createListboxMachine,
  createQrCardMachine,
} from '@monok-ui/core';
import { Listbox, QrCard } from '@monok-ui/react';

describe('Wave 47: Listbox, QrCard & Wave 46 Adapters (MUI-P-240 / MUI-P-241)', () => {
  it('supports Listbox multi-selection, Shift range, Ctrl/Cmd+A, disabled skipping, and typeahead', () => {
    const onSelectionChange = vi.fn();
    const list = createListboxMachine({
      items: [
        { id: 'alpha', label: 'Alpha' },
        { id: 'beta', label: 'Beta', disabled: true },
        { id: 'gamma', label: 'Gamma' },
        { id: 'delta', label: 'Delta' },
      ],
      selectionMode: 'multiple',
      onSelectionChange,
    });

    list.send({ type: 'MOVE', direction: 'next' });
    expect(list.getSnapshot().activeId).toBe('gamma'); // Skips disabled 'beta'

    list.send({ type: 'MOVE', direction: 'next', shiftKey: true });
    expect(list.getSnapshot().selectedIds).toEqual(['gamma', 'delta']);

    list.send({ type: 'TYPEAHEAD', query: 'al' });
    expect(list.getSnapshot().activeId).toBe('alpha');

    list.send({ type: 'SELECT_ALL' });
    expect(list.getSnapshot().selectedIds).toEqual(['alpha', 'gamma', 'delta']);
    list.send({ type: 'CLEAR_SELECTION' });
    expect(list.getSnapshot().selectedIds).toEqual([]);
    expect(onSelectionChange).toHaveBeenCalled();
    list.destroy();
  });

  it('tracks QrCard validation, TTL expiry, refresh, and brightness boost', () => {
    let now = 10_000;
    const onRefresh = vi.fn();
    const onBoostChange = vi.fn();
    const card = createQrCardMachine({
      value: 'MONOK-PASS-01',
      ttlSeconds: 30,
      now: () => now,
      onRefresh,
      onBoostChange,
    });

    expect(card.getSnapshot().status).toBe('ready');
    expect(card.getSnapshot().remainingSeconds).toBe(30);

    card.send({ type: 'TOGGLE_BOOST' });
    expect(card.getSnapshot().brightnessBoosted).toBe(true);
    expect(onBoostChange).toHaveBeenCalledWith(true);

    now += 31_000;
    card.send({ type: 'TICK' });
    expect(card.getSnapshot().status).toBe('expired');

    card.send({ type: 'REQUEST_REFRESH' });
    expect(card.getSnapshot().status).toBe('refreshing');
    expect(onRefresh).toHaveBeenCalledTimes(1);

    card.send({ type: 'SET_VALUE', value: '   ' });
    expect(card.getSnapshot().status).toBe('invalid');
    card.destroy();

    expect(
      renderToStaticMarkup(
        React.createElement(Listbox, {
          items: [{ id: 'a', label: 'Item A' }],
        })
      )
    ).toContain('Item A');
    expect(
      renderToStaticMarkup(React.createElement(QrCard, { value: 'PASS', title: 'Boarding Pass' }))
    ).toContain('Boarding Pass');
  });
});
