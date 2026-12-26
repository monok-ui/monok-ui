import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import {
  createFilterBuilderMachine,
  createFloatingPanelMachine,
} from '@monok-ui/core';
import { ShortcutRecorder, Stopwatch } from '@monok-ui/react';

describe('Wave 40: FloatingPanel, FilterBuilder & Wave 39 Adapters (MUI-P-207 / MUI-P-208)', () => {
  it('clamps FloatingPanel bounds and remembers restore geometry across maximize/minimize', () => {
    const panel = createFloatingPanelMachine({
      defaultRect: { x: 50, y: 60, width: 320, height: 220 },
      viewportWidth: 1000,
      viewportHeight: 800,
    });
    panel.send({ type: 'MOVE_BY', dx: 2000, dy: -500 });
    expect(panel.getSnapshot().rect).toEqual({ x: 680, y: 0, width: 320, height: 220 });

    panel.send({ type: 'MOVE_BY', dx: Number.NaN, dy: 10 });
    expect(panel.getSnapshot().rect.x).toBe(680);

    panel.send({ type: 'MAXIMIZE' });
    expect(panel.getSnapshot().stage).toBe('maximized');
    expect(panel.getSnapshot().rect).toEqual({ x: 0, y: 0, width: 1000, height: 800 });

    panel.send({ type: 'RESTORE' });
    expect(panel.getSnapshot().stage).toBe('default');
    expect(panel.getSnapshot().rect).toEqual({ x: 680, y: 0, width: 320, height: 220 });
    panel.destroy();
  });

  it('supports FilterBuilder add/update/remove/undo and query serialization', () => {
    const onChange = vi.fn();
    const fb = createFilterBuilderMachine({ maxRules: 3, onRulesChange: onChange });

    fb.send({
      type: 'ADD_RULE',
      rule: { id: 'r1', field: 'framework', operator: 'eq', value: 'react' },
    });
    fb.send({
      type: 'ADD_RULE',
      rule: { id: 'r2', field: 'maturity', operator: 'neq', value: 'deprecated' },
    });
    expect(fb.getSnapshot().queryString).toBe('framework[eq]=react&maturity[neq]=deprecated');

    fb.send({ type: 'UPDATE_RULE', id: 'r1', patch: { value: 'vue' } });
    expect(fb.getSnapshot().rules[0]?.value).toBe('vue');

    fb.send({ type: 'REMOVE_RULE', id: 'r1' });
    expect(fb.getSnapshot().count).toBe(1);
    expect(fb.getSnapshot().canUndo).toBe(true);

    fb.send({ type: 'UNDO_REMOVE' });
    expect(fb.getSnapshot().count).toBe(2);
    expect(fb.getSnapshot().rules[0]?.id).toBe('r1');
    fb.destroy();
  });

  it('renders Wave 39 React Stopwatch & ShortcutRecorder SSR markup cleanly', () => {
    const swHtml = renderToStaticMarkup(React.createElement(Stopwatch, { ariaLabel: 'Timer' }));
    expect(swHtml).toContain('00:00.00');
    expect(swHtml).toContain('Start');

    const srHtml = renderToStaticMarkup(
      React.createElement(ShortcutRecorder, {
        label: 'Palette',
        defaultBinding: 'Mod+Shift+K',
        platform: 'mac',
      })
    );
    expect(srHtml).toContain('⌘⇧K');
  });
});
