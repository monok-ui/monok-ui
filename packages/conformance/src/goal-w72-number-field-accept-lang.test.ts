import { describe, expect, it, vi } from 'vitest';
import { createNumberFieldMachine, parseLocalizedNumber } from '@monok-ui/core';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { NumberField } from '@monok-ui/react';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';
import { MkNumberField } from '@monok-ui/vue';

describe('Wave 72: NumberField (textbox + precision rounding)', () => {
  it('parses localized numbers, eliminates IEEE-754 step drift, and clamps min/max', () => {
    expect(parseLocalizedNumber('1,234.50')).toBe(1234.5);
    expect(parseLocalizedNumber('1.234,50', { decimalSeparator: ',', groupSeparator: '.' })).toBe(1234.5);
    expect(parseLocalizedNumber('\u221242')).toBe(-42);
    expect(parseLocalizedNumber('abc')).toBeNull();

    const onValueChange = vi.fn();
    const m = createNumberFieldMachine({ defaultValue: 0.1, step: 0.2, min: 0, max: 1, onValueChange });
    expect(m.getSnapshot().role).toBe('textbox');
    expect(m.getSnapshot().inputMode).toBe('decimal');
    m.send({ type: 'INCREMENT' });
    expect(m.getSnapshot().value).toBe(0.2); // next grid point above 0.1
    m.send({ type: 'INCREMENT' });
    expect(m.getSnapshot().value).toBe(0.4);
    m.send({ type: 'DECREMENT' });
    expect(m.getSnapshot().value).toBe(0.2);
    m.send({ type: 'SET_MAX' });
    expect(m.getSnapshot().value).toBe(1);
    expect(m.getSnapshot().canIncrement).toBe(false);
    expect(onValueChange).toHaveBeenCalledTimes(4);

    m.send({ type: 'SET_INPUT', raw: '0,6' });
    m.replaceProps({ step: 0.2, min: 0, max: 1, decimalSeparator: ',' });
    m.send({ type: 'COMMIT' });
    expect(m.getSnapshot().value).toBe(0.6);
    expect(m.getSnapshot().inputValue).toBe('0,6');
  });

  it('renders SSR-safe React and Vue markup for NumberField', async () => {
    const reactHtml = renderToStaticMarkup(
      React.createElement(NumberField, { label: 'Quantity', defaultValue: 3, min: 1, max: 10 }),
    );
    expect(reactHtml).toContain('role="textbox"');
    expect(reactHtml).toContain('inputMode="numeric"');
    expect(reactHtml).toContain('aria-valuenow="3"');

    const vueHtml = await renderToString(
      createSSRApp({
        render: () => h(MkNumberField, { label: 'Price', defaultValue: 1.5, step: 0.5 }),
      }),
    );
    expect(vueHtml).toContain('role="textbox"');
    expect(vueHtml).toContain('inputmode="decimal"');
  });
});
