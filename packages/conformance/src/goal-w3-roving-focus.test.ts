import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it } from 'vitest';
import { Accordion, MonokProvider, SegmentedControl, Tabs } from '@monok-ui/react';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

afterEach(() => {
  document.body.innerHTML = '';
});

describe('MUI-P-012: real DOM roving focus sync', () => {
  it('moves activeElement across Tabs triggers on ArrowRight/End/Home without stealing mount focus', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    await act(async () => {
      root.render(
        React.createElement(
          MonokProvider,
          null,
          React.createElement(Tabs, {
            defaultValue: 'a',
            activationMode: 'manual',
            items: [
              { value: 'a', label: 'Tab A', content: 'Panel A' },
              { value: 'b', label: 'Tab B', content: 'Panel B' },
              { value: 'c', label: 'Tab C', content: 'Panel C' },
            ],
          })
        )
      );
    });

    // Must not steal focus on initial mount
    expect(document.activeElement).toBe(document.body);

    const tabs = Array.from(container.querySelectorAll('[role="tab"]')) as HTMLButtonElement[];
    await act(async () => {
      tabs[0]!.focus();
      tabs[0]!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
    });
    expect(document.activeElement).toBe(tabs[1]);

    await act(async () => {
      tabs[1]!.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true, cancelable: true }));
    });
    expect(document.activeElement).toBe(tabs[2]);

    await act(async () => {
      tabs[2]!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true, cancelable: true }));
    });
    expect(document.activeElement).toBe(tabs[0]);

    await act(async () => {
      root.unmount();
    });
  });

  it('moves activeElement across Accordion triggers on ArrowDown/End/Home', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    await act(async () => {
      root.render(
        React.createElement(
          MonokProvider,
          null,
          React.createElement(Accordion, {
            items: [
              { value: 'one', title: 'One', content: 'Content 1' },
              { value: 'two', title: 'Two', content: 'Content 2' },
              { value: 'three', title: 'Three', content: 'Content 3' },
            ],
          })
        )
      );
    });

    const triggers = Array.from(
      container.querySelectorAll('[data-scope="accordion"][data-part="trigger"]')
    ) as HTMLButtonElement[];

    await act(async () => {
      triggers[0]!.focus();
      triggers[0]!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true }));
    });
    expect(document.activeElement).toBe(triggers[1]);

    await act(async () => {
      triggers[1]!.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true, cancelable: true }));
    });
    expect(document.activeElement).toBe(triggers[2]);

    await act(async () => {
      triggers[2]!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true, cancelable: true }));
    });
    expect(document.activeElement).toBe(triggers[0]);

    await act(async () => {
      root.unmount();
    });
  });

  it('moves activeElement across SegmentedControl options on ArrowRight/End/Home', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    await act(async () => {
      root.render(
        React.createElement(
          MonokProvider,
          null,
          React.createElement(SegmentedControl, {
            defaultValue: 'crisp',
            items: [
              { value: 'crisp', label: 'Crisp' },
              { value: 'matte', label: 'Matte' },
              { value: 'warm', label: 'Warm' },
            ],
          })
        )
      );
    });

    const radios = Array.from(container.querySelectorAll('[role="radio"]')) as HTMLButtonElement[];
    await act(async () => {
      radios[0]!.focus();
      radios[0]!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
    });
    expect(document.activeElement).toBe(radios[1]);
    expect(radios[1]!.getAttribute('aria-checked')).toBe('true');

    await act(async () => {
      radios[1]!.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true, cancelable: true }));
    });
    expect(document.activeElement).toBe(radios[2]);

    await act(async () => {
      radios[2]!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true, cancelable: true }));
    });
    expect(document.activeElement).toBe(radios[0]);

    await act(async () => {
      root.unmount();
    });
  });
});
