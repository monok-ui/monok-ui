import { describe, expect, it, vi } from 'vitest';
import {
  createNumberFieldMachine,
  negotiateLanguage,
  parseAcceptLanguage,
  parseLocalizedNumber,
} from '@monok-ui/core';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { AcceptLanguageBadge, NumberField } from '@monok-ui/react';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';
import { MkAcceptLanguageBadge, MkNumberField } from '@monok-ui/vue';

describe('Wave 72: NumberField (textbox + precision rounding) & RFC 9110 Accept-Language', () => {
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

  it('negotiates RFC 9110 Accept-Language weights, q=0 exclusions, and prefix fallback', () => {
    const parsed = parseAcceptLanguage('fr-CH, fr;q=0.9, en;q=0.8, *;q=0.5');
    expect(parsed[0]).toEqual({ tag: 'fr-ch', quality: 1 });
    expect(parsed[parsed.length - 1]).toEqual({ tag: '*', quality: 0.5 });
    expect(negotiateLanguage('zh-CN,zh;q=0.9,en;q=0.8', ['en', 'zh-Hans'])).toBe('zh-Hans');
    expect(negotiateLanguage('en;q=0, *;q=0.5', ['en', 'ar'])).toBe('ar');
    expect(negotiateLanguage('en;q=0, *;q=0', ['en'])).toBeNull();
    expect(negotiateLanguage('bad;q=1.5, de;q=0.4', ['en', 'de'])).toBe('de');
    expect(negotiateLanguage('ja-JP', ['en', 'fr'], 'en')).toBe('en');
    // MUI-P-401 regression guards (reported by Helium Wave 56 MUI-H-180)
    expect(negotiateLanguage('*, zh-Hant;q=0', ['zh-Hant-TW', 'en'])).toBe('en');
    expect(parseAcceptLanguage('fr;q=0.9;q=0.1')).toEqual([]);
    expect(negotiateLanguage('de, fr', ['fr', 'de'])).toBe('de');
  });

  it('renders SSR-safe React and Vue markup for NumberField and AcceptLanguageBadge', async () => {
    const reactHtml = renderToStaticMarkup(
      React.createElement(
        React.Fragment,
        null,
        React.createElement(NumberField, { label: 'Quantity', defaultValue: 3, min: 1, max: 10 }),
        React.createElement(AcceptLanguageBadge, { header: 'ar-SA,en;q=0.5', supported: ['en', 'ar'] }),
      ),
    );
    expect(reactHtml).toContain('role="textbox"');
    expect(reactHtml).toContain('inputMode="numeric"');
    expect(reactHtml).toContain('aria-valuenow="3"');
    expect(reactHtml).toContain('data-matched="true"');
    expect(reactHtml).toContain('>ar<');

    const vueHtml = await renderToString(
      createSSRApp({
        render: () =>
          h('div', [
            h(MkNumberField, { label: 'Price', defaultValue: 1.5, step: 0.5 }),
            h(MkAcceptLanguageBadge, { header: 'ja-JP', supported: ['en', 'fr'] }),
          ]),
      }),
    );
    expect(vueHtml).toContain('role="textbox"');
    expect(vueHtml).toContain('inputmode="decimal"');
    expect(vueHtml).toContain('data-matched="false"');
  });
});
