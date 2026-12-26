import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { computePageSlice, sanitizeFilename, slugify } from '@monok-ui/core';
import { PageSliceReadout, SlugPreviewBadge } from '@monok-ui/react';

describe('Wave 61: SlugUtils, ChunkPager & 51 CSS (MUI-P-309 / MUI-P-310)', () => {
  it('slugifies titles and sanitizes cross-OS filenames identically to native MonokSlugService', () => {
    expect(slugify('Hello, Monok UI v2.0!')).toBe('hello-monok-ui-v2-0');
    expect(slugify('---Alpha---Beta---', 10)).toBe('alpha-beta');
    expect(slugify('trailing-cut-test', 9)).toBe('trailing');
    expect(sanitizeFilename('  CON.txt  ')).toBe('_CON.txt');
    expect(sanitizeFilename('lpt1')).toBe('_lpt1');
    expect(sanitizeFilename('report:2026/Q4?.csv.. ')).toBe('report2026Q4.csv');
    expect(sanitizeFilename('   ///   ')).toBe('export');
    expect(sanitizeFilename('a'.repeat(150)).length).toBe(120);
  });

  it('computes deterministic clamped page slices including empty and overflow pages', () => {
    expect(computePageSlice({ total: 0, page: 3, pageSize: 10 })).toEqual({
      page: 1,
      pageSize: 10,
      totalPages: 1,
      startIndex: 0,
      endIndexExclusive: 0,
      rangeStart: 0,
      rangeEnd: 0,
    });
    expect(computePageSlice({ total: 25, page: 99, pageSize: 10 })).toEqual({
      page: 3,
      pageSize: 10,
      totalPages: 3,
      startIndex: 20,
      endIndexExclusive: 25,
      rangeStart: 21,
      rangeEnd: 25,
    });
    expect(computePageSlice({ total: 40, page: -2, pageSize: 0 })).toEqual({
      page: 1,
      pageSize: 10,
      totalPages: 4,
      startIndex: 0,
      endIndexExclusive: 10,
      rangeStart: 1,
      rangeEnd: 10,
    });
  });

  it('renders SlugPreviewBadge and PageSliceReadout cleanly during SSR', () => {
    expect(
      renderToStaticMarkup(
        React.createElement(SlugPreviewBadge, { source: 'Design Systems 101!', prefix: '/docs/' })
      )
    ).toContain('/docs/design-systems-101');
    expect(
      renderToStaticMarkup(
        React.createElement(PageSliceReadout, { total: 42, page: 2, pageSize: 10 })
      )
    ).toContain('11–20 of 42');
    expect(
      renderToStaticMarkup(
        React.createElement(PageSliceReadout, { total: 0, page: 1, pageSize: 10 })
      )
    ).toContain('0 of 0');
  });
});
