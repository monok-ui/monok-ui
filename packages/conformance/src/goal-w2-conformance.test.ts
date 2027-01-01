import React, { act, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { createApp, h, nextTick, ref } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  ActionSheet,
  MonokProvider as ReactProvider,
} from '@monok-ui/react';
import {
  MkAlertDialog,
  MkCombobox,
  MkDropdownMenu,
  MkTextarea,
  MonokProvider as VueProvider,
} from '@monok-ui/vue';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

afterEach(() => {
  document.body.innerHTML = '';
  document.body.style.overflow = '';
});

describe('MUI-P-009: Vue 3 parity for Menus, Combobox & Forms', () => {
  it('renders AlertDialog, DropdownMenu, Combobox & Textarea', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const openAlert = ref(true);
    const selectedCombo = ref('');
    const note = ref('draft');

    const app = createApp({
      setup() {
        return () =>
          h(VueProvider, null, () => [
            h(MkAlertDialog, {
              open: openAlert.value,
              'onUpdate:open': (v: boolean) => { openAlert.value = v; },
              title: 'Confirm Delete',
            }),
            h(MkDropdownMenu, {
              label: 'More',
              items: [{ id: 'share', label: 'Share' }],
            }),
            h(MkCombobox, {
              modelValue: selectedCombo.value,
              'onUpdate:modelValue': (v: string) => { selectedCombo.value = v; },
              items: [{ value: 'rn', label: 'React Native' }],
            }),
            h(MkTextarea, { modelValue: note.value }),
          ]);
      },
    });

    app.mount(container);
    await nextTick();
    expect(document.querySelector('[role="alertdialog"]')).not.toBeNull();
    expect((container.querySelector('textarea') as HTMLTextAreaElement).value).toBe('draft');
    app.unmount();
  });
});

describe('MUI-P-010: unified ActionSheet', () => {
  it('selects ActionSheet option and closes', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);
    const onAction = vi.fn();

    function Harness() {
      const [sheetOpen, setSheetOpen] = useState(true);
      return React.createElement(
        ReactProvider,
        null,
        React.createElement(ActionSheet, {
          open: sheetOpen,
          title: 'Boarding Pass',
          items: [
            { id: 'wallet', label: 'Add to Wallet' },
            { id: 'cancel-trip', label: 'Cancel Flight', destructive: true },
          ],
          onSelect: onAction,
          onOpenChange: setSheetOpen,
        })
      );
    }

    await act(async () => {
      root.render(React.createElement(Harness));
    });

    const firstAction = document.body.querySelector('[data-scope="action-sheet"][data-part="item"]') as HTMLButtonElement;
    await act(async () => {
      firstAction.click();
    });
    expect(onAction).toHaveBeenCalledWith('wallet');
    expect(document.body.querySelector('[data-scope="action-sheet"]')).toBeNull();

    await act(async () => {
      root.unmount();
    });
  });
});
