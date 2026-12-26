import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  createCountdownButtonMachine,
  createUndoToastMachine,
} from '@monok-ui/core';
import {
  IdleWarningBanner,
  StopwatchReadout,
  TicketBoostBar,
  setRnPrimitives,
  type RnPrimitives,
} from '@monok-ui/react-native';

describe('Wave 43: UndoToast, CountdownButton & RN wave42 (MUI-P-219 / MUI-P-220)', () => {
  afterEach(() => {
    setRnPrimitives(null);
  });

  it('supports UndoToast cancel before grace deadline and commits expired items', () => {
    let now = 1000;
    const committed: string[] = [];
    const undone: string[] = [];
    const ut = createUndoToastMachine({
      gracePeriodMs: 5000,
      now: () => now,
      onCommit: (id) => committed.push(id),
      onUndo: (id) => undone.push(id),
    });

    ut.send({ type: 'ENQUEUE', id: 'del-1', label: 'Archived thread' });
    ut.send({ type: 'ENQUEUE', id: 'del-2', label: 'Deleted key' });
    ut.send({ type: 'UNDO', id: 'del-1' });
    expect(undone).toEqual(['del-1']);

    now = 6500;
    ut.send({ type: 'TICK' });
    expect(committed).toEqual(['del-2']);
    expect(ut.getSnapshot().pending).toEqual([]);
    ut.destroy();
  });

  it('enforces CountdownButton cooldown and renders RN wave42 readouts cleanly', () => {
    let now = 0;
    const onSend = vi.fn();
    const btn = createCountdownButtonMachine({
      cooldownSeconds: 60,
      now: () => now,
      onSend,
    });

    btn.send({ type: 'PRESS' });
    btn.send({ type: 'PRESS' }); // blocked during cooldown
    expect(onSend).toHaveBeenCalledTimes(1);
    expect(btn.getSnapshot().coolingDown).toBe(true);
    expect(btn.getSnapshot().remainingSeconds).toBe(60);

    now = 45_000;
    btn.send({ type: 'TICK' });
    expect(btn.getSnapshot().remainingSeconds).toBe(15);

    now = 61_000;
    btn.send({ type: 'TICK' });
    expect(btn.getSnapshot().coolingDown).toBe(false);
    expect(btn.getSnapshot().disabled).toBe(false);
    btn.destroy();

    const mockPrimitives: RnPrimitives = {
      View: ({ children }: any) => React.createElement('div', null, children),
      Text: ({ children }: any) => React.createElement('span', null, children),
      Pressable: ({ children }: any) => React.createElement('button', { type: 'button' }, children),
      BackHandler: { addEventListener: () => ({ remove: () => {} }) },
      Platform: { OS: 'ios' },
    };
    setRnPrimitives(mockPrimitives);

    expect(renderToStaticMarkup(React.createElement(StopwatchReadout, { elapsedMs: 65_000 }))).toContain('01:05.00');
    expect(renderToStaticMarkup(React.createElement(IdleWarningBanner, { phase: 'warning', remainingSeconds: 12 }))).toContain('12s');
    expect(renderToStaticMarkup(React.createElement(TicketBoostBar, { boosted: true }))).toContain('Restore');
  });
});
