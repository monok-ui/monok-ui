import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';
import { describe, expect, it, vi } from 'vitest';
import {
  computeMeterState,
  createReorderMachine,
  createToolbarMachine,
  createTranslator,
  formatMessage,
  moveItem,
  normalizeLocale,
  resolveDirection,
} from '@monok-ui/core';
import { Meter, MonokI18nProvider, ReorderableList, Toolbar } from '@monok-ui/react';
import { MkMeter, MkReorderableList, MkToolbar } from '@monok-ui/vue';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe('Wave 24: i18n/RTL, WHATWG Meter, WCAG 2.5.7 Reorder & APG Toolbar', () => {
  it('resolves RTL directions, locale fallbacks, interpolation, and overrides', () => {
    expect(resolveDirection('ar-SA')).toBe('rtl');
    expect(resolveDirection('he')).toBe('rtl');
    expect(resolveDirection('fa-IR')).toBe('rtl');
    expect(resolveDirection('ur')).toBe('rtl');
    expect(resolveDirection('zh-CN')).toBe('ltr');
    expect(resolveDirection('en-US')).toBe('ltr');

    expect(normalizeLocale('zh_TW')).toBe('zh-CN');
    expect(normalizeLocale('ar-EG')).toBe('ar');
    expect(normalizeLocale('fr-FR')).toBe('en-US');

    expect(formatMessage('Page {page} of {pageCount} ({missing})', { page: 2, pageCount: 5 })).toBe(
      'Page 2 of 5 ({missing})'
    );

    const tr = createTranslator('ar-SA', { close: 'أغلق الآن' });
    expect(tr.direction).toBe('rtl');
    expect(tr.bundleLocale).toBe('ar');
    expect(tr.t('close')).toBe('أغلق الآن');
    expect(tr.t('pageIndicator', { page: 1, pageCount: 3 })).toBe('صفحة 1 من 3');
  });

  it('implements WHATWG HTML <meter> optimum/low/high regions and edge clamps', () => {
    // Low is optimal (e.g. CPU load)
    expect(computeMeterState({ value: 20, min: 0, max: 100, low: 30, high: 70, optimum: 10 }).status).toBe('optimum');
    expect(computeMeterState({ value: 50, min: 0, max: 100, low: 30, high: 70, optimum: 10 }).status).toBe('suboptimum');
    expect(computeMeterState({ value: 90, min: 0, max: 100, low: 30, high: 70, optimum: 10 }).status).toBe('even-less-good');

    // High is optimal (e.g. battery charge)
    expect(computeMeterState({ value: 85, min: 0, max: 100, low: 25, high: 75, optimum: 95 }).status).toBe('optimum');
    expect(computeMeterState({ value: 50, min: 0, max: 100, low: 25, high: 75, optimum: 95 }).status).toBe('suboptimum');
    expect(computeMeterState({ value: 10, min: 0, max: 100, low: 25, high: 75, optimum: 95 }).status).toBe('even-less-good');

    // Middle is optimal
    expect(computeMeterState({ value: 50, min: 0, max: 100, low: 30, high: 70, optimum: 50 }).status).toBe('optimum');
    expect(computeMeterState({ value: 10, min: 0, max: 100, low: 30, high: 70, optimum: 50 }).status).toBe('suboptimum');

    // Degenerate / NaN bounds
    expect(computeMeterState({ value: Number.NaN, min: 10, max: 10 })).toMatchObject({
      value: 10,
      percent: 0,
    });
  });

  it('reorders items via keyboard lifecycle, Escape revert, disabled skip, and single-pointer buttons', () => {
    expect(moveItem(['a', 'b', 'c'], 0, 2)).toEqual(['b', 'c', 'a']);

    const onReorder = vi.fn();
    const machine = createReorderMachine({
      items: [
        { id: 'a', label: 'Alpha' },
        { id: 'b', label: 'Blocked', disabled: true },
        { id: 'c', label: 'Charlie' },
      ],
      onReorder,
    });

    // Disabled item cannot be picked up directly
    machine.send({ type: 'PICK_UP', id: 'b' });
    expect(machine.getSnapshot().state).toBe('idle');

    // Keyboard pickup, symmetric adjacent move, Escape cancel reverts cleanly
    machine.send({ type: 'PICK_UP', id: 'a' });
    expect(machine.getSnapshot().state).toBe('dragging');
    machine.send({ type: 'MOVE_NEXT' });
    expect(machine.getSnapshot().orderedIds).toEqual(['b', 'a', 'c']);
    machine.send({ type: 'CANCEL' });
    expect(machine.getSnapshot().orderedIds).toEqual(['a', 'b', 'c']);
    expect(onReorder).not.toHaveBeenCalled();

    // Keyboard pickup + move past disabled + drop commits
    machine.send({ type: 'PICK_UP', id: 'a' });
    machine.send({ type: 'MOVE_NEXT' });
    machine.send({ type: 'MOVE_NEXT' });
    machine.send({ type: 'DROP' });
    expect(onReorder).toHaveBeenCalledTimes(1);
    expect(onReorder).toHaveBeenLastCalledWith(['b', 'c', 'a'], { id: 'a', fromIndex: 0, toIndex: 2 });

    // Single-pointer Move Up button (WCAG 2.5.7): symmetric step 1 -> 'c', step 2 -> before disabled 'b'
    machine.send({ type: 'MOVE_ITEM', id: 'a', delta: -1 });
    expect(machine.getSnapshot().orderedIds).toEqual(['b', 'a', 'c']);
    machine.send({ type: 'MOVE_ITEM', id: 'a', delta: -1 });
    expect(machine.getSnapshot().orderedIds).toEqual(['a', 'b', 'c']);
    expect(onReorder).toHaveBeenCalledTimes(3);
    machine.destroy();
  });

  it('mirrors horizontal Toolbar arrow keys in RTL, skips disabled items, and handles ToggleGroup', () => {
    const onPressedChange = vi.fn();
    const tb = createToolbarMachine({
      items: [
        { id: 'bold' },
        { id: 'disabled', disabled: true },
        { id: 'italic' },
        { id: 'underline' },
      ],
      orientation: 'horizontal',
      direction: 'rtl',
      toggleMode: 'multiple',
      onPressedChange,
    });

    expect(tb.getSnapshot().items.map((i) => i.tabIndex)).toEqual([0, -1, -1, -1]);
    // In RTL, ArrowLeft advances logically (+1), skipping disabled
    tb.send({ type: 'KEY', key: 'ArrowLeft' });
    expect(tb.getSnapshot().focusedId).toBe('italic');
    // ArrowRight goes back logically (-1), skipping disabled
    tb.send({ type: 'KEY', key: 'ArrowRight' });
    expect(tb.getSnapshot().focusedId).toBe('bold');
    tb.send({ type: 'TOGGLE', id: 'bold' });
    tb.send({ type: 'TOGGLE', id: 'italic' });
    expect(onPressedChange).toHaveBeenLastCalledWith(['bold', 'italic']);
    tb.destroy();
  });

  it('renders React DOM (with i18n RTL & keyboard/button interactions) and Vue SSR cleanly', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);
    const onReorder = vi.fn();

    act(() => {
      root.render(
        React.createElement(MonokI18nProvider, {
          locale: 'zh-CN',
          children: React.createElement(
            React.Fragment,
            null,
            React.createElement(Meter, { value: 80, min: 0, max: 100, low: 20, high: 70, optimum: 95, label: 'Battery' }),
            React.createElement(Toolbar, {
              items: [
                [
                  { id: 'left', label: 'L' },
                  { id: 'right', label: 'R' },
                ],
              ],
            }),
            React.createElement(ReorderableList, {
              items: [
                { id: '1', label: 'One' },
                { id: '2', label: 'Two' },
              ],
              onReorder,
            })
          ),
        })
      );
    });

    const meterEl = container.querySelector('[role="meter"]');
    expect(meterEl?.getAttribute('data-status')).toBe('optimum');
    expect(meterEl?.getAttribute('aria-valuetext')).toContain('良好');

    const moveDownBtn = container.querySelector('[data-part="move-down"]') as HTMLButtonElement;
    act(() => {
      moveDownBtn.click();
    });
    expect(onReorder).toHaveBeenCalledWith(['2', '1'], { id: '1', fromIndex: 0, toIndex: 1 });
    expect(container.querySelector('[role="status"]')?.textContent).toContain('第 2 项');

    const toolbar = container.querySelector('[role="toolbar"]');
    expect(toolbar?.getAttribute('aria-label')).toBe('工具栏');

    const vueHtml = await renderToString(
      createSSRApp({
        render() {
          return h('div', [
            h(MkMeter, { value: 40, min: 0, max: 100, low: 30, high: 70, optimum: 50, label: 'Disk' }),
            h(MkToolbar, { items: [[{ id: 'a', label: 'A' }, { id: 'b', label: 'B' }]] }),
            h(MkReorderableList, { items: [{ id: 'x', label: 'X' }, { id: 'y', label: 'Y' }] }),
          ]);
        },
      })
    );
    expect(vueHtml).toContain('role="meter"');
    expect(vueHtml).toContain('role="toolbar"');
    expect(vueHtml).toContain('Move up: X');

    act(() => root.unmount());
    container.remove();
  });
});
