import { describe, expect, it } from 'vitest';
import * as React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { NotificationInbox } from '@monok-ui/react/wave36';

describe('Wave 36 adapters SSR smoke (MUI-P-186)', () => {
  it('renders the NotificationInbox tablist', () => {
    const inboxHtml = renderToStaticMarkup(
      React.createElement(NotificationInbox, {
        defaultItems: [{ id: 'n1', title: 'Gate 7 PASS', timestampMs: 1, read: false, archived: false }],
      })
    );
    expect(inboxHtml).toContain('role="tablist"');
    expect(inboxHtml).toContain('Unread (1)');
    expect(inboxHtml).toContain('Gate 7 PASS');
  });
});
