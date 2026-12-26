import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { createApp, h, nextTick, ref } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  createCollapsibleMachine,
  createPaginationMachine,
  createRatingMachine,
} from '@monok-ui/core';
import {
  Breadcrumb,
  Collapsible,
  Drawer,
  MonokProvider as ReactProvider,
  Pagination,
  Rating,
} from '@monok-ui/react';
import {
  MkCollapsible,
  MkHoldToConfirm,
  MkNumberInput,
  MkPagination,
  MkProgress,
  MkRating,
  MkSelect,
  MonokProvider as VueProvider,
} from '@monok-ui/vue';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

afterEach(() => {
  document.body.innerHTML = '';
  document.body.style.overflow = '';
});

describe('Batch 6A core machines: Rating, Pagination, Collapsible', () => {
  it('Rating supports half-step clamping, hover preview, and arrow navigation', () => {
    const onChange = vi.fn();
    const r = createRatingMachine({ defaultValue: 2, max: 5, allowHalf: true, onValueChange: onChange });
    r.send({ type: 'HOVER', value: 4.5 });
    expect(r.getSnapshot().displayValue).toBe(4.5);
    expect(r.getSnapshot().value).toBe(2);
    r.send({ type: 'STEP', direction: 'inc' });
    expect(r.getSnapshot().value).toBe(2.5);
    expect(onChange).toHaveBeenCalledWith(2.5);
    r.send({ type: 'SET_BOUND', bound: 'max' });
    expect(r.getSnapshot().value).toBe(5);
    r.destroy();
  });

  it('Pagination generates ellipsis windows and clamps bounds cleanly', () => {
    const pg = createPaginationMachine({ totalItems: 200, pageSize: 10, defaultPage: 10 });
    expect(pg.getSnapshot().totalPages).toBe(20);
    expect(pg.getSnapshot().tokens).toEqual([1, 'ellipsis', 9, 10, 11, 'ellipsis', 20]);
    pg.send({ type: 'FIRST' });
    expect(pg.getSnapshot().page).toBe(1);
    expect(pg.getSnapshot().canPrev).toBe(false);
    pg.send({ type: 'LAST' });
    expect(pg.getSnapshot().page).toBe(20);
    expect(pg.getSnapshot().canNext).toBe(false);
    pg.destroy();
  });

  it('Collapsible toggles cleanly and respects disabled state', () => {
    const col = createCollapsibleMachine({ defaultOpen: false });
    col.send({ type: 'TOGGLE' });
    expect(col.getSnapshot().open).toBe(true);
    col.replaceProps({ disabled: true });
    col.send({ type: 'TOGGLE' });
    expect(col.getSnapshot().open).toBe(true);
    col.destroy();
  });
});

describe('Batch 6A React & Vue full parity', () => {
  it('React renders Rating, Pagination, Breadcrumb, Collapsible & Drawer', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);
    const onDrawerChange = vi.fn();

    await act(async () => {
      root.render(
        React.createElement(
          ReactProvider,
          null,
          React.createElement(Rating, { defaultValue: 3 }),
          React.createElement(Pagination, { totalItems: 120, pageSize: 10, defaultPage: 6 }),
          React.createElement(Breadcrumb, {
            items: [{ label: 'Monok', href: '/' }, { label: 'Components' }],
          }),
          React.createElement(
            Collapsible,
            { trigger: React.createElement('span', { id: 'col-t' }, 'Details') },
            React.createElement('p', null, 'More info')
          ),
          React.createElement(Drawer, { defaultOpen: true, side: 'left', title: 'Filters', onOpenChange: onDrawerChange })
        )
      );
    });

    const stars = container.querySelectorAll('[data-scope="rating"][data-part="star"]');
    expect(stars).toHaveLength(5);
    await act(async () => {
      (stars[3] as HTMLButtonElement).click();
    });
    expect(stars[3]?.getAttribute('aria-checked')).toBe('true');

    expect(container.querySelector('[data-scope="drawer"][data-side="left"]')).not.toBeNull();
    await act(async () => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    });
    expect(onDrawerChange).toHaveBeenCalledWith(false, 'escape');

    const colTrigger = container.querySelector('#col-t') as HTMLElement;
    await act(async () => {
      colTrigger.click();
    });
    expect(container.querySelector('[data-scope="collapsible"][data-part="content"]')).not.toBeNull();

    await act(async () => {
      root.unmount();
    });
  });

  it('Vue 3 renders interactive suite (Select, NumberInput, HoldToConfirm, Progress, Rating, Pagination, Collapsible)', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const sel = ref('solid');
    const qty = ref(2);
    const rating = ref(4);
    const page = ref(1);

    const app = createApp({
      setup() {
        return () =>
          h(VueProvider, null, () => [
            h(MkSelect, {
              modelValue: sel.value,
              'onUpdate:modelValue': (v: string) => { sel.value = v; },
              items: [{ value: 'solid', label: 'Solid' }, { value: 'editorial', label: 'Editorial' }],
            }),
            h(MkNumberInput, {
              modelValue: qty.value,
              'onUpdate:modelValue': (v: number | null) => { qty.value = v ?? 0; },
              min: 0,
              max: 10,
            }),
            h(MkHoldToConfirm, null, () => 'Hold'),
            h(MkProgress, { value: 75 }),
            h(MkRating, {
              modelValue: rating.value,
              'onUpdate:modelValue': (v: number) => { rating.value = v; },
            }),
            h(MkPagination, {
              page: page.value,
              'onUpdate:page': (p: number) => { page.value = p; },
              totalItems: 40,
              pageSize: 10,
            }),
            h(MkCollapsible, { title: 'FAQ' }, () => 'Answer'),
          ]);
      },
    });

    app.mount(container);
    await nextTick();
    (container.querySelector('[aria-label="Increase"]') as HTMLButtonElement).click();
    await nextTick();
    expect(qty.value).toBe(3);
    expect(container.querySelector('[role="progressbar"]')?.getAttribute('aria-valuenow')).toBe('75');
    app.unmount();
  });
});
