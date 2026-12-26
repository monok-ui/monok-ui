import { describe, expect, it } from 'vitest';
import { createDownloadDescriptor, sanitizeDownloadFilename } from '@monok-ui/core';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { DownloadButton } from '@monok-ui/react';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';
import { MkDownloadButton } from '@monok-ui/vue';

describe('Wave 79: DownloadTrigger', () => {
  it('sanitizes download filenames against traversal and reserved Windows names', () => {
    expect(sanitizeDownloadFilename('../../evil:file?.csv')).toBe('evil-file-.csv');
    expect(sanitizeDownloadFilename('CON.txt')).toBe('download.txt');
    expect(createDownloadDescriptor('report.json', 'application/json; charset=utf-8')).toEqual({
      fileName: 'report.json',
      mimeType: 'application/json',
      valid: true,
    });
  });

  it('renders SSR-safe React and Vue markup for DownloadButton', async () => {
    const reactHtml = renderToStaticMarkup(
      React.createElement(DownloadButton, { fileName: 'export.csv', mimeType: 'text/csv', href: '/export.csv' }),
    );
    expect(reactHtml).toContain('download="export.csv"');

    const vueHtml = await renderToString(
      createSSRApp({
        render: () => h(MkDownloadButton, { fileName: 'data.json', mimeType: 'application/json' }),
      }),
    );
    expect(vueHtml).toContain('data-mime="application/json"');
  });
});
