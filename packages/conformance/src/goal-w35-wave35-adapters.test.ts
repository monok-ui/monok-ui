import { describe, expect, it } from 'vitest';
import * as React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ProgressCircle } from '@monok-ui/react/wave35';

describe('Wave 35 adapters SSR smoke (MUI-P-174)', () => {
  it('renders ProgressCircle progressbar ARIA attributes', () => {

    const ringHtml = renderToStaticMarkup(
      React.createElement(ProgressCircle, { value: 65, min: 0, max: 100, ariaLabel: 'Upload status' })
    );
    expect(ringHtml).toContain('role="progressbar"');
    expect(ringHtml).toContain('aria-valuenow="65"');
    expect(ringHtml).toContain('stroke-dashoffset');
  });
});
