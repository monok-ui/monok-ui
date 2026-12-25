import '@angular/compiler';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { createApp, h, nextTick, ref } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  Button as ReactButton,
  Dialog as ReactDialog,
  MonokProvider as ReactProvider,
  Switch as ReactSwitch,
} from '@monok-ui/react';
import {
  MkButton as VueButton,
  MkDialog as VueDialog,
  MkSwitch as VueSwitch,
  MonokProvider as VueProvider,
} from '@monok-ui/vue';
import {
  MkButtonComponent,
  MkDialogComponent,
  MkSwitchComponent,
} from '@monok-ui/angular';
import {
  Button as RnButton,
  MonokNativeProvider,
  Sheet as RnSheet,
  Switch as RnSwitch,
  computeRubberBandOffset,
  setRnPrimitives,
  type HapticsDriver,
  type MotionDriver,
} from '@monok-ui/react-native';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

afterEach(() => {
  document.body.innerHTML = '';
  setRnPrimitives(null);
});

describe('Cross-framework conformance: @monok-ui/react', () => {
  it('renders Button, Switch, and Dialog with full ARIA & interaction parity', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);
    const onSwitch = vi.fn();
    const onDialogClose = vi.fn();

    await act(async () => {
      root.render(
        React.createElement(
          ReactProvider,
          { preset: 'crisp', mode: 'light' },
          React.createElement(ReactButton, { variant: 'primary' }, 'Transfer'),
          React.createElement(ReactSwitch, { label: 'Haptics', onCheckedChange: onSwitch }),
          React.createElement(ReactDialog, {
            defaultOpen: true,
            title: 'Confirm',
            onOpenChange: onDialogClose,
          })
        )
      );
    });

    const btn = container.querySelector('[data-scope="button"][data-part="root"]') as HTMLButtonElement;
    expect(btn.dataset.variant).toBe('primary');

    const sw = container.querySelector('[data-scope="switch"][data-part="track"]') as HTMLButtonElement;
    expect(sw.getAttribute('role')).toBe('switch');
    expect(sw.getAttribute('aria-checked')).toBe('false');

    await act(async () => {
      sw.click();
    });
    expect(sw.getAttribute('aria-checked')).toBe('true');
    expect(onSwitch).toHaveBeenCalledWith(true);

    // Escape closes dialog
    expect(container.querySelector('[role="dialog"]')).not.toBeNull();
    await act(async () => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    });
    expect(container.querySelector('[role="dialog"]')).toBeNull();
    expect(onDialogClose).toHaveBeenCalledWith(false, 'escape');

    await act(async () => {
      root.unmount();
    });
  });
});

describe('Cross-framework conformance: @monok-ui/vue', () => {
  it('supports Vue 3 v-model Switch, Button, and Dialog with identical DOM data contracts', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const checked = ref(false);
    const open = ref(true);

    const app = createApp({
      setup() {
        return () =>
          h(VueProvider, { preset: 'warm', mode: 'light' }, () => [
            h(VueButton, { variant: 'ink' }, () => 'Confirm'),
            h(VueSwitch, {
              modelValue: checked.value,
              'onUpdate:modelValue': (v: boolean) => {
                checked.value = v;
              },
              label: 'Notifications',
            }),
            h(VueDialog, {
              open: open.value,
              'onUpdate:open': (v: boolean) => {
                open.value = v;
              },
              title: 'Sheet Title',
            }),
          ]);
      },
    });

    app.mount(container);
    await nextTick();

    const btn = container.querySelector('[data-scope="button"][data-part="root"]') as HTMLButtonElement;
    expect(btn.dataset.variant).toBe('ink');

    const sw = container.querySelector('[data-scope="switch"][data-part="track"]') as HTMLButtonElement;
    expect(sw.getAttribute('aria-checked')).toBe('false');
    sw.click();
    await nextTick();
    expect(checked.value).toBe(true);
    expect(sw.getAttribute('aria-checked')).toBe('true');

    // Backdrop click closes Vue Dialog
    const backdrop = container.querySelector('[data-scope="dialog"][data-part="backdrop"]') as HTMLElement;
    backdrop.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await nextTick();
    expect(open.value).toBe(false);
    expect(container.querySelector('[role="dialog"]')).toBeNull();

    app.unmount();
  });
});

describe('Cross-framework conformance: @monok-ui/angular', () => {
  it('drives Angular Signals and implements ControlValueAccessor for forms', () => {
    const btn = new MkButtonComponent();
    const pressed = vi.fn();
    btn.press.subscribe(pressed);
    btn.onClick();
    expect(pressed).toHaveBeenCalledTimes(1);
    expect(btn.parts().root.attrs['data-scope']).toBe('button');
    btn.ngOnDestroy();

    const sw = new MkSwitchComponent();
    const cvaChange = vi.fn();
    const cvaTouched = vi.fn();
    sw.registerOnChange(cvaChange);
    sw.registerOnTouched(cvaTouched);

    sw.writeValue(true);
    expect(sw.bridge.snapshot().checked).toBe(true);
    expect(sw.parts().track.attrs['aria-checked']).toBe('true');

    sw.toggle();
    expect(sw.bridge.snapshot().checked).toBe(false);
    expect(cvaChange).toHaveBeenCalledWith(false);
    expect(cvaTouched).toHaveBeenCalled();

    sw.setDisabledState(true);
    sw.toggle();
    expect(sw.bridge.snapshot().checked).toBe(false);
    sw.ngOnDestroy();

    const dlg = new MkDialogComponent();
    const openSpy = vi.fn();
    dlg.openChange.subscribe(openSpy);
    dlg.openDialog();
    expect(dlg.bridge.snapshot().open).toBe(true);
    dlg.closeDialog('escape');
    expect(dlg.bridge.snapshot().open).toBe(false);
    expect(openSpy).toHaveBeenCalledWith({ open: false, reason: 'escape' });
    dlg.ngOnDestroy();
  });
});

