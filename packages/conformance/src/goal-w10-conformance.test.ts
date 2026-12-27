import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it } from 'vitest';
import { Fab, MonokProvider, TreeView } from '@monok-ui/react';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

afterEach(() => {
  document.body.innerHTML = '';
});

describe('MUI-P-036 / MUI-P-039: TreeView roving DOM focus & Fab Escape close', () => {
  it('moves activeElement across TreeView nodes on keyboard navigation', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    await act(async () => {
      root.render(
        React.createElement(
          MonokProvider,
          null,
          React.createElement(TreeView, {
            nodes: [
              { id: 'src', label: 'src', children: [{ id: 'a', label: 'a.ts' }] },
              { id: 'readme', label: 'README.md' },
            ],
          })
        )
      );
    });

    const getBtns = () =>
      Array.from(container.querySelectorAll('[role="treeitem"] button')) as HTMLButtonElement[];

    await act(async () => {
      getBtns()[0]!.focus();
      getBtns()[0]!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
    });
    // Expands src -> 3 visible nodes
    expect(getBtns().length).toBe(3);

    await act(async () => {
      getBtns()[0]!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true }));
    });
    expect(document.activeElement).toBe(getBtns()[1]);

    await act(async () => {
      getBtns()[1]!.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true, cancelable: true }));
    });
    expect(document.activeElement).toBe(getBtns()[2]);

    await act(async () => {
      root.unmount();
    });
  });

  it('closes expanded Fab menu on Escape key', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    await act(async () => {
      root.render(
        React.createElement(
          MonokProvider,
          null,
          React.createElement(Fab, {
            label: 'Quick actions',
            items: [{ id: 'new', label: 'New', icon: '+', onSelect: () => {} }],
          })
        )
      );
    });

    const trigger = container.querySelector('[data-scope="fab"][data-part="trigger"]') as HTMLButtonElement;
    await act(async () => {
      trigger.click();
    });
    expect(container.querySelector('[role="menu"]')).not.toBeNull();

    await act(async () => {
      trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    });
    expect(container.querySelector('[role="menu"]')).toBeNull();

    await act(async () => {
      root.unmount();
    });
  });
});
