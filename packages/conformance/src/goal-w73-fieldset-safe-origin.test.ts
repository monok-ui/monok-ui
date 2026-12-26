import { describe, expect, it } from 'vitest';
import {
  createFieldsetMachine,
  isAllowedOrigin,
  parseSafeOrigin,
} from '@monok-ui/core';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { FieldsetGroup, OriginTrustBadge } from '@monok-ui/react';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';
import { MkFieldsetGroup, MkOriginTrustBadge } from '@monok-ui/vue';

describe('Wave 73: Fieldset grouping & W3C Safe Origin matcher', () => {
  it('propagates disabled, required, invalid, and aria-describedby deterministically', () => {
    const m = createFieldsetMachine({
      legendId: 'lg-1',
      descriptionId: 'ds-1',
      errorId: 'er-1',
      required: true,
    });
    expect(m.getSnapshot().role).toBe('group');
    expect(m.getSnapshot().ariaLabelledBy).toBe('lg-1');
    expect(m.getSnapshot().ariaDescribedBy).toBe('ds-1');
    expect(m.getSnapshot().ariaInvalid).toBeUndefined();

    m.replaceProps({
      legendId: 'lg-1',
      descriptionId: 'ds-1',
      errorId: 'er-1',
      invalid: true,
      disabled: true,
    });
    expect(m.getSnapshot().ariaDescribedBy).toBe('ds-1 er-1');
    expect(m.getSnapshot().ariaInvalid).toBe('true');
    expect(m.getSnapshot().ariaDisabled).toBe('true');
    expect(m.getSnapshot().required).toBe(false);
  });

  it('normalizes default ports, case, and IPv6 while blocking prefix spoofs and opaque null origins', () => {
    expect(parseSafeOrigin('HTTPS://Example.COM:443')).toEqual({
      scheme: 'https',
      host: 'example.com',
      port: null,
      canonical: 'https://example.com',
    });
    expect(parseSafeOrigin('http://localhost:80')?.canonical).toBe('http://localhost');
    expect(parseSafeOrigin('https://[::1]:8443')?.canonical).toBe('https://[::1]:8443');
    expect(parseSafeOrigin('null')).toBeNull();
    expect(parseSafeOrigin('https://user:pass@example.com')).toBeNull();
    expect(parseSafeOrigin('https://example.com/path')).toBeNull();
    expect(isAllowedOrigin('https://app.example.com:443', ['https://app.example.com'])).toBe(true);
    expect(isAllowedOrigin('https://app.example.com.evil.test', ['https://app.example.com'])).toBe(false);
    // MUI-P-401 regression guards (reported by Helium Wave 56 MUI-H-180)
    expect(parseSafeOrigin('https://[::::]')).toBeNull();
    expect(parseSafeOrigin('https://[1::2::3]')).toBeNull();
    expect(parseSafeOrigin('https://[1:2:3:4:5:6:7:8:9]')).toBeNull();
    expect(parseSafeOrigin('https://example.com:0443')).toBeNull();
    expect(parseSafeOrigin('https://-bad.example.com')).toBeNull();
    expect(parseSafeOrigin('https://999.999.999.999')).toBeNull();
  });

  it('renders SSR-safe React and Vue markup for Fieldset and OriginTrustBadge', async () => {
    const reactHtml = renderToStaticMarkup(
      React.createElement(
        React.Fragment,
        null,
        React.createElement(
          FieldsetGroup,
          { legend: 'Billing address', description: 'Used on invoices', invalid: true, errorMessage: 'Required' },
          React.createElement('input', { type: 'text' }),
        ),
        React.createElement(OriginTrustBadge, { origin: 'https://monok-ui.github.io', allowlist: ['https://monok-ui.github.io'] }),
      ),
    );
    expect(reactHtml).toContain('role="group"');
    expect(reactHtml).toContain('aria-invalid="true"');
    expect(reactHtml).toContain('role="alert"');
    expect(reactHtml).toContain('data-allowed="true"');

    const vueHtml = await renderToString(
      createSSRApp({
        render: () =>
          h('div', [
            h(MkFieldsetGroup, { legend: 'Security', required: true }, { default: () => h('input') }),
            h(MkOriginTrustBadge, { origin: 'https://evil.test', allowlist: ['https://monok-ui.github.io'] }),
          ]),
      }),
    );
    expect(vueHtml).toContain('role="group"');
    expect(vueHtml).toContain('data-allowed="false"');
  });
});
