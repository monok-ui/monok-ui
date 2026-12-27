import React, { act, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { createApp, h, nextTick, ref } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  ActionSheet,
  FloatingDock,
  MonokProvider as ReactProvider,
  TicketCard,
} from '@monok-ui/react';
import {
  MkAlertDialog,
  MkApprovalBanner,
  MkCalendar,
  MkCombobox,
  MkDropdownMenu,
  MkStreamingText,
  MkTag,
  MkTextarea,
  MonokProvider as VueProvider,
} from '@monok-ui/vue';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

afterEach(() => {
  document.body.innerHTML = '';
  document.body.style.overflow = '';
});

describe('MUI-P-009: Vue 3 parity for Menus, Combobox, Calendar, Forms & AI v2', () => {
  it('renders AlertDialog, DropdownMenu, Combobox, Calendar, Textarea, Tag, StreamingText & ApprovalBanner', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const openAlert = ref(true);
    const selectedCombo = ref('');
    const selectedDate = ref<string | null>(null);
    const note = ref('draft');
    const onApprove = vi.fn();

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
              items: [{ value: 'rn', label: 'React Native' }, { value: 'mp', label: 'WeChat MP' }],
            }),
            h(MkCalendar, {
              modelValue: selectedDate.value,
              'onUpdate:modelValue': (v: string) => { selectedDate.value = v; },
              defaultMonth: '2026-12',
            }),
            h(MkTextarea, { modelValue: note.value }),
            h(MkTag, { removable: true }, () => 'MIT'),
            h(MkStreamingText, { text: 'Streaming...', streaming: true }),
            h(MkApprovalBanner, { title: 'Approve deploy?', toolName: 'deploy', onApprove }),
          ]);
      },
    });

    app.mount(container);
    await nextTick();
    expect(document.querySelector('[role="alertdialog"]')).not.toBeNull();
    expect(container.querySelector('[data-scope="streaming-cursor"]')).not.toBeNull();

    const dayBtn = container.querySelector('[aria-label="2026-12-26"]') as HTMLButtonElement;
    dayBtn.click();
    await nextTick();
    expect(selectedDate.value).toBe('2026-12-26');

    const approveBtn = Array.from(container.querySelectorAll('[data-scope="approval-banner"] button')).pop() as HTMLButtonElement;
    approveBtn.click();
    await nextTick();
    expect(onApprove).toHaveBeenCalledTimes(1);

    app.unmount();
  });
});

describe('MUI-P-010: Consumer Mobile FloatingDock, TicketCard & unified ActionSheet', () => {
  it('navigates FloatingDock, renders perforated TicketCard, and selects ActionSheet option', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);
    const onAction = vi.fn();

    function Harness() {
      const [active, setActive] = useState('home');
      const [sheetOpen, setSheetOpen] = useState(true);
      return React.createElement(
        ReactProvider,
        null,
        React.createElement(FloatingDock, {
          activeId: active,
          onSelect: setActive,
          items: [
            { id: 'home', label: 'Home' },
            { id: 'trips', label: 'Trips' },
          ],
        }),
        React.createElement(
          TicketCard,
          { header: 'SFO → HND', footer: 'Seat 12A' },
          'Boarding 09:40'
        ),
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

    const dockTrips = container.querySelectorAll('[data-scope="floating-dock"][data-part="item"]')[1] as HTMLButtonElement;
    await act(async () => {
      dockTrips.click();
    });
    expect(dockTrips.getAttribute('aria-current')).toBe('page');
    expect(container.querySelector('[data-scope="ticket-card"][data-part="perforation"]')).not.toBeNull();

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
