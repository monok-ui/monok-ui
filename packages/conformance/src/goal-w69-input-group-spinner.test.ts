import { describe, expect, it, vi } from 'vitest';
import { createInputGroupMachine, createSpinnerMachine, parseJsonPointer, parseSemver2 } from '@monok-ui/core';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { InputGroup, Spinner } from '@monok-ui/react';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';
import { MkInputGroup, MkSpinner } from '@monok-ui/vue';

describe('Wave 69: InputGroup & delayed Spinner', () => {
  it('InputGroup manages focus, clear eligibility, disabled/readOnly guards, and controlled value', () => {
    const onValueChange = vi.fn();
    const onClear = vi.fn();
    const m = createInputGroupMachine({ defaultValue: 'api', clearable: true, onValueChange, onClear });
    expect(m.getSnapshot().showClear).toBe(true);
    m.send({ type: 'FOCUS' });
    expect(m.getSnapshot().focused).toBe(true);
    m.send({ type: 'CLEAR' });
    expect(m.getSnapshot().value).toBe('');
    expect(m.getSnapshot().showClear).toBe(false);
    expect(onClear).toHaveBeenCalledTimes(1);
    expect(onValueChange).toHaveBeenCalledWith('');

    m.replaceProps({ disabled: true, clearable: true, defaultValue: 'locked' });
    m.send({ type: 'FOCUS' });
    expect(m.getSnapshot().focused).toBe(false);
    m.send({ type: 'SET_VALUE', value: 'hacked' });
    expect(m.getSnapshot().value).toBe('');

    m.replaceProps({ value: 'controlled', clearable: true });
    expect(m.getSnapshot().value).toBe('controlled');
    expect(m.getSnapshot().showClear).toBe(true);
  });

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

  it('renders SSR-safe React and Vue markup for InputGroup and Spinner', async () => {
    const reactHtml = renderToStaticMarkup(
      React.createElement(
        React.Fragment,
        null,
        React.createElement(InputGroup, { defaultValue: 'monok', clearable: true, prefix: 'https://', 'aria-label': 'Domain' }),
        React.createElement(Spinner, { loading: true, label: 'Loading data' }),
      ),
    );
    expect(reactHtml).toContain('data-scope="input-group"');
    expect(reactHtml).toContain('https://');
    expect(reactHtml).toContain('role="status"');
    expect(reactHtml).toContain('Loading data');

    const vueHtml = await renderToString(
      createSSRApp({
        render: () =>
          h('div', [
            h(MkInputGroup, { defaultValue: 'monok', clearable: true }, { prefix: () => 'https://' }),
            h(MkSpinner, { loading: true, label: 'Loading data' }),
          ]),
      }),
    );
    expect(vueHtml).toContain('data-scope="input-group"');
    expect(vueHtml).toContain('role="status"');
  });

  it('MUI-P-356 regression: rejects empty SemVer build IDs and invalid RFC 6901 ~ escapes', () => {
    expect(parseSemver2('1.2.3+build..1')).toBeNull();
    expect(parseSemver2('1.2.3+build.')).toBeNull();
    expect(parseSemver2('1.2.3+.build')).toBeNull();
    expect(parseSemver2('1.2.3+build.1')?.build).toBe('build.1');

    expect(parseJsonPointer('/a~2b')).toBeNull();
    expect(parseJsonPointer('/trail~')).toBeNull();
    expect(parseJsonPointer('/a~1b/~01')).toEqual(['a/b', '~1']);
  });
});