describe('Cross-framework conformance: @monok-ui/react-native', () => {
  it('supports container/text split, elastic switch, haptics, PortalHost scale-behind, BackHandler, and gesture dismiss', async () => {
    const backHandlers = new Set<() => boolean>();
    const haptics: HapticsDriver = {
      impactLight: vi.fn(),
      selection: vi.fn(),
      notificationSuccess: vi.fn(),
    };
    const motion: MotionDriver = {
      name: 'reanimated-test-driver',
      onSpringTransition: vi.fn(),
    };

    const capturedPressables = new Map<string, any>();

    const pickDomSafe = (props: Record<string, any>) => {
      const safe: Record<string, any> = {};
      for (const [k, v] of Object.entries(props)) {
        if (k.startsWith('data-') || k === 'role' || k === 'disabled') safe[k] = v;
      }
      return safe;
    };

    setRnPrimitives({
      View: ({ children, style, ...rest }: any) =>
        React.createElement(
          'div',
          { ...pickDomSafe(rest), 'data-style': JSON.stringify(style ?? {}) },
          children
        ),
      Text: ({ children, style, ...rest }: any) =>
        React.createElement(
          'span',
          { ...pickDomSafe(rest), 'data-style': JSON.stringify(style ?? {}) },
          children
        ),
      Pressable: ({ children, style, ...rest }: any) => {
        const key = rest['data-scope'] ?? rest['data-part'] ?? 'pressable';
        capturedPressables.set(key, rest);
        return React.createElement(
          'button',
          {
            ...pickDomSafe(rest),
            'data-style': JSON.stringify(style ?? {}),
            onClick: rest.onPress,
          },
          children
        );
      },
      BackHandler: {
        addEventListener: (_ev, fn) => {
          backHandlers.add(fn);
          return { remove: () => backHandlers.delete(fn) };
        },
      },
      Platform: { OS: 'android' },
    });

    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);
    const onSheetChange = vi.fn();

    await act(async () => {
      root.render(
        React.createElement(
          MonokNativeProvider,
          { preset: 'matte', mode: 'dark', haptics, motion },
          React.createElement(RnButton, { variant: 'primary' }, 'Pay'),
          React.createElement(RnSwitch, { label: 'Taptic' }),
          React.createElement(RnSheet, {
            defaultOpen: true,
            title: 'Notification Mode',
            onOpenChange: onSheetChange,
          })
        )
      );
    });

    // 1. Verify RN Button splits containerStyle vs textStyle cleanly
    const rnBtn = container.querySelector('[data-scope="button"]') as HTMLElement;
    const rnBtnStyle = JSON.parse(rnBtn.dataset.style || '{}');
    expect(rnBtnStyle.backgroundColor).toBe('#3B82F6');
    expect(rnBtnStyle).not.toHaveProperty('color');

    const rnBtnLabel = rnBtn.querySelector('[data-part="label"]') as HTMLElement;
    const rnLabelStyle = JSON.parse(rnBtnLabel.dataset.style || '{}');
    expect(rnLabelStyle.color).toBe('#FFFFFF');

    // 2. Verify RN Switch elastic press elongation & Haptics + MotionDriver
    await act(async () => {
      capturedPressables.get('track')?.onPressIn?.();
    });
    const thumbPressed = container.querySelector('[data-part="thumb"]') as HTMLElement;
    expect(JSON.parse(thumbPressed.dataset.style || '{}').width).toBe(29);

    await act(async () => {
      capturedPressables.get('track')?.onPress?.();
    });
    expect(haptics.selection).toHaveBeenCalledTimes(1);
    expect(motion.onSpringTransition).toHaveBeenCalledWith(
      expect.objectContaining({ target: 'switch.thumb', toValue: 20 })
    );

    // 3. Verify Sheet mounted in PortalHost & activated scale-behind on root surface
    const rnRoot = container.querySelector('[data-monok-rn-root="true"]') as HTMLElement;
    expect(rnRoot.dataset.sheetActive).toBe('true');
    const portalHost = container.querySelector('[data-monok-portal-host="true"]') as HTMLElement;
    expect(portalHost.querySelector('[data-presentation="sheet"]')).not.toBeNull();

    // 4. Verify rubber-band helper & Android BackHandler interception
    expect(computeRubberBandOffset(-50)).toBe(-10);
    expect(computeRubberBandOffset(60)).toBe(60);

    expect(backHandlers.size).toBe(1);
    await act(async () => {
      for (const fn of backHandlers) fn();
    });
    expect(onSheetChange).toHaveBeenCalledWith(false, 'back-button');
    expect(rnRoot.dataset.sheetActive).toBe('false');

    await act(async () => {
      root.unmount();
    });
  });
});
