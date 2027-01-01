import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';
import { describe, expect, it, vi } from 'vitest';
import {
  createReorderMachine,
  createTranslator,
  formatMessage,
  moveItem,
  normalizeLocale,
  resolveDirection,
} from '@monok-ui/core';
import { MonokI18nProvider, ReorderList } from '@monok-ui/react';
import { MkReorderList } from '@monok-ui/vue';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe('Wave 24: i18n/RTL & WCAG 2.5.7 Reorder', () => {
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

    machine.send({ type: 'PICK_UP', id: 'b' });
    expect(machine.getSnapshot().state).toBe('idle');

    machine.send({ type: 'PICK_UP', id: 'a' });
    expect(machine.getSnapshot().state).toBe('dragging');
    machine.send({ type: 'MOVE_NEXT' });
    expect(machine.getSnapshot().orderedIds).toEqual(['b', 'a', 'c']);
    machine.send({ type: 'CANCEL' });
    expect(machine.getSnapshot().orderedIds).toEqual(['a', 'b', 'c']);
    expect(onReorder).not.toHaveBeenCalled();

    machine.send({ type: 'PICK_UP', id: 'a' });
    machine.send({ type: 'MOVE_NEXT' });
    machine.send({ type: 'MOVE_NEXT' });
    machine.send({ type: 'DROP' });
    expect(onReorder).toHaveBeenCalledTimes(1);
    expect(onReorder).toHaveBeenLastCalledWith(['b', 'c', 'a'], { id: 'a', fromIndex: 0, toIndex: 2 });

    machine.send({ type: 'MOVE_ITEM', id: 'a', delta: -1 });
    expect(machine.getSnapshot().orderedIds).toEqual(['b', 'a', 'c']);
    machine.send({ type: 'MOVE_ITEM', id: 'a', delta: -1 });
    expect(machine.getSnapshot().orderedIds).toEqual(['a', 'b', 'c']);
    expect(onReorder).toHaveBeenCalledTimes(3);
    machine.destroy();
  });

  it('renders React DOM (with i18n RTL & button reorder) and Vue SSR cleanly', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);
    const onReorder = vi.fn();

    act(() => {
      root.render(
        React.createElement(MonokI18nProvider, {
          locale: 'zh-CN',
          children: React.createElement(ReorderList, {
            items: [
              { id: '1', label: 'One' },
              { id: '2', label: 'Two' },
            ],
            onReorder,
          }),
        })
      );
    });

    const moveDownBtn = container.querySelector('[data-part="move"][data-direction="down"]') as HTMLButtonElement;
    act(() => {
      moveDownBtn.click();
    });
    expect(onReorder).toHaveBeenCalledWith(['2', '1']);
    expect(container.querySelector('[role="status"]')?.textContent).toContain('第 2 项');

    const vueHtml = await renderToString(
      createSSRApp({
        render() {
          return h(MkReorderList, { items: [{ id: 'x', label: 'X' }, { id: 'y', label: 'Y' }] });
        },
      })
    );
    expect(vueHtml).toContain('Move up: X');

    act(() => root.unmount());
    container.remove();
  });
});
