import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import {
  clampRatio,
  computeMeterStatus,
  escapeCsvCell,
  needsCsvFormulaNeutralization,
  serializeCsvRow,
  serializeCsvTable,
} from '@monok-ui/core';
import { CsvExportPreview, QuotaRatioBar } from '@monok-ui/react';

describe('Wave 62: CSV Injection Safety, Ratio Clamp & 52 CSS (MUI-P-314 / MUI-P-315)', () => {
  it('neutralizes OWASP ASCII and full-width formula leads with single quote and RFC 4180 quoting', () => {
    expect(needsCsvFormulaNeutralization('=1+1')).toBe(true);
    expect(needsCsvFormulaNeutralization('\t=cmd')).toBe(true);
    expect(needsCsvFormulaNeutralization('\r=cmd')).toBe(true);
    expect(needsCsvFormulaNeutralization('\uFF1D1+1')).toBe(true);
    expect(needsCsvFormulaNeutralization('safe')).toBe(false);

    expect(escapeCsvCell('plain')).toBe('plain');
    expect(escapeCsvCell('a,b"c')).toBe('"a,b""c"');
    expect(escapeCsvCell('=SUM(A1:A2)')).toBe('"\'=SUM(A1:A2)"');
    expect(escapeCsvCell('\t=cmd')).toBe('"\'\t=cmd"');
    expect(escapeCsvCell('\uFF20HYPERLINK("x")')).toBe('"\'\uFF20HYPERLINK(""x"")"');
    expect(escapeCsvCell('=1+1', { neutralizeFormulas: false })).toBe('=1+1');
    expect(serializeCsvRow(['ok', null, 42, '@evil'])).toBe('ok,,42,"\'@evil"');
    expect(serializeCsvTable(['Name', 'Note'], [['Ada', '+1+1']])).toBe('Name,Note\r\nAda,"\'+1+1"');
  });

  it('clamps finite-safe ratios and classifies WHATWG meter status bands', () => {
    expect(clampRatio({ value: 150, min: 0, max: 100 })).toEqual({ value: 100, ratio: 1, percent: 100 });
    expect(clampRatio({ value: Number.NaN, min: 10, max: 10 })).toEqual({ value: 10, ratio: 0, percent: 0 });
    expect(computeMeterStatus({ value: 20, min: 0, max: 100, low: 30, high: 80, optimum: 10 })).toBe('optimum');
    expect(computeMeterStatus({ value: 50, min: 0, max: 100, low: 30, high: 80, optimum: 10 })).toBe('suboptimum');
    expect(computeMeterStatus({ value: 90, min: 0, max: 100, low: 30, high: 80, optimum: 10 })).toBe('even-less-good');
    expect(computeMeterStatus({ value: 50, min: 0, max: 100, low: 30, high: 80, optimum: 50 })).toBe('optimum');
  });

  it('renders CsvExportPreview and QuotaRatioBar cleanly during SSR', () => {
    expect(
      renderToStaticMarkup(React.createElement(CsvExportPreview, { cells: ['ok', '=evil'] }))
    ).toContain('ok,&quot;&#x27;=evil&quot;');
    const bar = renderToStaticMarkup(
      React.createElement(QuotaRatioBar, { label: 'Storage', value: 92, low: 30, high: 80, optimum: 10 })
    );
    expect(bar).toContain('role="meter"');
    expect(bar).toContain('data-status="even-less-good"');
  });
});
