import { describe, expect, it } from 'vitest';
import {
  classifyHttpStatus,
  computeCoverCrop,
  formatObjectPosition,
  isRetryableHttpStatus,
} from '@monok-ui/core';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { FocalFrame, HttpStatusBadge } from '@monok-ui/react';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';
import { MkFocalFrame, MkHttpStatusBadge } from '@monok-ui/vue';

describe('Wave 80: HttpStatus & AspectCrop', () => {
  it('classifies RFC 9110 HTTP status codes and retryability safely', () => {
    expect(classifyHttpStatus(200)?.statusClass).toBe('2xx');
    expect(classifyHttpStatus(503)?.isServerError).toBe(true);
    expect(isRetryableHttpStatus(429)).toBe(true);
    expect(isRetryableHttpStatus(404)).toBe(false);
    expect(classifyHttpStatus(99)).toBeNull();
    expect(classifyHttpStatus(600)).toBeNull();
  });

  it('computes safe clamped focal crop rectangles with zero NaN', () => {
    expect(formatObjectPosition({ x: 2, y: -1 })).toBe('100% 0%');
    expect(computeCoverCrop(1600, 900, 1, { x: 0.5, y: 0.5 })).toEqual({
      x: 350,
      y: 0,
      width: 900,
      height: 900,
      objectPosition: '50% 50%',
    });
    expect(computeCoverCrop(0, 900, 1)).toBeNull();
  });

  it('renders SSR-safe React and Vue markup for HttpStatusBadge and FocalFrame', async () => {
    const reactHtml = renderToStaticMarkup(
      React.createElement(
        React.Fragment,
        null,
        React.createElement(HttpStatusBadge, { code: 429 }),
        React.createElement(FocalFrame, { focal: { x: 0.25, y: 0.75 }, aspectRatio: '4 / 3' }),
      ),
    );
    expect(reactHtml).toContain('data-class="4xx"');
    expect(reactHtml).toContain('data-retryable="true"');
    expect(reactHtml).toContain('data-object-position="25% 75%"');

    const vueHtml = await renderToString(
      createSSRApp({
        render: () =>
          h('div', [
            h(MkHttpStatusBadge, { code: 204 }),
            h(MkFocalFrame, { focal: { x: 0.5, y: 0.5 } }),
          ]),
      }),
    );
    expect(vueHtml).toContain('204 (2xx)');
    expect(vueHtml).toContain('data-object-position="50% 50%"');
  });
});
