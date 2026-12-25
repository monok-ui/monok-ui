import { describe, expect, it, vi } from 'vitest';
import { createRangeSliderMachine } from '@monok-ui/core/range-slider';
import { createMenubarMachine } from '@monok-ui/core/menubar';

describe('Wave 34 core machines: RangeSlider & Menubar (MUI-P-166)', () => {
  it('range-slider enforces minDistance, non-crossing bounds, RTL arrows, PageUp/Down, and Home/End', () => {
    const onValueChange = vi.fn();
    const m = createRangeSliderMachine({
      defaultValue: [20, 80],
      min: 0,
      max: 100,
      step: 5,
      minDistance: 10,
      direction: 'rtl',
      onValueChange,
    });

    // RTL ArrowLeft increments active start thumb (20 -> 25)
    m.send({ type: 'KEY', key: 'ArrowLeft' });
    expect([m.getSnapshot().start, m.getSnapshot().end]).toEqual([25, 80]);

    // End clamps start thumb to end - minDistance (70)
    m.send({ type: 'KEY', key: 'End' });
    expect([m.getSnapshot().start, m.getSnapshot().end]).toEqual([70, 80]);

    // PageUp on end thumb hits max
    m.send({ type: 'KEY', thumb: 'end', key: 'PageUp' });
    expect([m.getSnapshot().start, m.getSnapshot().end]).toEqual([70, 100]);

    // Home on end thumb respects minDistance from start
    m.send({ type: 'KEY', thumb: 'end', key: 'Home' });
    expect([m.getSnapshot().start, m.getSnapshot().end]).toEqual([70, 80]);

    // NaN SET_THUMB ignored
    m.send({ type: 'SET_THUMB', thumb: 'start', value: Number.NaN });
    expect([m.getSnapshot().start, m.getSnapshot().end]).toEqual([70, 80]);
    expect(onValueChange).toHaveBeenCalled();
  });

  it('menubar supports RTL wrap, ArrowDown open, type-ahead, Escape restore, and item select', () => {
    const onSelect = vi.fn();
    const m = createMenubarMachine({
      direction: 'ltr',
      loopFocus: true,
      onSelect,
      menus: [
        {
          id: 'file',
          label: 'File',
          items: [
            { id: 'new', label: 'New' },
            { id: 'disabled', label: 'Disabled', disabled: true },
            { id: 'save', label: 'Save' },
            { id: 'share', label: 'Share' },
          ],
        },
        {
          id: 'edit',
          label: 'Edit',
          items: [{ id: 'undo', label: 'Undo' }],
        },
      ],
    });

    expect(m.getSnapshot().focusedMenuId).toBe('file');
    m.send({ type: 'KEY', key: 'ArrowLeft' });
    expect(m.getSnapshot().focusedMenuId).toBe('edit');

    m.send({ type: 'KEY', key: 'ArrowRight' });
    expect(m.getSnapshot().focusedMenuId).toBe('file');

    m.send({ type: 'KEY', key: 'ArrowDown' });
    expect(m.getSnapshot().openMenuId).toBe('file');
    expect(m.getSnapshot().focusedItemId).toBe('new');

    // Type-ahead 's' jumps to Save, then 's' again to Share
    m.send({ type: 'KEY', key: 's' });
    expect(m.getSnapshot().focusedItemId).toBe('save');
    m.send({ type: 'KEY', key: 's' });
    expect(m.getSnapshot().focusedItemId).toBe('share');

    m.send({ type: 'KEY', key: 'Enter' });
    expect(onSelect).toHaveBeenCalledWith('file', 'share');
    expect(m.getSnapshot().openMenuId).toBeNull();
    expect(m.getSnapshot().focusedMenuId).toBe('file');

    // Escape closes and preserves focused menu trigger
    m.send({ type: 'OPEN_MENU', menuId: 'edit' });
    m.send({ type: 'KEY', key: 'Escape' });
    expect(m.getSnapshot().openMenuId).toBeNull();
    expect(m.getSnapshot().focusedMenuId).toBe('edit');
  });
});
