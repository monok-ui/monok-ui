import { describe, expect, it } from 'vitest';
import { computeCoverCrop, formatObjectPosition } from '@monok-ui/core';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { FocalFrame } from '@monok-ui/react';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';
import { MkFocalFrame } from '@monok-ui/vue';

describe('Wave 80: AspectCrop', () => {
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

  it('renders SSR-safe React and Vue markup for FocalFrame', async () => {
    const reactHtml = renderToStaticMarkup(
      React.createElement(FocalFrame, { focal: { x: 0.25, y: 0.75 }, aspectRatio: '4 / 3' }),
    );
    expect(reactHtml).toContain('data-object-position="25% 75%"');

    const vueHtml = await renderToString(
      createSSRApp({
        render: () => h(MkFocalFrame, { focal: { x: 0.5, y: 0.5 } }),
      }),
    );
    expect(vueHtml).toContain('data-object-position="50% 50%"');
  });
});
