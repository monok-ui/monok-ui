import React, { act, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  createPinInputMachine,
  createSliderMachine,
  createToastQueueMachine,
} from '@monok-ui/core';
import {
  AiMessageBubble,
  CitationPill,
  MonokProvider,
  PinInput,
  PromptComposer,
  Slider,
  ThinkingAccordion,
  ToastViewport,
  ToolCallCard,
  useToastQueue,
} from '@monok-ui/react';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

afterEach(() => {
  document.body.innerHTML = '';
});

describe('Batch 2A core machines: ToastQueue, Slider, PinInput', () => {
  it('ToastQueue enforces maxVisible, pauses/resumes timers, and dismisses cleanly', () => {
    vi.useFakeTimers();
    const onDismiss = vi.fn();
    const q = createToastQueueMachine({ maxVisible: 2, defaultDurationMs: 1000, onDismiss });

    q.send({ type: 'ENQUEUE', toast: { id: 't1', title: 'One' } });
    q.send({ type: 'ENQUEUE', toast: { id: 't2', title: 'Two' } });
    q.send({ type: 'ENQUEUE', toast: { id: 't3', title: 'Three' } });
    expect(q.getSnapshot().items.map((i) => i.id)).toEqual(['t3', 't2']);

    q.send({ type: 'PAUSE' });
    vi.advanceTimersByTime(1500);
    expect(q.getSnapshot().count).toBe(2);

    q.send({ type: 'RESUME' });
    vi.advanceTimersByTime(1000);
    expect(q.getSnapshot().count).toBe(0);
    expect(onDismiss).toHaveBeenCalledTimes(2);
    q.destroy();
    vi.useRealTimers();
  });

  it('Slider clamps, steps with Shift large increment, and honors bounds', () => {
    const onChange = vi.fn();
    const slider = createSliderMachine({ min: 0, max: 100, step: 5, defaultValue: 20, onValueChange: onChange });
    slider.send({ type: 'STEP', direction: 'inc', large: true });
    expect(slider.getSnapshot().value).toBe(70);
    slider.send({ type: 'SET_BOUND', bound: 'max' });
    expect(slider.getSnapshot().value).toBe(100);
    expect(slider.getSnapshot().ratio).toBe(1);
    slider.send({ type: 'SET', value: -20 });
    expect(slider.getSnapshot().value).toBe(0);
    slider.destroy();
  });

  it('PinInput handles char entry, paste completion, and backspace navigation', () => {
    const onComplete = vi.fn();
    const pin = createPinInputMachine({ length: 4, onComplete });
    pin.send({ type: 'SET_CHAR', index: 0, char: '1' });
    pin.send({ type: 'SET_CHAR', index: 1, char: '2' });
    expect(pin.getSnapshot().value).toBe('12');
    expect(pin.getSnapshot().complete).toBe(false);

    pin.send({ type: 'PASTE', text: '9 8 7 6' });
    expect(pin.getSnapshot().value).toBe('9876');
    expect(pin.getSnapshot().complete).toBe(true);
    expect(onComplete).toHaveBeenCalledWith('9876');

    pin.send({ type: 'BACKSPACE', index: 3 });
    expect(pin.getSnapshot().value).toBe('987');
    pin.destroy();
  });
});

describe('Batch 2A React controls & AI/Agent UI vertical', () => {
  it('renders Slider, PinInput, ToastViewport, and AI components cleanly', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);
    const onSubmit = vi.fn();

    function Harness() {
      const [prompt, setPrompt] = useState('Build FlightCard');
      const [toastSnap, toastSend] = useToastQueue({ maxVisible: 2 });
      return React.createElement(
        MonokProvider,
        { design: 'solid', preset: 'crisp', mode: 'light' },
        React.createElement(Slider, { label: 'Spring Stiffness', defaultValue: 40 }),
        React.createElement(PinInput, { length: 4, defaultValue: '12' }),
        React.createElement(
          AiMessageBubble,
          { role: 'assistant', meta: React.createElement(CitationPill, { index: 1, label: 'AGENTS.md' }) },
          React.createElement(ThinkingAccordion, { durationLabel: '0.4s' }, 'Checking invariants...'),
          React.createElement(ToolCallCard, { toolName: 'search_components', status: 'success', detail: '3 matches' })
        ),
        React.createElement(PromptComposer, {
          value: prompt,
          onValueChange: setPrompt,
          onSubmit: () => {
            onSubmit(prompt);
            toastSend({ type: 'ENQUEUE', toast: { title: 'Sent', tone: 'success' } });
          },
        }),
        React.createElement(ToastViewport, { snapshot: toastSnap, send: toastSend })
      );
    }

    await act(async () => {
      root.render(React.createElement(Harness));
    });

    const sliderThumb = container.querySelector('[role="slider"]') as HTMLElement;
    expect(sliderThumb.getAttribute('aria-valuenow')).toBe('40');
    await act(async () => {
      sliderThumb.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    });
    expect(sliderThumb.getAttribute('aria-valuenow')).toBe('41');

    const thinkingBtn = container.querySelector('[data-scope="tool-call"] button') as HTMLButtonElement;
    expect(thinkingBtn.getAttribute('aria-expanded')).toBe('false');
    await act(async () => {
      thinkingBtn.click();
    });
    expect(thinkingBtn.getAttribute('aria-expanded')).toBe('true');

    const form = container.querySelector('form') as HTMLFormElement;
    await act(async () => {
      form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    });
    expect(onSubmit).toHaveBeenCalledWith('Build FlightCard');
    expect(container.querySelector('[data-scope="toast"][data-part="item"]')).not.toBeNull();

    await act(async () => {
      root.unmount();
    });
  });
});
