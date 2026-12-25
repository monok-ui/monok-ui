import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';
import { describe, expect, it } from 'vitest';
import { createTimeFieldMachine, getCalloutSemantics } from '@monok-ui/core';
import { Callout, DataList, TimeField } from '@monok-ui/react';
import { MkCallout, MkDataList, MkTimeField } from '@monok-ui/vue';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe('Wave 32: segmented TimeField, Callout & semantic DataList', () => {
  it('supports RTL segment navigation, spin wrap-around, and two-digit entry in TimeField', () => {
    const tf = createTimeFieldMachine({
      defaultValue: '23:59',
      includeSeconds: true,
      direction: 'rtl',
    });
    expect(tf.getSnapshot().value).toBe('23:59:00');
    tf.send({ type: 'KEY', key: 'ArrowUp' }); // wraps 23 -> 00
    expect(tf.getSnapshot().hour).toBe(0);

    // RTL: ArrowLeft advances from hour -> minute
    tf.send({ type: 'KEY', key: 'ArrowLeft' });
    expect(tf.getSnapshot().activeSegment).toBe('minute');
    tf.send({ type: 'KEY', key: 'ArrowDown' });
    expect(tf.getSnapshot().minute).toBe(58);

    // Direct digit entry: '4' then '5' -> 45
    tf.send({ type: 'KEY', key: '4' });
    tf.send({ type: 'KEY', key: '5' });
    expect(tf.getSnapshot().minute).toBe(45);
    expect(tf.getSnapshot().value).toBe('00:45:00');
    tf.destroy();
  });

  it('maps Callout tones to correct ARIA role and live politeness', () => {
    expect(getCalloutSemantics('danger')).toEqual({ tone: 'danger', role: 'alert', ariaLive: 'assertive' });
    expect(getCalloutSemantics('warning')).toEqual({ tone: 'warning', role: 'alert', ariaLive: 'polite' });
    expect(getCalloutSemantics('info')).toEqual({ tone: 'info', role: 'status', ariaLive: 'polite' });
  });

  it('renders React DOM and Vue SSR cleanly', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    act(() => {
      root.render(
        React.createElement(
          React.Fragment,
          null,
          React.createElement(Callout, { tone: 'danger', title: 'Action required', children: 'Quota exceeded.' }),
          React.createElement(DataList, {
            items: [{ id: 'ver', label: 'Version', value: '0.2.0' }],
          }),
          React.createElement(TimeField, { defaultValue: '14:30' })
        )
      );
    });

    expect(container.querySelector('[role="alert"]')?.getAttribute('aria-live')).toBe('assertive');
    expect(container.querySelector('dl dt')?.textContent).toBe('Version');
    expect(container.querySelector('[data-scope="time-field"]')?.getAttribute('data-value')).toBe('14:30');

    const vueHtml = await renderToString(
      createSSRApp({
        render() {
          return h('div', [
            h(MkCallout, { tone: 'warning', title: 'Heads up' }, { default: () => 'Read-only' }),
            h(MkDataList, { items: [{ id: 'k', label: 'License', value: 'MIT' }] }),
            h(MkTimeField, { defaultValue: '08:15' }),
          ]);
        },
      })
    );
    expect(vueHtml).toContain('role="alert"');
    expect(vueHtml).toContain('License');
    expect(vueHtml).toContain('08:15');

    act(() => root.unmount());
    container.remove();
  });
});
