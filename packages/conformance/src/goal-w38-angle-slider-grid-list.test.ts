import { describe, expect, it, vi } from 'vitest';
import {
  createAngleSliderMachine,
  createGridListMachine,
  normalizeAngle,
  pointerAngleFromCenter,
} from '@monok-ui/core';

describe('Wave 38: AngleSlider & GridList canonical createStoreMachine (MUI-P-194 / 195 / 198)', () => {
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
    dial.send({ type: 'KEY_DOWN', key: 'ArrowRight' });
    expect(dial.getSnapshot().value).toBe(0);
    dial.send({ type: 'KEY_DOWN', key: 'ArrowLeft' });
    expect(dial.getSnapshot().value).toBe(355);
    dial.send({ type: 'KEY_DOWN', key: 'ArrowRight', shiftKey: true });
    expect(dial.getSnapshot().value).toBe(45);
    dial.send({ type: 'KEY_DOWN', key: 'PageDown' });
    expect(dial.getSnapshot().value).toBe(0);
    dial.send({ type: 'SET_FROM_POINTER', dx: 10, dy: 0 });
    expect(dial.getSnapshot().value).toBe(90);
    dial.send({ type: 'SET_VALUE', value: Number.NaN });
    expect(dial.getSnapshot().value).toBe(90);
    expect(dial.getSnapshot().angleCss).toBe('90deg');
    dial.send({ type: 'KEY_DOWN', key: 'End' });
    expect(dial.getSnapshot().value).toBe(355);
    dial.send({ type: 'KEY_DOWN', key: 'Home' });
    expect(dial.getSnapshot().value).toBe(0);
    expect(changes).toEqual([0, 355, 45, 0, 90, 355, 0]);

    dial.patchProps({ disabled: true });
    dial.send({ type: 'SET_VALUE', value: 180 });
    expect(dial.getSnapshot().value).toBe(0);
    dial.destroy();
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

    expect(list.getSnapshot().focusedId).toBe('a');
    list.send({ type: 'KEY_DOWN', key: 'ArrowDown' });
    expect(list.getSnapshot().focusedId).toBe('c');

    list.send({ type: 'KEY_DOWN', key: ' ' });
    expect(list.getSnapshot().selectedIds).toEqual(['c']);
    list.send({ type: 'KEY_DOWN', key: 'ArrowRight' });
    expect(list.getSnapshot().innerFocusActive).toBe(true);
    list.send({ type: 'KEY_DOWN', key: 'Escape' });
    expect(list.getSnapshot().innerFocusActive).toBe(false);
    expect(list.getSnapshot().selectedIds).toEqual(['c']);

    list.send({ type: 'KEY_DOWN', key: 'ArrowDown', shiftKey: true });
    expect(list.getSnapshot().selectedIds).toEqual(['c', 'd']);

    list.send({ type: 'KEY_DOWN', key: 'a', ctrlKey: true });
    expect(list.getSnapshot().selectedIds).toEqual(['a', 'c', 'd']);

    clock += 1000;
    list.send({ type: 'KEY_DOWN', key: 'a' });
    expect(list.getSnapshot().focusedId).toBe('a');

    list.send({ type: 'KEY_DOWN', key: 'Enter' });
    expect(onActivate).toHaveBeenCalledWith('a');

    list.send({ type: 'SET_ITEMS', items: [{ id: 'c', textValue: 'Charlie' }] });
    expect(list.getSnapshot().focusedId).toBe('c');
    expect(list.getSnapshot().selectedIds).toEqual(['c']);
    list.destroy();
  });
});
