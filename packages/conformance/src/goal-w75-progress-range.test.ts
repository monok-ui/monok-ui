import { describe, expect, it } from 'vitest';
import {
  parseByteRangeHeader,
  resolveProgressLabel,
} from '@monok-ui/core';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ProgressStatusBar, RangeHeaderBadge } from '@monok-ui/react';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';
import { MkProgressStatusBar, MkRangeHeaderBadge } from '@monok-ui/vue';

describe('Wave 75: ProgressStatusBar (150+ subpath milestone) & RFC 9110 Range header', () => {
  it('suppresses aria-valuenow when indeterminate and clamps determinate bounds', () => {
    const ind = resolveProgressLabel({ indeterminate: true });
    expect(ind.role).toBe('progressbar');
    expect(ind.ariaValueNow).toBeUndefined();
    expect(ind.ariaValueText).toBeUndefined();

    const det = resolveProgressLabel({ value: 120, min: 0, max: 100 });
    expect(det.percent).toBe(100);
    expect(det.ariaValueNow).toBe(100);
    expect(det.ariaValueText).toBe('100%');
  });

  it('parses RFC 9110 single byte ranges including suffix and open-ended specs', () => {
    expect(parseByteRangeHeader('bytes=0-99', 1000)).toEqual({
      start: 0,
      end: 99,
      length: 100,
      contentRange: 'bytes 0-99/1000',
    });
    expect(parseByteRangeHeader('bytes=900-', 1000)?.contentRange).toBe('bytes 900-999/1000');
    expect(parseByteRangeHeader('bytes=-250', 1000)?.contentRange).toBe('bytes 750-999/1000');
    expect(parseByteRangeHeader('bytes=0-5000', 1000)?.end).toBe(999);
    expect(parseByteRangeHeader('bytes=500-100', 1000)).toBeNull();
    expect(parseByteRangeHeader('bytes=1000-1200', 1000)).toBeNull();
    expect(parseByteRangeHeader('items=0-5', 1000)).toBeNull();
  });

  it('renders SSR-safe React and Vue markup for ProgressStatusBar and RangeHeaderBadge', async () => {
    const reactHtml = renderToStaticMarkup(
      React.createElement(
        React.Fragment,
        null,
        React.createElement(ProgressStatusBar, { label: 'Deploy', value: 64 }),
        React.createElement(RangeHeaderBadge, { header: 'bytes=0-99', totalLength: 1000 }),
      ),
    );
    expect(reactHtml).toContain('role="progressbar"');
    expect(reactHtml).toContain('aria-valuenow="64"');
    expect(reactHtml).toContain('bytes 0-99/1000');

    const vueHtml = await renderToString(
      createSSRApp({
        render: () =>
          h('div', [
            h(MkProgressStatusBar, { label: 'Sync', indeterminate: true }),
            h(MkRangeHeaderBadge, { header: 'bytes=900-100', totalLength: 1000 }),
          ]),
      }),
    );
    expect(vueHtml).toContain('data-indeterminate="true"');
    expect(vueHtml).not.toContain('aria-valuenow');
    expect(vueHtml).toContain('416 Range Not Satisfiable');
  });
});
