import React, { act, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  createCalendarMachine,
  createComboboxMachine,
  createMenuMachine,
  createToastQueueMachine,
  resolveSheetSnapRelease,
  shouldDismissSwipe,
} from '@monok-ui/core';
import { isImeComposing } from '@monok-ui/dom';
import {
  AlertDialog,
  ApprovalBanner,
  Calendar,
  ChainOfThought,
  Combobox,
  CommandPalette,
  DataTable,
  DropdownMenu,
  ModelPicker,
  MonokProvider,
  PromptComposer,
  RadioCardGroup,
  SearchBar,
  StreamingText,
  Tag,
  Textarea,
  ToastViewport,
  ToggleGroup,
  useToastQueue,
} from '@monok-ui/react';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

afterEach(() => {
  document.body.innerHTML = '';
  document.body.style.overflow = '';
});

describe('MUI-P-003: IME composition safety', () => {
  it('detects DOM, React nativeEvent, and legacy keyCode 229 IME states', () => {
    expect(isImeComposing({ isComposing: true })).toBe(true);
    expect(isImeComposing({ nativeEvent: { isComposing: true } })).toBe(true);
    expect(isImeComposing({ keyCode: 229 })).toBe(true);
    expect(isImeComposing({ isComposing: false, keyCode: 13 })).toBe(false);
  });

  it('prevents CommandPalette & PromptComposer from submitting/executing during IME composition', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);
    const onSelect = vi.fn();
    const onSubmit = vi.fn();

    await act(async () => {
      root.render(
        React.createElement(
          MonokProvider,
          null,
          React.createElement(CommandPalette, {
            defaultOpen: true,
            items: [{ id: 'a', label: 'Action A' }],
            onSelect,
          }),
          React.createElement(PromptComposer, {
            value: 'nihao',
            onValueChange: () => {},
            onSubmit,
          })
        )
      );
    });

    const cmdInput = document.querySelector('[data-scope="command-palette"][data-part="input"]') as HTMLInputElement;
    const imeEnter = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });
    Object.defineProperty(imeEnter, 'isComposing', { value: true });
    await act(async () => {
      cmdInput.dispatchEvent(imeEnter);
    });
    expect(onSelect).not.toHaveBeenCalled();

    const textarea = container.querySelector('[data-scope="prompt-composer"][data-part="textarea"]') as HTMLTextAreaElement;
    const ime229 = new KeyboardEvent('keydown', { key: 'Enter', keyCode: 229, bubbles: true, cancelable: true });
    await act(async () => {
      textarea.dispatchEvent(ime229);
    });
    expect(onSubmit).not.toHaveBeenCalled();

    await act(async () => {
      root.unmount();
    });
  });
});

describe('MUI-P-004: Sonner-grade ToastQueue & ToastViewport', () => {
  it('evaluates velocity-aware swipe dismiss and separates visibility vs hover pause', () => {
    vi.useFakeTimers();
    expect(shouldDismissSwipe(20, 0.25)).toBe(true); // brisk short flick
    expect(shouldDismissSwipe(60, 0.01)).toBe(true); // long slow drag
    expect(shouldDismissSwipe(20, 0.05)).toBe(false);

    const onDismiss = vi.fn();
    const q = createToastQueueMachine({ defaultDurationMs: 1000, onDismiss });
    q.send({ type: 'ENQUEUE', toast: { id: 't1', title: 'Hi' } });
    q.send({ type: 'PAUSE' });
    q.send({ type: 'SET_VISIBILITY_PAUSED', value: true });
    q.send({ type: 'RESUME' }); // still paused by visibility!
    vi.advanceTimersByTime(1500);
    expect(q.getSnapshot().count).toBe(1);
    expect(q.getSnapshot().paused).toBe(true);

    q.send({ type: 'SET_VISIBILITY_PAUSED', value: false });
    vi.advanceTimersByTime(1000);
    expect(q.getSnapshot().count).toBe(0);
    q.destroy();
    vi.useRealTimers();
  });

  it('expands & focuses ToastViewport on Alt+T', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    function Harness() {
      const [snap, send] = useToastQueue({ defaultDurationMs: 0 });
      return React.createElement(
        MonokProvider,
        null,
        React.createElement(
          'button',
          { id: 'add-t', onClick: () => send({ type: 'ENQUEUE', toast: { title: 'Saved' } }) },
          'Add'
        ),
        React.createElement(ToastViewport, { snapshot: snap, send })
      );
    }

    await act(async () => {
      root.render(React.createElement(Harness));
    });
    await act(async () => {
      (container.querySelector('#add-t') as HTMLButtonElement).click();
    });
    const vp = container.querySelector('[data-scope="toast"][data-part="viewport"]') as HTMLElement;
    expect(vp.getAttribute('data-expanded')).toBe('false');

    await act(async () => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 't', altKey: true }));
    });
    expect(vp.getAttribute('data-expanded')).toBe('true');

    await act(async () => {
      root.unmount();
    });
  });
});

