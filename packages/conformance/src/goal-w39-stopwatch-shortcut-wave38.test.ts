import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import {
  createShortcutRecorderMachine,
  createStopwatchMachine,
  formatShortcutBinding,
  formatStopwatchMs,
} from '@monok-ui/core';
import { AngleSlider, GridList } from '@monok-ui/react';

describe('Wave 39: Stopwatch, ShortcutRecorder & Wave 38 Adapters (MUI-P-199 / MUI-P-202)', () => {
  it('tracks Stopwatch elapsed time and immutable lap deltas with injectable clock', () => {
    let now = 1000;
    const onLap = vi.fn();
    const sw = createStopwatchMachine({ now: () => now, onLap });

    sw.send({ type: 'START' });
    now += 2350;
    sw.send({ type: 'LAP' });
    expect(sw.getSnapshot().laps).toEqual([{ index: 1, totalMs: 2350, deltaMs: 2350 }]);

    now += 1650;
    sw.send({ type: 'LAP' });
    expect(sw.getSnapshot().laps[1]).toEqual({ index: 2, totalMs: 4000, deltaMs: 1650 });
    expect(formatStopwatchMs(65430)).toBe('01:05.43');

    sw.send({ type: 'PAUSE' });
    now += 5000;
    sw.send({ type: 'TICK' });
    expect(sw.getSnapshot().elapsedMs).toBe(4000);
    expect(onLap).toHaveBeenCalledTimes(2);
    sw.send({ type: 'RESET' });
    expect(sw.getSnapshot().elapsedMs).toBe(0);
    expect(sw.getSnapshot().laps).toEqual([]);
    sw.destroy();
  });

  it('records ShortcutRecorder chords with IME guard, conflict detection, and OS formatting', () => {
    const onConflict = vi.fn();
    const onChange = vi.fn();
    const rec = createShortcutRecorderMachine({
      reservedBindings: ['Mod+K'],
      platform: 'mac',
      onConflict,
      onBindingChange: onChange,
    });

    rec.send({ type: 'START_RECORDING' });
    // Bare modifier keeps recording open.
    rec.send({ type: 'KEY_DOWN', key: 'Meta', metaKey: true });
    expect(rec.getSnapshot().recording).toBe(true);
    // IME composition is ignored.
    rec.send({ type: 'KEY_DOWN', key: 'k', metaKey: true, isComposing: true });
    expect(rec.getSnapshot().binding).toBeNull();
    // Reserved conflict fires onConflict without committing.
    rec.send({ type: 'KEY_DOWN', key: 'k', metaKey: true });
    expect(rec.getSnapshot().conflict).toBe('Mod+K');
    expect(onConflict).toHaveBeenCalledWith('Mod+K');
    // Valid chord commits and formats for macOS vs other.
    rec.send({ type: 'KEY_DOWN', key: 'p', metaKey: true, shiftKey: true });
    expect(rec.getSnapshot().binding).toBe('Mod+Shift+P');
    expect(rec.getSnapshot().displayLabel).toBe('⌘⇧P');
    expect(formatShortcutBinding('Mod+Shift+P', 'other')).toBe('Ctrl+Shift+P');
    expect(onChange).toHaveBeenCalledWith('Mod+Shift+P');
    rec.destroy();
  });

  it('renders Wave 38 React AngleSlider & GridList SSR markup cleanly', () => {
    const dialHtml = renderToStaticMarkup(
      React.createElement(AngleSlider, { label: 'Rotation', defaultValue: 90 })
    );
    expect(dialHtml).toContain('role="slider"');
    expect(dialHtml).toContain('aria-valuenow="90"');
    expect(dialHtml).toContain('--mk-angle:90deg');

    const gridHtml = renderToStaticMarkup(
      React.createElement(GridList, {
        ariaLabel: 'Files',
        selectionMode: 'multiple',
        items: [
          { id: '1', textValue: 'Roadmap.md' },
          { id: '2', textValue: 'Tokens.json' },
        ],
        defaultSelectedIds: ['2'],
      })
    );
    expect(gridHtml).toContain('role="grid"');
    expect(gridHtml).toContain('Roadmap.md');
    expect(gridHtml).toContain('data-selected="true"');
  });
});
