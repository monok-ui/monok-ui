import '@angular/compiler';
import { describe, expect, it } from 'vitest';
import * as React from 'react';
import { act } from 'react';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
import { createRoot } from 'react-dom/client';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';
import { EmptyState } from '@monok-ui/react';
import { MkEmptyState } from '@monok-ui/vue';
import { MkEmptyStateComponent } from '@monok-ui/angular';
import { createAngular } from './angular-host.js';

describe('Wave 15: EmptyState', () => {
  it('React renders EmptyState with headingLevel', () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    act(() => {
      root.render(
        React.createElement(EmptyState, {
          title: 'No components yet',
          description: 'Search or submit one.',
          headingLevel: 2,
        })
      );
    });

    expect(container.querySelector('[data-scope="empty-state"] h2')?.textContent).toBe('No components yet');
    act(() => root.unmount());
    container.remove();
  });

  it('Vue SSR and Angular standalone EmptyState instantiate and render cleanly', async () => {
    const app = createSSRApp({
      render() {
        return h(MkEmptyState, { title: 'Empty', headingLevel: 4 });
      },
    });
    const html = await renderToString(app);
    expect(html).toContain('<h4 data-scope="empty-state" data-part="title">Empty</h4>');

    const ngEmpty = createAngular(MkEmptyStateComponent);
    ngEmpty.title = 'Nothing here';
    expect(ngEmpty.title).toBe('Nothing here');
    ngEmpty.ngOnDestroy();
  });
});
