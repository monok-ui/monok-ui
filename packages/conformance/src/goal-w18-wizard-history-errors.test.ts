import '@angular/compiler';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';
import { describe, expect, it, vi } from 'vitest';
import { createHistoryMachine, createWizardMachine } from '@monok-ui/core';
import { focusFieldById, focusFirstInvalidField } from '@monok-ui/dom';
import { MkErrorSummary } from '@monok-ui/react';
import { MkErrorSummary as MkVueErrorSummary } from '@monok-ui/vue';
import { MkErrorSummaryComponent } from '@monok-ui/angular';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe('Wave 18: Wizard, History stack & GOV.UK ErrorSummary', () => {
  it('createWizardMachine gates NEXT via validateStep, skips disabled steps, and respects linear jumps', () => {
    let emailValid = false;
    const onStepChange = vi.fn();
    const onComplete = vi.fn();

    const m = createWizardMachine({
      steps: [
        { id: 'account', label: 'Account' },
        { id: 'skipped', label: 'Legacy', disabled: true },
        { id: 'billing', label: 'Billing' },
      ],
      linear: true,
      validateStep: (stepId) => (stepId === 'account' && !emailValid ? 'Email required' : null),
      onStepChange,
      onComplete,
    });

    // Cannot jump ahead in linear mode before completing Account
    m.send({ type: 'JUMP', index: 2 });
    expect(m.getSnapshot().currentIndex).toBe(0);

    // Blocked NEXT sets error state
    m.send({ type: 'NEXT' });
    expect(m.getSnapshot().currentIndex).toBe(0);
    expect(m.getSnapshot().steps[0]?.status).toBe('error');
    expect(m.getSnapshot().steps[0]?.error).toBe('Email required');

    // Fixing validation advances past disabled step 1 directly to Billing (index 2)
    emailValid = true;
    m.send({ type: 'NEXT' });
    expect(m.getSnapshot().currentIndex).toBe(2);
    expect(m.getSnapshot().currentStepId).toBe('billing');
    expect(m.getSnapshot().steps[0]?.status).toBe('completed');
    expect(onStepChange).toHaveBeenCalledWith(2, 'billing');

    // Final NEXT marks completed
    m.send({ type: 'NEXT' });
    expect(m.getSnapshot().completed).toBe(true);
    expect(m.getSnapshot().progressPercent).toBe(100);
    expect(onComplete).toHaveBeenCalledTimes(1);

    m.destroy();
  });

  it('createHistoryMachine enforces maxDepth, deduplication, undo/redo, and clears future on push', () => {
    const m = createHistoryMachine<string>({ initialValue: 'v0', maxDepth: 2 });
    m.send({ type: 'PUSH', value: 'v0' }); // duplicate ignored
    expect(m.getSnapshot().pastCount).toBe(0);

    m.send({ type: 'PUSH', value: 'v1' });
    m.send({ type: 'PUSH', value: 'v2' });
    m.send({ type: 'PUSH', value: 'v3' });
    expect(m.getSnapshot().pastCount).toBe(2); // capped at maxDepth
    expect(m.getSnapshot().present).toBe('v3');

    m.send({ type: 'UNDO' });
    expect(m.getSnapshot().present).toBe('v2');
    expect(m.getSnapshot().canRedo).toBe(true);

    m.send({ type: 'REDO' });
    expect(m.getSnapshot().present).toBe('v3');

    m.send({ type: 'UNDO' });
    m.send({ type: 'PUSH', value: 'branch' });
    expect(m.getSnapshot().canRedo).toBe(false);
    expect(m.getSnapshot().present).toBe('branch');

    m.destroy();
  });

  it('GOV.UK ErrorSummary focuses summary on mount and jumps to offending field ID across React/Vue/Angular', async () => {
    const field = document.createElement('input');
    field.id = 'email-field';
    field.setAttribute('aria-invalid', 'true');
    document.body.appendChild(field);

    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);
    const onSelect = vi.fn();

    act(() => {
      root.render(
        React.createElement(MkErrorSummary, {
          errors: [{ fieldId: 'email-field', label: 'Email', message: 'Enter a valid address' }],
          onSelectField: onSelect,
        })
      );
    });

    const summary = container.querySelector('[data-scope="error-summary"]') as HTMLDivElement;
    expect(summary.getAttribute('role')).toBe('alert');
    expect(document.activeElement).toBe(summary);

    const link = container.querySelector('[data-part="link"]') as HTMLAnchorElement;
    act(() => {
      link.click();
    });
    expect(document.activeElement).toBe(field);
    expect(onSelect).toHaveBeenCalledWith('email-field');

    // Direct DOM helper check
    summary.focus();
    expect(focusFirstInvalidField(document)).toBe(true);
    expect(document.activeElement).toBe(field);
    expect(focusFieldById('missing-id', document)).toBe(false);

    // Vue SSR parity
    const vueHtml = await renderToString(
      createSSRApp({
        render() {
          return h(MkVueErrorSummary, {
            errors: [{ fieldId: 'email-field', message: 'Required' }],
          });
        },
      })
    );
    expect(vueHtml).toContain('role="alert"');
    expect(vueHtml).toContain('#email-field');

    // Angular standalone parity
    const ng = new MkErrorSummaryComponent();
    ng.errors = [{ fieldId: 'email-field', label: 'Email', message: 'Invalid' }];
    expect(ng.validErrors).toHaveLength(1);

    act(() => root.unmount());
    container.remove();
    field.remove();
  });
});
