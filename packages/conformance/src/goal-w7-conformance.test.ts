import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  createCarouselMachine,
  createCascaderMachine,
  createTourMachine,
  createTreeViewMachine,
} from '@monok-ui/core';
import {
  AspectRatio,
  Banner,
  Carousel,
  Cascader,
  CodeBlock,
  Descriptions,
  MonokProvider,
  NumberFlow,
  PasswordInput,
  Tour,
  TreeView,
} from '@monok-ui/react';
import {
  MkAspectRatio,
  MkBanner,
  MkCarousel,
  MkCodeBlock,
  MkDescriptions,
  MkNumberFlow,
  MkPasswordInput,
} from '@monok-ui/vue';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

afterEach(() => {
  document.body.innerHTML = '';
});

describe('MUI-P-024: Wave 7 core machines (TreeView, Carousel, Cascader, Tour)', () => {
  it('expands/collapses TreeView nodes and flattens visible hierarchy', () => {
    const m = createTreeViewMachine({
      nodes: [
        { id: 'src', label: 'src', children: [{ id: 'index', label: 'index.ts' }] },
        { id: 'readme', label: 'README.md' },
      ],
    });
    expect(m.getSnapshot().visibleNodes.map((n) => n.id)).toEqual(['src', 'readme']);
    m.send({ type: 'EXPAND', id: 'src' });
    expect(m.getSnapshot().visibleNodes.map((n) => n.id)).toEqual(['src', 'index', 'readme']);
    m.send({ type: 'NAVIGATE', direction: 'in' });
    expect(m.getSnapshot().focusedId).toBe('index');
    m.send({ type: 'NAVIGATE', direction: 'out' });
    expect(m.getSnapshot().focusedId).toBe('src');
    m.destroy();
  });

  it('wraps Carousel slides and handles swipe release', () => {
    const m = createCarouselMachine({ count: 3, loop: true });
    m.send({ type: 'PREV' });
    expect(m.getSnapshot().index).toBe(2);
    m.send({ type: 'SWIPE_RELEASE', deltaX: -80 });
    expect(m.getSnapshot().index).toBe(0);
    m.destroy();
  });

  it('projects multi-level Cascader columns and marks leaf completion', () => {
    const m = createCascaderMachine({
      options: [
        { value: 'cn', label: 'China', children: [{ value: 'sh', label: 'Shanghai' }] },
        { value: 'jp', label: 'Japan' },
      ],
    });
    m.send({ type: 'SELECT_AT', level: 0, value: 'cn' });
    expect(m.getSnapshot().columns.length).toBe(2);
    expect(m.getSnapshot().isComplete).toBe(false);
    m.send({ type: 'SELECT_AT', level: 1, value: 'sh' });
    expect(m.getSnapshot().isComplete).toBe(true);
    expect(m.getSnapshot().labels).toEqual(['China', 'Shanghai']);
    m.destroy();
  });

  it('steps through Tour and triggers onFinish on last step', () => {
    const onFinish = vi.fn();
    const m = createTourMachine({
      defaultOpen: true,
      steps: [
        { id: '1', title: 'Step 1', description: 'Search registry' },
        { id: '2', title: 'Step 2', description: 'Install component' },
      ],
      onFinish,
    });
    m.send({ type: 'NEXT' });
    expect(m.getSnapshot().isLast).toBe(true);
    m.send({ type: 'NEXT' });
    expect(onFinish).toHaveBeenCalledTimes(1);
    expect(m.getSnapshot().open).toBe(false);
    m.destroy();
  });
});

describe('MUI-P-025: Wave 7 React & Vue components', () => {
  it('renders React Wave 7 suite and exports Vue parity components', async () => {
    expect(MkNumberFlow).toBeDefined();
    expect(MkCarousel).toBeDefined();
    expect(MkDescriptions).toBeDefined();
    expect(MkCodeBlock).toBeDefined();
    expect(MkAspectRatio).toBeDefined();
    expect(MkPasswordInput).toBeDefined();
    expect(MkBanner).toBeDefined();

    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    await act(async () => {
      root.render(
        React.createElement(
          MonokProvider,
          null,
          React.createElement(NumberFlow, { value: 12345.6, prefix: '$' }),
          React.createElement(TreeView, {
            nodes: [{ id: 'a', label: 'Root', children: [{ id: 'b', label: 'Leaf' }] }],
          }),
          React.createElement(Carousel, { slides: ['Slide 1', 'Slide 2'] }),
          React.createElement(Cascader, {
            options: [{ value: 'x', label: 'Group X', children: [{ value: 'y', label: 'Item Y' }] }],
          }),
          React.createElement(Tour, {
            defaultOpen: true,
            steps: [{ id: 't1', title: 'Welcome', description: 'Try Monok UI' }],
          }),
          React.createElement(Descriptions, { items: [{ label: 'License', value: 'MIT' }] }),
          React.createElement(CodeBlock, { code: 'monok search button --json' }),
          React.createElement(AspectRatio, { ratio: 16 / 9 }, 'Media'),
          React.createElement(PasswordInput, { defaultValue: 'secret' }),
          React.createElement(Banner, { title: 'Open Marketplace' })
        )
      );
    });

    expect(container.querySelector('[data-scope="number-flow"]')?.textContent).toBe('$12,345.6');
    expect(container.querySelector('[role="tree"]')).not.toBeNull();
    expect(container.querySelector('[aria-roledescription="carousel"]')).not.toBeNull();
    expect(container.querySelector('[data-scope="code-block"] code')?.textContent).toContain('monok search');

    // PasswordInput toggle visibility
    const pwInput = container.querySelector('input') as HTMLInputElement;
    expect(pwInput.type).toBe('password');
    const toggleBtn = container.querySelector('button[aria-label="Show password"]') as HTMLButtonElement;
    await act(async () => {
      toggleBtn.click();
    });
    expect(pwInput.type).toBe('text');

    await act(async () => {
      root.unmount();
    });
  });
});
