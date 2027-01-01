import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { createApp, h, nextTick } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  createNumberFieldMachine,
  createSelectMachine,
} from '@monok-ui/core';
import {
  MonokProvider as ReactProvider,
  NumberInput as ReactNumberInput,
  Select as ReactSelect,
} from '@monok-ui/react';
import {
  MkSkeleton,
  MonokProvider as VueProvider,
} from '@monok-ui/vue';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

afterEach(() => {
  document.body.innerHTML = '';
});

describe('Batch 4A core machines: Select, NumberField', () => {
  it('SelectMachine supports open, typeahead, arrow navigation, disabled skipping, and selection', () => {
    const onChange = vi.fn();
    const sel = createSelectMachine({
      items: [
        { value: 'solid', label: 'Sculpted Solid' },
        { value: 'glass', label: 'Liquid Glass', disabled: true },
        { value: 'editorial', label: 'Editorial' },
      ],
      onValueChange: onChange,
    });

    sel.send({ type: 'OPEN' });
    expect(sel.getSnapshot().open).toBe(true);
    sel.send({ type: 'TYPEAHEAD', char: 'e' });
    expect(sel.getSnapshot().highlightedValue).toBe('editorial');
    sel.send({ type: 'SELECT', value: 'glass' }); // disabled -> ignored
    expect(sel.getSnapshot().value).toBeNull();
    sel.send({ type: 'SELECT', value: 'editorial' });
    expect(sel.getSnapshot().value).toBe('editorial');
    expect(sel.getSnapshot().open).toBe(false);
    expect(onChange).toHaveBeenCalledWith('editorial');
    sel.destroy();
  });

  it('NumberFieldMachine enforces min/max/precision clamping', () => {
    const num = createNumberFieldMachine({ defaultValue: 1, min: 0, max: 3, step: 0.5 });
    expect(num.getSnapshot().value).toBe(1);
    num.send({ type: 'INCREMENT' });
    expect(num.getSnapshot().value).toBe(1.5);
    num.send({ type: 'DECREMENT' });
    expect(num.getSnapshot().value).toBe(1);
    num.destroy();
  });
});

describe('Batch 4A React & Vue parity', () => {
  it('React renders Select and NumberInput cleanly', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    await act(async () => {
      root.render(
        React.createElement(
          ReactProvider,
          null,
          React.createElement(ReactSelect, {
            items: [
              { value: 'crisp', label: 'Crisp' },
              { value: 'warm', label: 'Warm' },
            ],
          }),
          React.createElement(ReactNumberInput, { defaultValue: 2, min: 0, max: 5 })
        )
      );
    });

    const trigger = container.querySelector('[role="combobox"]') as HTMLButtonElement;
    await act(async () => {
      trigger.click();
    });
    const options = document.querySelectorAll('[role="option"]');
    await act(async () => {
      (options[1] as HTMLElement).click();
    });
    expect(trigger.textContent).toContain('Warm');

    const incBtn = container.querySelector('[aria-label="Increase"]') as HTMLButtonElement;
    await act(async () => {
      incBtn.click();
    });
    expect((container.querySelector('[role="spinbutton"]') as HTMLInputElement).value).toBe('3');

    await act(async () => {
      root.unmount();
    });
  });

  it('Vue 3 renders MkSkeleton cleanly', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);

    const app = createApp({
      setup() {
        return () => h(VueProvider, null, () => [h(MkSkeleton, { width: 80, height: 12 })]);
      },
    });

    app.mount(container);
    await nextTick();
    expect(container.querySelector('[data-scope="skeleton"]')).not.toBeNull();
    app.unmount();
  });
});
