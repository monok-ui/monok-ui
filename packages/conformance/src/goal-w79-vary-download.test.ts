import { describe, expect, it } from 'vitest';
import {
  createDownloadDescriptor,
  mergeVaryHeaders,
  parseVaryHeader,
  sanitizeDownloadFilename,
} from '@monok-ui/core';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { DownloadButton, VaryHeaderBadge } from '@monok-ui/react';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';
import { MkDownloadButton, MkVaryHeaderBadge } from '@monok-ui/vue';

describe('Wave 79: VaryHeader & DownloadTrigger', () => {
  it('parses and merges RFC 9110 Vary headers with wildcard & CRLF guards', () => {
    expect(parseVaryHeader('Accept-Encoding, origin, Origin')).toEqual({
      headers: ['accept-encoding', 'origin'],
      wildcard: false,
    });
    expect(parseVaryHeader('Origin, *')).toEqual({ headers: ['*'], wildcard: true });
    expect(mergeVaryHeaders('Accept-Encoding, Origin', 'origin, Accept-Language')).toBe(
      'accept-encoding, origin, accept-language',
    );
    expect(mergeVaryHeaders('Origin', '*')).toBe('*');
    expect(parseVaryHeader('Origin\r\nX-Evil: 1')).toBeNull();
  });

  it('sanitizes download filenames against traversal and reserved Windows names', () => {
    expect(sanitizeDownloadFilename('../../evil:file?.csv')).toBe('evil-file-.csv');
    expect(sanitizeDownloadFilename('CON.txt')).toBe('download.txt');
    expect(createDownloadDescriptor('report.json', 'application/json; charset=utf-8')).toEqual({
      fileName: 'report.json',
      mimeType: 'application/json',
      valid: true,
    });
  });

  it('renders SSR-safe React and Vue markup for VaryHeaderBadge and DownloadButton', async () => {
    const reactHtml = renderToStaticMarkup(
      React.createElement(
        React.Fragment,
        null,
        React.createElement(VaryHeaderBadge, { header: 'Accept-Encoding, Origin' }),
        React.createElement(DownloadButton, { fileName: 'export.csv', mimeType: 'text/csv', href: '/export.csv' }),
      ),
    );
    expect(reactHtml).toContain('Vary: accept-encoding, origin');
    expect(reactHtml).toContain('download="export.csv"');

    const vueHtml = await renderToString(
      createSSRApp({
        render: () =>
          h('div', [
            h(MkVaryHeaderBadge, { header: '*' }),
            h(MkDownloadButton, { fileName: 'data.json', mimeType: 'application/json' }),
          ]),
      }),
    );
    expect(vueHtml).toContain('data-state="wildcard"');
    expect(vueHtml).toContain('data-mime="application/json"');
  });
});
