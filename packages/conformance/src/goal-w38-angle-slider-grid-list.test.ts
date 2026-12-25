import { describe, expect, it, vi } from 'vitest';
import {
  createAngleSliderMachine,
  createGridListMachine,
  normalizeAngle,
  pointerAngleFromCenter,
} from '@monok-ui/core';

describe('Wave 38: AngleSlider & GridList core machines (MUI-P-194 / MUI-P-195)', () => {
  it('supports AngleSlider circular wrap, clamp, Shift 10x, PageUp/Down, and pointer math', () => {
    expect(pointerAngleFromCenter(0, -10)).toBe(0);
    expect(pointerAngleFromCenter(10, 0)).toBe(90);
    expect(pointerAngleFromCenter(0, 10)).toBe(180);
    expect(pointerAngleFromCenter(-10, 0)).toBe(270);
    expect(pointerAngleFromCenter(0, 0)).toBeNull();
    expect(pointerAngleFromCenter(Number.NaN, 5)).toBeNull();
    expect(normalizeAngle(-15, 0, 360, true)).toBe(345);
    expect(normalizeAngle(400, 0, 360, false)).toBe(360);

    const changes: number[] = [];
    const dial = createAngleSliderMachine({
      defaultValue: 355,
      step: 5,
      largeStep: 45,
      onValueChange: (v) => changes.push(v),
    });
    expect(dial.send({ type: 'KEY_DOWN', key: 'ArrowRight' }).value).toBe(0);
    expect(dial.send({ type: 'KEY_DOWN', key: 'ArrowLeft' }).value).toBe(355);
    expect(dial.send({ type: 'KEY_DOWN', key: 'ArrowRight', shiftKey: true }).value).toBe(45);
    expect(dial.send({ type: 'KEY_DOWN', key: 'PageDown' }).value).toBe(0);
    expect(dial.send({ type: 'SET_FROM_POINTER', dx: 10, dy: 0 }).value).toBe(90);
    expect(dial.send({ type: 'SET_VALUE', value: Number.NaN }).value).toBe(90);
    expect(dial.getThumbProps().style['--mk-angle']).toBe('90deg');
    expect(dial.send({ type: 'KEY_DOWN', key: 'End' }).value).toBe(355);
    expect(dial.send({ type: 'KEY_DOWN', key: 'Home' }).value).toBe(0);
    expect(changes).toEqual([0, 355, 45, 0, 90, 355, 0]);

    dial.patchProps({ disabled: true });
    expect(dial.send({ type: 'SET_VALUE', value: 180 }).value).toBe(0);
  });

  it('supports GridList selection, Shift+Arrow range, Ctrl+A, typeahead, inner focus, and stale pruning', () => {
    let clock = 1000;
    const onActivate = vi.fn();
    const list = createGridListMachine({
      selectionMode: 'multiple',
      keyboardNavigationBehavior: 'arrow',
      now: () => clock,
      onActivate,
      items: [
        { id: 'a', textValue: 'Alpha' },
        { id: 'b', textValue: 'Beta', disabled: true },
        { id: 'c', textValue: 'Charlie' },
        { id: 'd', textValue: 'Delta' },
      ],
    });

    expect(list.getState().focusedId).toBe('a');
    // ArrowDown skips disabled 'b' and lands on 'c'.
    expect(list.send({ type: 'KEY_DOWN', key: 'ArrowDown' }).focusedId).toBe('c');
    // ArrowRight enters inner row focus; Escape exits inner focus without clearing selection.
    list.send({ type: 'KEY_DOWN', key: ' ' });
    expect(list.getState().selectedIds).toEqual(['c']);
    expect(list.send({ type: 'KEY_DOWN', key: 'ArrowRight' }).innerFocusActive).toBe(true);
    expect(list.send({ type: 'KEY_DOWN', key: 'Escape' }).innerFocusActive).toBe(false);
    expect(list.getState().selectedIds).toEqual(['c']);

    // Shift+ArrowDown selects range ['c', 'd'].
    expect(list.send({ type: 'KEY_DOWN', key: 'ArrowDown', shiftKey: true }).selectedIds).toEqual([
      'c',
      'd',
    ]);
    // Ctrl+A selects all enabled items (excludes disabled 'b').
    expect(list.send({ type: 'KEY_DOWN', key: 'a', ctrlKey: true }).selectedIds).toEqual([
      'a',
      'c',
      'd',
    ]);
    // Typeahead wraps around after timeout reset.
    clock += 1000;
    expect(list.send({ type: 'KEY_DOWN', key: 'a' }).focusedId).toBe('a');
    // Enter activates focused item.
    list.send({ type: 'KEY_DOWN', key: 'Enter' });
    expect(onActivate).toHaveBeenCalledWith('a');

    // SET_ITEMS prunes removed IDs cleanly.
    const next = list.send({
      type: 'SET_ITEMS',
      items: [{ id: 'c', textValue: 'Charlie' }],
    });
    expect(next.focusedId).toBe('c');
    expect(next.selectedIds).toEqual(['c']);
  });
});
