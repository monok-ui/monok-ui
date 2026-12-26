import { describe, expect, it, vi } from 'vitest';
import { createButtonGroupMachine } from '@monok-ui/core';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ButtonGroup } from '@monok-ui/react';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';
import { MkButtonGroup } from '@monok-ui/vue';

describe('Wave 70: ButtonGroup (WCAG 2.2)', () => {
  it('ButtonGroup enforces >=24px target size, roving index, and disabled guard', () => {
    const onActiveIndexChange = vi.fn();
    const m = createButtonGroupMachine({ itemCount: 3, minTargetPx: 12, onActiveIndexChange });
    expect(m.getSnapshot().minTargetPx).toBe(24);
    expect(m.getSnapshot().role).toBe('group');
    m.send({ type: 'MOVE_NEXT' });
    expect(m.getSnapshot().activeIndex).toBe(1);
    m.send({ type: 'MOVE_LAST' });
    expect(m.getSnapshot().activeIndex).toBe(2);
    m.send({ type: 'MOVE_NEXT' });
    expect(m.getSnapshot().activeIndex).toBe(0);
    expect(onActiveIndexChange).toHaveBeenCalledTimes(3);

    m.replaceProps({ itemCount: 3, disabled: true });
    m.send({ type: 'FOCUS_ITEM', index: 2 });
    expect(m.getSnapshot().activeIndex).toBe(0);
  });

  it('renders SSR-safe React and Vue markup for ButtonGroup', async () => {
    const reactHtml = renderToStaticMarkup(
      React.createElement(ButtonGroup, { 'aria-label': 'Bulk actions', itemCount: 2 }, React.createElement('button', null, 'Save')),
    );
    expect(reactHtml).toContain('role="group"');
    expect(reactHtml).toContain('aria-label="Bulk actions"');

    const vueHtml = await renderToString(
      createSSRApp({
        render: () => h(MkButtonGroup, { ariaLabel: 'Bulk actions', itemCount: 2 }, { default: () => h('button', 'Save') }),
      }),
    );
    expect(vueHtml).toContain('role="group"');
  });
});
