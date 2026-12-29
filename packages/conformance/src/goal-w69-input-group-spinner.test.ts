import { describe, expect, it, vi } from 'vitest';
import { createSpinnerMachine } from '@monok-ui/core';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Spinner } from '@monok-ui/react';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';
import { MkSpinner } from '@monok-ui/vue';

describe('Wave 69: InputGroup & delayed Spinner', () => {

  it('Spinner suppresses flashes via cancellable delayMs timer and exposes polite role="status"', () => {
    vi.useFakeTimers();
    try {
      const m = createSpinnerMachine({ loading: true, delayMs: 200, label: 'Syncing' });
      expect(m.getSnapshot().visible).toBe(false);
      expect(m.getSnapshot().phase).toBe('waiting');
      expect(m.getSnapshot().role).toBeUndefined();

      vi.advanceTimersByTime(199);
      expect(m.getSnapshot().visible).toBe(false);
      vi.advanceTimersByTime(1);
      expect(m.getSnapshot().visible).toBe(true);
      expect(m.getSnapshot().role).toBe('status');
      expect(m.getSnapshot().ariaLive).toBe('polite');
      expect(m.getSnapshot().label).toBe('Syncing');

      // Cancel mid-wait does not flash later
      const m2 = createSpinnerMachine({ loading: true, delayMs: 150 });
      vi.advanceTimersByTime(50);
      m2.replaceProps({ loading: false, delayMs: 150 });
      vi.advanceTimersByTime(500);
      expect(m2.getSnapshot().visible).toBe(false);
      expect(m2.getSnapshot().phase).toBe('idle');
    } finally {
      vi.useRealTimers();
    }
  });

  it('renders SSR-safe React and Vue markup for Spinner', async () => {
    const reactHtml = renderToStaticMarkup(
      React.createElement(
        React.Fragment,
        null,
        React.createElement(Spinner, { label: 'Loading data' }),
      ),
    );
    expect(reactHtml).toContain('role="status"');
    expect(reactHtml).toContain('Loading data');

    const vueHtml = await renderToString(
      createSSRApp({
        render: () =>
          h('div', [
            h(MkSpinner, { label: 'Loading data' }),
          ]),
      }),
    );
    expect(vueHtml).toContain('role="status"');
  });
});
