import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { createApp, h, nextTick, ref } from 'vue';
import { afterEach, describe, expect, it } from 'vitest';
import { createPaginationMachine } from '@monok-ui/core';
import {
  Breadcrumb,
  MonokProvider as ReactProvider,
  Pagination,
} from '@monok-ui/react';
import {
  MkNumberInput,
  MkPagination,
  MkProgress,
  MkSelect,
  MonokProvider as VueProvider,
} from '@monok-ui/vue';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

afterEach(() => {
  document.body.innerHTML = '';
  document.body.style.overflow = '';
});

describe('Batch 6A core machines: Pagination', () => {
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
});

describe('Batch 6A React & Vue full parity', () => {
  it('React renders Pagination & Breadcrumb', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    await act(async () => {
      root.render(
        React.createElement(
          ReactProvider,
          null,
          React.createElement(Pagination, { totalItems: 120, pageSize: 10, defaultPage: 6 }),
          React.createElement(Breadcrumb, {
            items: [{ label: 'Monok', href: '/' }, { label: 'Components' }],
          })
        )
      );
    });

    expect(container.querySelector('[aria-current="page"]')?.textContent).toBe('6');
    expect(container.querySelector('nav[aria-label="Breadcrumb"]')).not.toBeNull();

    await act(async () => {
      root.unmount();
    });
  });

  it('Vue 3 renders interactive suite (Select, NumberInput, Progress, Pagination)', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const sel = ref('solid');
    const qty = ref(2);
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
            h(MkProgress, { value: 75 }),
            h(MkPagination, {
              page: page.value,
              'onUpdate:page': (p: number) => { page.value = p; },
              totalItems: 40,
              pageSize: 10,
            }),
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
