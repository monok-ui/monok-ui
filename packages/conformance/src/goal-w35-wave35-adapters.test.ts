import { describe, expect, it } from 'vitest';
import * as React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { DropZone, ProgressCircle } from '@monok-ui/react/wave35';

describe('Wave 35 adapters SSR smoke (MUI-P-174)', () => {
  it('renders DropZone region and ProgressCircle progressbar ARIA attributes', () => {
    const dropHtml = renderToStaticMarkup(
      React.createElement(DropZone, { ariaLabel: 'Upload assets' }, 'Drop files here')
    );
    expect(dropHtml).toContain('role="region"');
    expect(dropHtml).toContain('aria-label="Upload assets"');
    expect(dropHtml).toContain('data-scope="drop-zone"');

    const ringHtml = renderToStaticMarkup(
      React.createElement(ProgressCircle, { value: 65, min: 0, max: 100, ariaLabel: 'Upload status' })
    );
    expect(ringHtml).toContain('role="progressbar"');
    expect(ringHtml).toContain('aria-valuenow="65"');
    expect(ringHtml).toContain('stroke-dashoffset');
  });
});
