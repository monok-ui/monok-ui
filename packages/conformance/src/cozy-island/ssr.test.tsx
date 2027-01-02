// @vitest-environment node
import React from 'react';
import { renderToString } from 'react-dom/server';
import { expect, it } from 'vitest';
import { ThemeProvider } from '@monok-ui/cozy-island/react/theme';
import { useTheme } from '../../../../styles/cozy-island/dist/react/internal/theme-context.js';

it('outputs a deterministic scope on the server where window is absent, leaving system appearance to CSS media queries', () => {
    const Mode = () => <span>{useTheme().resolvedTheme}</span>;
    const markup = renderToString(
        <ThemeProvider defaultTheme="system" storageKey="mode">
            <Mode />
        </ThemeProvider>
    );
    expect(markup).toContain('data-theme="system"');
    expect(markup).toContain('<span>light</span>');
});
