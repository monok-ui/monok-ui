import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import {
  KeyboardInsetSpacerView,
  PermissionStatusRow,
  StickyHeaderBar,
} from '@monok-ui/react-native';

describe('Wave 55: React Native Wave 55 (50 Targets Milestone, MUI-P-279)', () => {
  it('renders KeyboardInsetSpacerView, PermissionStatusRow, and StickyHeaderBar safely', () => {
    const spacer = renderToStaticMarkup(
      React.createElement(KeyboardInsetSpacerView, { heightPx: 296.4 })
    );
    expect(spacer).toContain('data-visible="true"');
    expect(spacer).toContain('height:296px');

    const badSpacer = renderToStaticMarkup(
      React.createElement(KeyboardInsetSpacerView, { heightPx: Number.NaN })
    );
    expect(badSpacer).toContain('data-visible="false"');

    const deniedRow = renderToStaticMarkup(
      React.createElement(PermissionStatusRow, {
        capability: 'Camera',
        state: 'denied',
        onOpenSettings: () => {},
      })
    );
    expect(deniedRow).toContain('Open Settings');

    const grantedRow = renderToStaticMarkup(
      React.createElement(PermissionStatusRow, {
        capability: 'Camera',
        state: 'granted',
        onOpenSettings: () => {},
      })
    );
    expect(grantedRow).not.toContain('Open Settings');

    const header = renderToStaticMarkup(
      React.createElement(StickyHeaderBar, { title: 'Inbox', elevated: true })
    );
    expect(header).toContain('data-elevated="true"');
  });
});