describe('MUI-P-005: Vaul SheetSnap, Menu, Combobox, Calendar & AlertDialog', () => {
  it('resolves snap points, sequential flicks, and dismiss thresholds accurately', () => {
    expect(
      resolveSheetSnapRelease({
        snapPoints: [0.3, 0.6, 0.95],
        activeIndex: 2,
        currentOffset: 10,
        velocityPxPerMs: 0.7,
        containerHeight: 800,
        snapToSequentialPoint: true,
      })
    ).toEqual({ action: 'snap', index: 1, value: 0.6 });

    expect(
      resolveSheetSnapRelease({
        snapPoints: [0.3, 0.6, 0.95],
        activeIndex: 0,
        currentOffset: 160,
        velocityPxPerMs: 0,
        containerHeight: 800,
      })
    ).toEqual({ action: 'dismiss' });
  });

  it('Menu, Combobox, Calendar range selection & AlertDialog work with full ARIA contracts', async () => {
    const menu = createMenuMachine({
      items: [
        { id: 'copy', label: 'Copy' },
        { id: 'disabled', label: 'Disabled', disabled: true },
        { id: 'del', label: 'Delete', destructive: true },
      ],
    });
    menu.send({ type: 'OPEN' });
    menu.send({ type: 'TYPEAHEAD', char: 'd' });
    expect(menu.getSnapshot().highlightedId).toBe('del');
    menu.destroy();

    const combo = createComboboxMachine({
      items: [
        { value: 'rn', label: 'React Native' },
        { value: 'uni', label: 'uni-app' },
      ],
    });
    combo.send({ type: 'INPUT', value: 'uni' });
    expect(combo.getSnapshot().filteredItems.map((i) => i.value)).toEqual(['uni']);
    combo.send({ type: 'SELECT' });
    expect(combo.getSnapshot().value).toBe('uni');
    combo.destroy();

    const cal = createCalendarMachine({ mode: 'range', defaultMonth: '2026-12' });
    cal.send({ type: 'SELECT_DATE', iso: '2026-12-20' });
    cal.send({ type: 'SELECT_DATE', iso: '2026-12-12' }); // auto-swap earlier end!
    expect(cal.getSnapshot().rangeStart).toBe('2026-12-12');
    expect(cal.getSnapshot().rangeEnd).toBe('2026-12-20');
    cal.destroy();

    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);
    const onConfirm = vi.fn();

    await act(async () => {
      root.render(
        React.createElement(
          MonokProvider,
          null,
          React.createElement(AlertDialog, { defaultOpen: true, title: 'Delete item?', onConfirm }),
          React.createElement(DropdownMenu, {
            trigger: React.createElement('span', null, 'Actions'),
            items: [{ id: 'dup', label: 'Duplicate' }],
          }),
          React.createElement(Combobox, { items: [{ value: 'a', label: 'Alpha' }] }),
          React.createElement(Calendar, { defaultMonth: '2026-12' })
        )
      );
    });

    const alertDlg = document.querySelector('[role="alertdialog"]');
    expect(alertDlg).not.toBeNull();
    // A press beside the question must not answer it. Escape does, the same way as Cancel.
    await act(async () => {
      (alertDlg!.parentElement as HTMLElement).click();
    });
    expect(document.querySelector('[role="alertdialog"]')).not.toBeNull();
    await act(async () => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    });
    expect(document.querySelector('[role="alertdialog"]')).toBeNull();
    expect(onConfirm).not.toHaveBeenCalled();

    await act(async () => {
      root.unmount();
    });
  });
});

describe('MUI-P-006 & MUI-P-007: Forms, DataTable & AI/Agent UI v2', () => {
  it('renders Textarea, Tag, SearchBar, ToggleGroup, RadioCardGroup, sortable DataTable, and AI v2', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);
    const onApprove = vi.fn();

    function Harness() {
      const [model, setModel] = useState('neon');
      return React.createElement(
        MonokProvider,
        null,
        React.createElement(Textarea, { defaultValue: 'Hi', maxLength: 10 }),
        React.createElement(Tag, { removable: true }, 'MIT'),
        React.createElement(SearchBar, { shortcutHint: '⌘K' }),
        React.createElement(ToggleGroup, {
          multiple: true,
          defaultValue: ['react'],
          items: [{ value: 'react', label: 'React' }, { value: 'vue', label: 'Vue' }],
        }),
        React.createElement(RadioCardGroup, {
          items: [{ value: 'solid', title: 'Sculpted Solid' }, { value: 'glass', title: 'Liquid Glass' }],
        }),
        React.createElement(DataTable, {
          rowKey: (r) => r.id,
          rows: [
            { id: 'b', name: 'Switch', count: 2 },
            { id: 'a', name: 'Button', count: 1 },
          ],
          columns: [
            { key: 'name', header: 'Name', sortable: true },
            { key: 'count', header: 'Count', sortable: true },
          ],
        }),
        React.createElement(StreamingText, { text: 'Streaming response...', streaming: true }),
        React.createElement(ApprovalBanner, {
          title: 'Run swift test?',
          toolName: 'ssh tahoe',
          onApprove,
        }),
        React.createElement(ModelPicker, {
          value: model,
          onValueChange: setModel,
          models: [{ id: 'neon', label: 'Gemini Neon', provider: 'Google' }],
        }),
        React.createElement(ChainOfThought, {
          steps: [
            { id: '1', title: 'Benchmark OSS', status: 'done' },
            { id: '2', title: 'Verify Tahoe', status: 'running' },
          ],
        })
      );
    }

    await act(async () => {
      root.render(React.createElement(Harness));
    });

    // Click sortable Name header -> Button moves above Switch
    const nameSortBtn = container.querySelector('[data-scope="data-table"] th button') as HTMLButtonElement;
    await act(async () => {
      nameSortBtn.click();
    });
    const firstRow = container.querySelector('[data-scope="data-table"] tbody tr td');
    expect(firstRow?.textContent).toBe('Button');

    // Click Approve on ApprovalBanner
    const approveBtn = Array.from(container.querySelectorAll('[data-scope="approval-banner"] button')).pop() as HTMLButtonElement;
    await act(async () => {
      approveBtn.click();
    });
    expect(onApprove).toHaveBeenCalledTimes(1);
    expect(container.querySelector('[data-scope="streaming-cursor"]')).not.toBeNull();

    await act(async () => {
      root.unmount();
    });
  });
});
