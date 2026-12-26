import '@angular/compiler';
import { describe, expect, it, vi } from 'vitest';
import * as React from 'react';
import { act } from 'react';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
import { createRoot } from 'react-dom/client';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';
import {
  computeScrollThumb,
  createEditableMachine,
  createLiveAnnouncerMachine,
} from '@monok-ui/core';
import { announce, clearAnnouncements, destroyLiveAnnouncer } from '@monok-ui/dom';
import { MkEditable, MkEmptyState, MkLiveRegion, MkScrollArea } from '@monok-ui/react';
import {
  MkEditable as MkVueEditable,
  MkEmptyState as MkVueEmptyState,
  MkLiveRegion as MkVueLiveRegion,
  MkScrollArea as MkVueScrollArea,
} from '@monok-ui/vue';
import { MkEditableComponent, MkEmptyStateComponent, MkLiveRegionComponent } from '@monok-ui/angular';
import { createAngular } from './angular-host.js';

describe('Wave 15: Editable, LiveAnnouncer, ScrollArea & EmptyState', () => {
  it('createEditableMachine handles edit, draft, trim commit, cancel, blur, and disabled/readOnly guards', () => {
    const onValueChange = vi.fn();
    const onValueCommit = vi.fn();
    const onCancel = vi.fn();
    const m = createEditableMachine({
      defaultValue: 'Monok',
      trimOnCommit: true,
      onValueChange,
      onValueCommit,
      onCancel,
    });

    expect(m.getSnapshot().state).toBe('preview');
    m.send({ type: 'EDIT' });
    expect(m.getSnapshot().editing).toBe(true);
    m.send({ type: 'CHANGE', value: '  Monok UI  ' });
    m.send({ type: 'COMMIT' });
    expect(m.getSnapshot().value).toBe('Monok UI');
    expect(m.getSnapshot().editing).toBe(false);
    expect(onValueChange).toHaveBeenCalledWith('Monok UI');
    expect(onValueCommit).toHaveBeenCalledWith('Monok UI');

    // Cancel reverts draft to committed value
    m.send({ type: 'EDIT' });
    m.send({ type: 'CHANGE', value: 'Discard me' });
    m.send({ type: 'CANCEL' });
    expect(m.getSnapshot().value).toBe('Monok UI');
    expect(onCancel).toHaveBeenCalledWith('Monok UI');

    // submitOnBlur: false cancels on blur
    m.patchProps({ submitOnBlur: false });
    m.send({ type: 'EDIT' });
    m.send({ type: 'CHANGE', value: 'Temp' });
    m.send({ type: 'BLUR' });
    expect(m.getSnapshot().value).toBe('Monok UI');
    expect(m.getSnapshot().editing).toBe(false);

    // Disabled / readOnly guards
    m.patchProps({ disabled: true });
    m.send({ type: 'EDIT' });
    expect(m.getSnapshot().editing).toBe(false);

    m.destroy();
  });

  it('createLiveAnnouncerMachine tracks polite/assertive slots and toggles duplicate messages', () => {
    const m = createLiveAnnouncerMachine({ maxHistory: 2 });
    m.send({ type: 'ANNOUNCE', message: 'Saved' });
    expect(m.getSnapshot().polite?.toggle).toBe(false);
    m.send({ type: 'ANNOUNCE', message: 'Saved' });
    expect(m.getSnapshot().polite?.toggle).toBe(true);
    m.send({ type: 'ANNOUNCE', message: 'Error!', politeness: 'assertive' });
    expect(m.getSnapshot().assertive?.message).toBe('Error!');
    expect(m.getSnapshot().history).toHaveLength(2);
    m.send({ type: 'CLEAR', politeness: 'polite' });
    expect(m.getSnapshot().polite).toBeNull();
    expect(m.getSnapshot().assertive?.message).toBe('Error!');
    m.destroy();
  });

  it('DOM live-announcer creates off-screen regions and alternates ZWSP on repeat messages', () => {
    destroyLiveAnnouncer(document);
    const first = announce('Copied to clipboard', 'polite', document);
    const second = announce('Copied to clipboard', 'polite', document);
    const third = announce('Copied to clipboard', 'polite', document);
    expect(first).toBe('Copied to clipboard');
    expect(second).toBe('Copied to clipboard\u200B');
    expect(third).toBe('Copied to clipboard');

    const politeEl = document.querySelector('[data-monok-live-region="polite"]');
    expect(politeEl?.getAttribute('role')).toBe('status');
    expect(politeEl?.getAttribute('aria-live')).toBe('polite');

    const alertText = announce('Action failed', 'assertive', document);
    expect(alertText).toBe('Action failed');
    const assertiveEl = document.querySelector('[data-monok-live-region="assertive"]');
    expect(assertiveEl?.getAttribute('role')).toBe('alert');

    clearAnnouncements('polite', document);
    expect(politeEl?.textContent).toBe('');
    destroyLiveAnnouncer(document);
    expect(document.querySelector('[data-monok-live-region]')).toBeNull();
  });

  it('computeScrollThumb computes clamped thumb geometry and handles non-scrollable inputs', () => {
    const none = computeScrollThumb({ viewportSize: 300, contentSize: 200, scrollOffset: 50 });
    expect(none.scrollable).toBe(false);
    expect(none.thumbSize).toBe(0);

    const mid = computeScrollThumb({ viewportSize: 200, contentSize: 800, scrollOffset: 300 });
    expect(mid.scrollable).toBe(true);
    expect(mid.progress).toBeCloseTo(0.5);
    expect(mid.thumbSize).toBeCloseTo(50);
    expect(mid.thumbOffset).toBeCloseTo(75);

    const clampedMin = computeScrollThumb({ viewportSize: 100, contentSize: 5000, scrollOffset: 99999, minThumbSize: 24 });
    expect(clampedMin.thumbSize).toBe(24);
    expect(clampedMin.thumbOffset).toBe(76);
  });

  it('React MkEditable ignores Enter during IME composition, commits on real Enter, and restores focus', () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);
    const onCommit = vi.fn();

    act(() => {
      root.render(
        React.createElement(
          'div',
          null,
          React.createElement(MkEditable, { defaultValue: 'Project Alpha', onValueCommit: onCommit }),
          React.createElement(MkEmptyState, { title: 'No components yet', description: 'Search or submit one.', headingOrder: 2 }),
          React.createElement(MkLiveRegion, { message: '3 results', politeness: 'polite' }),
          React.createElement(MkScrollArea, {
            ariaLabel: 'Scrollable list',
            children: React.createElement('div', null, 'Item'),
          })
        )
      );
    });

    const preview = container.querySelector('[data-scope="editable"] [data-part="preview"]') as HTMLButtonElement;
    expect(preview.textContent).toBe('Project Alpha');
    expect(container.querySelector('[data-scope="empty-state"] h2')?.textContent).toBe('No components yet');
    expect(container.querySelector('[data-scope="live-region"]')?.getAttribute('aria-live')).toBe('polite');
    expect(container.querySelector('[data-scope="scroll-area"] [data-part="viewport"]')?.getAttribute('aria-label')).toBe('Scrollable list');

    act(() => {
      preview.click();
    });
    const input = container.querySelector('[data-scope="editable"] [data-part="input"]') as HTMLInputElement;
    expect(input).toBeTruthy();

    // Enter during IME composition must NOT commit
    act(() => {
      input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', isComposing: true, bubbles: true }));
    });
    expect(container.querySelector('[data-scope="editable"] [data-part="input"]')).toBeTruthy();
    expect(onCommit).not.toHaveBeenCalled();

    // Real Enter commits and restores focus to preview button
    act(() => {
      input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    });
    const restoredPreview = container.querySelector('[data-scope="editable"] [data-part="preview"]') as HTMLButtonElement;
    expect(restoredPreview).toBeTruthy();
    expect(document.activeElement).toBe(restoredPreview);
    expect(onCommit).toHaveBeenCalledWith('Project Alpha');

    act(() => root.unmount());
    container.remove();
  });

  it('Vue SSR and Angular standalone Wave 15 components instantiate and render cleanly', async () => {
    const app = createSSRApp({
      render() {
        return h('div', [
          h(MkVueEditable, { defaultValue: 'Vue Inline' }),
          h(MkVueEmptyState, { title: 'Empty', headingLevel: 4 }),
          h(MkVueLiveRegion, { message: 'Ready' }),
          h(MkVueScrollArea, { ariaLabel: 'Logs' }, () => 'log line'),
        ]);
      },
    });
    const html = await renderToString(app);
    expect(html).toContain('Vue Inline');
    expect(html).toContain('<h4 data-scope="empty-state" data-part="title">Empty</h4>');
    expect(html).toContain('aria-live="polite"');
    expect(html).toContain('aria-label="Logs"');

    const ngEditable = new MkEditableComponent();
    ngEditable.defaultValue = 'Angular Title';
    ngEditable.ctrl.send({ type: 'EDIT' });
    expect(ngEditable.ctrl.snapshot().editing).toBe(true);
    ngEditable.ctrl.send({ type: 'CANCEL' });
    expect(ngEditable.ctrl.snapshot().editing).toBe(false);
    ngEditable.ctrl.destroy();

    const ngLive = new MkLiveRegionComponent();
    ngLive.message = 'OK';
    expect(ngLive.politeness).toBe('polite');

    const ngEmpty = createAngular(MkEmptyStateComponent);
    ngEmpty.title = 'Nothing here';
    expect(ngEmpty.title).toBe('Nothing here');
    ngEmpty.ngOnDestroy();
  });
});
