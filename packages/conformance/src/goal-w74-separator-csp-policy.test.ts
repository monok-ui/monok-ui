import { describe, expect, it } from 'vitest';
import {
  auditCspPolicy,
  parseCspPolicy,
  resolveSeparatorSemantics,
} from '@monok-ui/core';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { CspAuditBadge, Separator } from '@monok-ui/react';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';
import { MkCspAuditBadge, MkSeparator } from '@monok-ui/vue';

describe('Wave 74: Separator WAI-ARIA & W3C CSP Level 3 auditor', () => {
  it('omits aria-orientation when decorative and emits semantic role=separator otherwise', () => {
    expect(resolveSeparatorSemantics()).toEqual({
      role: 'separator',
      orientation: 'horizontal',
      decorative: false,
      ariaOrientation: 'horizontal',
    });
    expect(resolveSeparatorSemantics({ orientation: 'vertical', decorative: true })).toEqual({
      role: 'none',
      orientation: 'vertical',
      decorative: true,
      ariaOrientation: undefined,
    });
  });

  it('parses CSP directives respecting first-wins duplicates and flags unsafe sources', () => {
    const parsed = parseCspPolicy("default-src 'self'; script-src 'nonce-xyz'; default-src 'none'");
    expect(parsed).toEqual([
      { name: 'default-src', values: ["'self'"] },
      { name: 'script-src', values: ["'nonce-xyz'"] },
    ]);
    expect(auditCspPolicy("default-src 'self'; script-src 'nonce-xyz' 'strict-dynamic'").isStrictSafe).toBe(true);
    const unsafe = auditCspPolicy("default-src 'self'; script-src 'unsafe-inline' 'unsafe-eval' * data:; default-src 'none'");
    expect(unsafe.isStrictSafe).toBe(false);
    expect(unsafe.findings.map((f) => f.code)).toEqual([
      'duplicate-directive',
      'unsafe-inline-script',
      'unsafe-eval-script',
      'wildcard-script',
      'data-script',
    ]);
    expect(auditCspPolicy("default-src 'self'\r\nX-Evil: 1").isStrictSafe).toBe(false);
  });

  it('renders SSR-safe React and Vue markup for Separator and CspAuditBadge', async () => {
    const reactHtml = renderToStaticMarkup(
      React.createElement(
        React.Fragment,
        null,
        React.createElement(Separator, { orientation: 'vertical' }),
        React.createElement(Separator, { decorative: true }),
        React.createElement(CspAuditBadge, { policy: "default-src 'self'" }),
      ),
    );
    expect(reactHtml).toContain('role="separator"');
    expect(reactHtml).toContain('aria-orientation="vertical"');
    expect(reactHtml).toContain('role="none"');
    expect(reactHtml).toContain('data-safe="true"');

    const vueHtml = await renderToString(
      createSSRApp({
        render: () =>
          h('div', [
            h(MkSeparator, { orientation: 'horizontal' }),
            h(MkCspAuditBadge, { policy: "script-src 'unsafe-inline'" }),
          ]),
      }),
    );
    expect(vueHtml).toContain('role="separator"');
    expect(vueHtml).toContain('data-safe="false"');
  });
});
