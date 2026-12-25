import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { describe, expect, it, vi } from 'vitest';
import { classifyBreakpoint, shouldTriggerInfiniteLoad } from '@monok-ui/core';
import { copyTextToClipboard, watchMediaQuery } from '@monok-ui/dom';
import { useMediaQuery } from '@monok-ui/react';
import {
  MonokNativeProvider,
  setRnPrimitives,
  Wizard,
  type RnPrimitives,
} from '@monok-ui/react-native';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe('Wave 20: viewport helpers, SSR-safe media/clipboard hooks & RN Wizard', () => {
  it('classifyBreakpoint and shouldTriggerInfiniteLoad handle boundaries deterministically', () => {
    expect(classifyBreakpoint(320)).toBe('xs');
    expect(classifyBreakpoint(640)).toBe('sm');
    expect(classifyBreakpoint(800)).toBe('md');
    expect(classifyBreakpoint(1024)).toBe('lg');
    expect(classifyBreakpoint(1440)).toBe('xl');
    expect(classifyBreakpoint(-10)).toBe('xs');

    expect(
      shouldTriggerInfiniteLoad({ scrollTop: 0, clientHeight: 500, scrollHeight: 400 })
    ).toBe(false);
    expect(
      shouldTriggerInfiniteLoad({ scrollTop: 400, clientHeight: 500, scrollHeight: 1000, thresholdPx: 120 })
    ).toBe(true);
    expect(
      shouldTriggerInfiniteLoad({ scrollTop: 200, clientHeight: 500, scrollHeight: 1000, thresholdPx: 120 })
    ).toBe(false);
  });

  it('watchMediaQuery falls back cleanly when matchMedia is absent and copyTextToClipboard tolerates missing APIs', async () => {
    const origMatchMedia = window.matchMedia;
    Object.defineProperty(window, 'matchMedia', { value: undefined, configurable: true });
    const onChange = vi.fn();
    const unsub = watchMediaQuery('(prefers-reduced-motion: reduce)', onChange, true);
    expect(onChange).toHaveBeenCalledWith(true);
    unsub();
    Object.defineProperty(window, 'matchMedia', { value: origMatchMedia, configurable: true });

    const copied = await copyTextToClipboard('monok-test');
    expect(typeof copied).toBe('boolean');
  });

  it('React useMediaQuery starts from defaultMatch and updates safely on matchMedia change', () => {
    const listeners = new Set<(e: MediaQueryListEvent) => void>();
    const origMatchMedia = window.matchMedia;
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      value: () => ({
        matches: true,
        addEventListener: (_t: string, cb: (e: MediaQueryListEvent) => void) => listeners.add(cb),
        removeEventListener: (_t: string, cb: (e: MediaQueryListEvent) => void) => listeners.delete(cb),
      }),
    });

    function Probe() {
      const reduced = useMediaQuery('(prefers-reduced-motion: reduce)', false);
      return React.createElement('span', { 'data-reduced': String(reduced) });
    }

    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);
    act(() => {
      root.render(React.createElement(Probe));
    });
    expect(container.querySelector('span')?.getAttribute('data-reduced')).toBe('true');

    act(() => {
      for (const cb of listeners) cb({ matches: false } as MediaQueryListEvent);
    });
    expect(container.querySelector('span')?.getAttribute('data-reduced')).toBe('false');

    act(() => root.unmount());
    expect(listeners.size).toBe(0);
    container.remove();
    Object.defineProperty(window, 'matchMedia', { value: origMatchMedia, configurable: true });
  });

  it('React Native Wizard steps forward/back with haptics', () => {
    const mock: RnPrimitives = {
      View: ({ children, style: _s, ...rest }: any) => React.createElement('div', rest, children),
      Text: ({ children, style: _s, ...rest }: any) => React.createElement('span', rest, children),
      Pressable: ({ children, onPress, disabled, ...rest }: any) =>
        React.createElement('button', { ...rest, type: 'button', disabled, onClick: onPress }, children),
      BackHandler: { addEventListener: () => ({ remove: () => {} }) },
      Platform: { OS: 'ios' },
    };
    setRnPrimitives(mock);
    const impactLight = vi.fn();
    const selection = vi.fn();
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    act(() => {
      root.render(
        React.createElement(
          MonokNativeProvider,
          { haptics: { impactLight, selection } as any },
          React.createElement(Wizard, {
            steps: [
              { id: 'one', label: 'Step 1' },
              { id: 'two', label: 'Step 2' },
            ],
          })
        )
      );
    });

    const buttons = Array.from(container.querySelectorAll('button'));
    const nextBtn = buttons.find((b) => b.textContent === 'Next')!;
    act(() => {
      nextBtn.click();
    });
    expect(impactLight).toHaveBeenCalledTimes(1);
    expect(container.querySelector('[data-part="step"][data-status="completed"]')?.textContent).toBe('Step 1');
    expect(container.querySelector('[data-part="step"][data-status="active"]')?.textContent).toBe('Step 2');

    act(() => root.unmount());
    container.remove();
    setRnPrimitives(null);
  });
});
