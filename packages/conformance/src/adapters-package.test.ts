import '@angular/compiler';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createPortal } from '@monok-ui/dom';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { TriggerSlot } from '@monok-ui/adapters/react';
import { createElementSlot, renderTrigger } from '@monok-ui/adapters/vue';
import { h } from 'vue';

describe('@monok-ui/adapters look-free contracts', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    vi.resetModules();
  });

  it('shares the Angular DOCUMENT id counter across copies and isolates separate documents', async () => {
    const copyA = await import('@monok-ui/adapters/angular');
    vi.resetModules();
    const copyB = await import('@monok-ui/adapters/angular');

    expect(copyA.nextDocumentId).not.toBe(copyB.nextDocumentId);

    const doc1 = document.implementation.createHTMLDocument('req-1');
    const doc2 = document.implementation.createHTMLDocument('req-2');

    expect(copyA.nextDocumentId(doc1)).toBe('mk-1');
    expect(copyB.nextDocumentId(doc1)).toBe('mk-2');
    expect(copyA.nextDocumentId(doc1)).toBe('mk-3');

    // A separate SSR request document starts cleanly from mk-1.
    expect(copyA.nextDocumentId(doc2)).toBe('mk-1');
    expect(copyB.nextDocumentId(doc2)).toBe('mk-2');

    // Counter property is non-enumerable.
    const desc = Object.getOwnPropertyDescriptor(doc1, Symbol.for('monok-ui.angular.id-counter'));
    expect(desc?.enumerable).toBe(false);
  });

  it('creates a DOM portal without design attributes unless the caller passes them', () => {
    const plain = createPortal(document.body);
    expect(plain.container.hasAttribute('data-mk-design')).toBe(false);
    expect(plain.container.hasAttribute('data-mk-preset')).toBe(false);
    expect(plain.container.hasAttribute('data-mk-mode')).toBe(false);
    expect(plain.container.hasAttribute('data-mk-portal')).toBe(false);
    plain.destroy();

    const custom = createPortal(document.body, {
      exemptFromInert: true,
      attributes: { class: 'mk-glass-portal', 'data-custom': 'yes', 'data-omit': undefined },
    });
    expect(custom.container.getAttribute('class')).toBe('mk-glass-portal');
    expect(custom.container.getAttribute('data-custom')).toBe('yes');
    expect(custom.container.hasAttribute('data-omit')).toBe(false);
    expect(custom.container.hasAttribute('data-mk-overlay-exempt')).toBe(true);
    custom.destroy();
  });

  it('renders React TriggerSlot without data-scope/data-part unless fallbackAttrs are supplied', () => {
    const plainHtml = renderToStaticMarkup(React.createElement(TriggerSlot, { element: 'Open' }));
    expect(plainHtml).not.toContain('data-scope');
    expect(plainHtml).not.toContain('data-part');

    const attrHtml = renderToStaticMarkup(
      React.createElement(TriggerSlot, {
        element: 'Open',
        fallbackAttrs: { className: 'mk-glass-trigger' },
      })
    );
    expect(attrHtml).toContain('class="mk-glass-trigger"');
  });

  it('renders Vue renderTrigger without data-scope/data-part unless fallbackAttrs are supplied', () => {
    const plainVnode = renderTrigger([h('span', 'Open')], {}, createElementSlot());
    expect(plainVnode.props?.['data-scope']).toBeUndefined();
    expect(plainVnode.props?.['data-part']).toBeUndefined();

    const attrVnode = renderTrigger([h('span', 'Open')], {}, createElementSlot(), {
      class: 'mk-glass-trigger',
    });
    expect(attrVnode.props?.class).toBe('mk-glass-trigger');
  });
});
