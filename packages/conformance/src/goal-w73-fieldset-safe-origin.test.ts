import { describe, expect, it } from 'vitest';
import { createFieldsetMachine } from '@monok-ui/core';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { FieldsetGroup } from '@monok-ui/react';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';
import { MkFieldsetGroup } from '@monok-ui/vue';

describe('Wave 73: Fieldset grouping', () => {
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

  it('renders SSR-safe React and Vue markup for Fieldset', async () => {
    const reactHtml = renderToStaticMarkup(
      React.createElement(
        FieldsetGroup,
        { legend: 'Billing address', description: 'Used on invoices', invalid: true, errorMessage: 'Required' },
        React.createElement('input', { type: 'text' }),
      ),
    );
    expect(reactHtml).toContain('role="group"');
    expect(reactHtml).toContain('aria-invalid="true"');
    expect(reactHtml).toContain('role="alert"');

    const vueHtml = await renderToString(
      createSSRApp({
        render: () => h(MkFieldsetGroup, { legend: 'Security', required: true }, { default: () => h('input') }),
      }),
    );
    expect(vueHtml).toContain('role="group"');
  });
});
