import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { createApp, h, nextTick, ref } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  createHoldToConfirmMachine,
  createNumberInputMachine,
  createSelectMachine,
} from '@monok-ui/core';
import {
  HoldToConfirm as ReactHoldToConfirm,
  MonokProvider as ReactProvider,
  NumberInput as ReactNumberInput,
  Select as ReactSelect,
} from '@monok-ui/react';
import {
  MkAiMessageBubble,
  MkCitationPill,
  MkKbd,
  MkLivePill,
  MkPromptComposer,
  MkSegmentedControl,
  MkSkeleton,
  MkThinkingAccordion,
  MkToolCallCard,
  MonokProvider as VueProvider,
} from '@monok-ui/vue';
import {
  HoldToConfirm as RnHoldToConfirm,
  LivePill as RnLivePill,
  MonokNativeProvider,
  SegmentedControl as RnSegmentedControl,
  ToolCallCard as RnToolCallCard,
} from '@monok-ui/react-native';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

afterEach(() => {
  document.body.innerHTML = '';
});

describe('Batch 4A core machines: Select, NumberInput, HoldToConfirm', () => {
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

  it('NumberInputMachine enforces min/max/precision clamping', () => {
    const num = createNumberInputMachine({ defaultValue: 1, min: 0, max: 3, step: 0.5, precision: 1 });
    expect(num.getSnapshot().formattedValue).toBe('1.0');
    num.send({ type: 'INCREMENT', large: true });
    expect(num.getSnapshot().value).toBe(3);
    expect(num.getSnapshot().canIncrement).toBe(false);
    num.send({ type: 'DECREMENT' });
    expect(num.getSnapshot().formattedValue).toBe('2.5');
    num.destroy();
  });

  it('HoldToConfirmMachine cancels on early release and confirms after full hold duration', () => {
    vi.useFakeTimers();
    const onConfirm = vi.fn();
    const onCancel = vi.fn();
    const hold = createHoldToConfirmMachine({
      holdDurationMs: 600,
      resetAfterMs: 400,
      onConfirm,
      onCancel,
    });

    // Early release cancels
    hold.send({ type: 'HOLD_START' });
    vi.advanceTimersByTime(300);
    hold.send({ type: 'HOLD_END' });
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onConfirm).not.toHaveBeenCalled();

    // Full hold confirms then auto-resets
    hold.send({ type: 'HOLD_START' });
    vi.advanceTimersByTime(600);
    expect(hold.getSnapshot().status).toBe('confirmed');
    expect(onConfirm).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(400);
    expect(hold.getSnapshot().status).toBe('idle');
    hold.destroy();
    vi.useRealTimers();
  });
});

describe('Batch 4A React, Vue & RN parity', () => {
  it('React renders Select, NumberInput, and HoldToConfirm cleanly', async () => {
    vi.useFakeTimers();
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);
    const onConfirm = vi.fn();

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
          React.createElement(ReactNumberInput, { defaultValue: 2, min: 0, max: 5 }),
          React.createElement(ReactHoldToConfirm, { holdDurationMs: 500, onConfirm }, 'Hold to Pay')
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

    const holdBtn = container.querySelector('[data-scope="hold-confirm"]') as HTMLButtonElement;
    await act(async () => {
      holdBtn.dispatchEvent(new Event('pointerdown', { bubbles: true }));
      vi.advanceTimersByTime(500);
    });
    expect(onConfirm).toHaveBeenCalledTimes(1);

    await act(async () => {
      root.unmount();
    });
    vi.useRealTimers();
  });

  it('Vue 3 renders AI/Agent UI & SaaS widgets cleanly', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const prompt = ref('Hello');
    const seg = ref('solid');
    const submitted = vi.fn();

    const app = createApp({
      setup() {
        return () =>
          h(VueProvider, null, () => [
            h(MkLivePill, { label: 'Live' }),
            h(MkKbd, null, () => '⌘K'),
            h(MkSkeleton, { width: 80, height: 12 }),
            h(MkSegmentedControl, {
              modelValue: seg.value,
              'onUpdate:modelValue': (v: string) => {
                seg.value = v;
              },
              items: [
                { value: 'solid', label: 'Solid' },
                { value: 'glass', label: 'Glass' },
              ],
            }),
            h(MkAiMessageBubble, { role: 'assistant' }, {
              default: () => [
                h(MkThinkingAccordion, { durationLabel: '0.3s' }, () => 'Thinking'),
                h(MkToolCallCard, { toolName: 'plan_install', status: 'success' }),
              ],
              meta: () => h(MkCitationPill, { index: 1, label: 'AGENTS.md' }),
            }),
            h(MkPromptComposer, {
              modelValue: prompt.value,
              'onUpdate:modelValue': (v: string) => {
                prompt.value = v;
              },
              onSubmit: submitted,
            }),
          ]);
      },
    });

    app.mount(container);
    await nextTick();
    expect(container.querySelector('[data-scope="live-pill"]')?.textContent).toContain('Live');
    (container.querySelectorAll('[role="radio"]')[1] as HTMLButtonElement).click();
    await nextTick();
    expect(seg.value).toBe('glass');
    app.unmount();
  });

  it('React Native renders LivePill, SegmentedControl, ToolCallCard, and HoldToConfirm', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    await act(async () => {
      root.render(
        React.createElement(
          MonokNativeProvider,
          { preset: 'matte', mode: 'dark' },
          React.createElement(RnLivePill, { label: 'Gate B12' }),
          React.createElement(RnSegmentedControl, {
            defaultValue: 'all',
            items: [
              { value: 'all', label: 'All' },
              { value: 'live', label: 'Live' },
            ],
          }),
          React.createElement(RnToolCallCard, {
            toolName: 'search_components',
            status: 'running',
            detail: 'Querying registry...',
          }),
          React.createElement(RnHoldToConfirm, { label: 'Hold to Check In' })
        )
      );
    });

    expect(container.querySelector('[data-scope="live-pill"]')).not.toBeNull();
    expect(container.querySelector('[data-scope="tool-call"]')).not.toBeNull();
    expect(container.querySelector('[data-scope="hold-confirm"]')).not.toBeNull();

    await act(async () => {
      root.unmount();
    });
  });
});
