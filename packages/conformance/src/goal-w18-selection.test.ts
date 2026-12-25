import { describe, expect, it, vi } from 'vitest';
import { createSelectionMachine } from '@monok-ui/core';

describe('Wave 18: @monok-ui/core/selection range & multi-select contract', () => {
  it('supports single, toggle, Shift-range skipping disabled keys, and toggle-all indeterminate state', () => {
    const onSelectionChange = vi.fn();
    const m = createSelectionMachine({
      keys: ['a', 'b', 'c', 'd', 'e'],
      disabledKeys: ['c'],
      mode: 'multiple',
      onSelectionChange,
    });

    m.send({ type: 'SELECT', key: 'a' });
    expect(m.getSnapshot().selectedKeys).toEqual(['a']);
    expect(m.getSnapshot().indeterminate).toBe(true);

    // Shift-click range from 'a' to 'd' skips disabled 'c'
    m.send({ type: 'SELECT', key: 'd', extendRange: true });
    expect(m.getSnapshot().selectedKeys).toEqual(['a', 'b', 'd']);
    expect(m.getSnapshot().indeterminate).toBe(true);

    // Toggle all fills remaining selectable keys ('e') -> allSelected
    m.send({ type: 'TOGGLE_ALL' });
    expect(m.getSnapshot().selectedKeys).toEqual(['a', 'b', 'd', 'e']);
    expect(m.getSnapshot().allSelected).toBe(true);
    expect(m.getSnapshot().indeterminate).toBe(false);

    // Second toggle all clears all
    m.send({ type: 'TOGGLE_ALL' });
    expect(m.getSnapshot().selectedKeys).toEqual([]);
    expect(m.getSnapshot().someSelected).toBe(false);

    // Attempting to select disabled key is ignored
    m.send({ type: 'SELECT', key: 'c' });
    expect(m.getSnapshot().selectedKeys).toEqual([]);

    // Memoization stability check
    const s1 = m.getSnapshot().selectedKeys;
    const s2 = m.getSnapshot().selectedKeys;
    expect(s1).toBe(s2);

    m.destroy();
  });

  it('enforces single-select mode and ignores TOGGLE_ALL', () => {
    const m = createSelectionMachine({
      keys: ['1', '2'],
      mode: 'single',
    });
    m.send({ type: 'SELECT', key: '1' });
    m.send({ type: 'SELECT', key: '2', toggle: true });
    expect(m.getSnapshot().selectedKeys).toEqual(['2']);
    m.send({ type: 'TOGGLE_ALL' });
    expect(m.getSnapshot().selectedKeys).toEqual(['2']);
    m.destroy();
  });
});
