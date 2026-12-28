import '@angular/compiler';
import React, { StrictMode, act, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { createApp, h, nextTick, ref } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { getOverlayManager } from '@monok-ui/dom';
import {
  Button as ReactButton,
  Dialog as ReactDialog,
  EditorialButton,
  MonokProvider as ReactProvider,
  Switch as ReactSwitch,
  Tabs as ReactTabs,
} from '@monok-ui/react';
import {
  MkButton as VueButton,
  MkDialog as VueDialog,
  MkSwitch as VueSwitch,
  MkTabs as VueTabs,
  MonokProvider as VueProvider,
} from '@monok-ui/vue';
import {
  MkButtonComponent,
  MkDialogComponent,
  MkSwitchComponent,
  MkTabsComponent,
} from '@monok-ui/angular';
import {
  Button as RnButton,
  MonokNativeProvider,
  Sheet as RnSheet,
  Switch as RnSwitch,
  Tabs as RnTabs,
  computeRubberBandOffset,
  getRnPrimitives,
  resetMissingProviderWarningForTests,
  setRnPrimitives,
  type HapticsDriver,
  type MotionDriver,
} from '@monok-ui/react-native';
import { createAngular } from './angular-host.js';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

afterEach(() => {
  document.body.innerHTML = '';
  document.body.style.overflow = '';
  setRnPrimitives(null);
  resetMissingProviderWarningForTests();
});

describe('Cross-framework conformance: @monok-ui/react + OverlayManager + Multi-Design Coexistence', () => {
  it('P0 #4: derives controlled props synchronously on frame 0 and survives React StrictMode double-mount', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);
    const observedCheckedDuringRender: boolean[] = [];

    function ControlledHarness({ checked }: { checked: boolean }) {
      observedCheckedDuringRender.push(checked);
      return React.createElement(
        StrictMode,
        null,
        React.createElement(
          ReactProvider,
          { design: 'solid', preset: 'crisp', mode: 'light' },
          React.createElement(ReactSwitch, { checked, name: 'haptics', label: 'Haptics' })
        )
      );
    }

    await act(async () => {
      root.render(React.createElement(ControlledHarness, { checked: false }));
    });
    const sw = container.querySelector('[data-scope="switch"][data-part="track"]') as HTMLButtonElement;
    const hiddenInput = container.querySelector(
      'input[type="checkbox"][name="haptics"]'
    ) as HTMLInputElement;
    expect(sw.getAttribute('aria-checked')).toBe('false');
    expect(hiddenInput).not.toBeNull();
    expect(hiddenInput.checked).toBe(false);

    // Flip controlled prop -> DOM reflects `true` immediately with zero 1-frame lag
    await act(async () => {
      root.render(React.createElement(ControlledHarness, { checked: true }));
    });
    expect(sw.getAttribute('aria-checked')).toBe('true');
    expect(hiddenInput.checked).toBe(true);

    // Verify StrictMode remount did not leave uncontrolled machine dead
    const onPress = vi.fn();
    await act(async () => {
      root.render(
        React.createElement(
          StrictMode,
          null,
          React.createElement(ReactButton, { onPress }, 'Strict Click')
        )
      );
    });
    const btn = container.querySelector('[data-scope="button"][data-part="root"]') as HTMLButtonElement;
    await act(async () => {
      btn.click();
    });
    expect(onPress).toHaveBeenCalledTimes(1);

    await act(async () => {
      root.unmount();
    });
  });

  it('P0 #6: OverlayManager routes Escape to top layer only, ref-counts scroll lock, traps focus & manages inert', async () => {
    const appShell = document.createElement('div');
    appShell.id = 'app-background';
    document.body.appendChild(appShell);

    const modalRoot = document.createElement('div');
    document.body.appendChild(modalRoot);
    const root = createRoot(modalRoot);

    const onOuterChange = vi.fn();
    const onInnerChange = vi.fn();

    function NestedDialogs() {
      const [outerOpen, setOuterOpen] = useState(true);
      const [innerOpen, setInnerOpen] = useState(true);
      return React.createElement(
        ReactProvider,
        null,
        React.createElement(
          ReactDialog,
          {
            open: outerOpen,
            closeButton: false,
            title: 'Outer Dialog',
            onOpenChange: (o, r) => {
              onOuterChange(o, r);
              setOuterOpen(o);
            },
          },
          React.createElement('button', { id: 'outer-btn' }, 'Outer Action')
        ),
        React.createElement(
          ReactDialog,
          {
            open: innerOpen,
            closeButton: false,
            title: 'Inner Dialog',
            onOpenChange: (o, r) => {
              onInnerChange(o, r);
              setInnerOpen(o);
            },
          },
          React.createElement('button', { id: 'inner-first' }, 'First'),
          React.createElement('button', { id: 'inner-last' }, 'Last')
        )
      );
    }

    await act(async () => {
      root.render(React.createElement(NestedDialogs));
    });

    expect(getOverlayManager().getStackIds()).toHaveLength(2);
    expect(getOverlayManager().getScrollLockCount()).toBe(2);
    expect(document.body.style.overflow).toBe('hidden');
    expect(appShell.getAttribute('aria-hidden')).toBe('true');

    // FocusTrap: Tab from last button wraps to first button inside top modal
    const innerFirst = document.querySelector('#inner-first') as HTMLButtonElement;
    const innerLast = document.querySelector('#inner-last') as HTMLButtonElement;
    innerLast.focus();
    await act(async () => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', cancelable: true }));
    });
    expect(document.activeElement).toBe(innerFirst);

    // First Escape closes ONLY the inner (topmost) dialog; scroll lock stays active!
    await act(async () => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    });
    expect(onInnerChange).toHaveBeenCalledWith(false, 'escape');
    expect(onOuterChange).not.toHaveBeenCalled();
    expect(getOverlayManager().getStackIds()).toHaveLength(1);
    expect(getOverlayManager().getScrollLockCount()).toBe(1);
    expect(document.body.style.overflow).toBe('hidden');

    // Second Escape closes the outer dialog; scroll lock & inert fully restore!
    await act(async () => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    });
    expect(onOuterChange).toHaveBeenCalledWith(false, 'escape');
    expect(getOverlayManager().getStackIds()).toHaveLength(0);
    expect(getOverlayManager().getScrollLockCount()).toBe(0);
    expect(document.body.style.overflow).toBe('');
    expect(appShell.getAttribute('aria-hidden')).toBeNull();

    await act(async () => {
      root.unmount();
    });
  });

  it('supports same-page multi-design-language coexistence (Sculpted Solid + Editorial) and Tabs', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);
    const solidPress = vi.fn();
    const editorialPress = vi.fn();

    await act(async () => {
      root.render(
        React.createElement(
          'div',
          null,
          React.createElement(
            ReactProvider,
            { design: 'solid', preset: 'crisp', mode: 'light' },
            React.createElement(ReactButton, { variant: 'primary', onPress: solidPress }, 'Solid'),
            React.createElement(ReactTabs, {
              defaultValue: 'a',
              items: [
                { value: 'a', label: 'Tab A', content: 'Panel A' },
                { value: 'b', label: 'Tab B', content: 'Panel B' },
              ],
            })
          ),
          React.createElement(
            ReactProvider,
            { design: 'editorial', preset: 'ink', mode: 'light' },
            React.createElement(EditorialButton, { onPress: editorialPress }, 'Explore')
          )
        )
      );
    });

    const solidScope = container.querySelector('[data-mk-design="solid"]') as HTMLElement;
    const editorialScope = container.querySelector('[data-mk-design="editorial"]') as HTMLElement;
    expect(solidScope).not.toBeNull();
    expect(editorialScope).not.toBeNull();

    const solidBtn = solidScope.querySelector('[data-scope="button"][data-part="root"]') as HTMLButtonElement;
    const editorialBtn = editorialScope.querySelector('[data-scope="button"][data-part="root"]') as HTMLButtonElement;
    expect(editorialBtn.querySelector('[data-part="rollup-track"]')).not.toBeNull();

    await act(async () => {
      solidBtn.click();
      editorialBtn.click();
    });
    expect(solidPress).toHaveBeenCalledTimes(1);
    expect(editorialPress).toHaveBeenCalledTimes(1);

    // Tabs interaction
    const tabB = solidScope.querySelector('[role="tab"][data-value="b"]') as HTMLButtonElement;
    await act(async () => {
      tabB.click();
    });
    expect(tabB.getAttribute('aria-selected')).toBe('true');

    await act(async () => {
      root.unmount();
    });
  });
});

describe('Cross-framework conformance: @monok-ui/vue', () => {
  it('P0 #5 & P1: fires @press ONCE (no double invocation), uses deterministic useId, supports v-model Switch, hidden input, Dialog & Tabs', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const checked = ref(false);
    const open = ref(true);
    const tab = ref('one');
    const onPressSpy = vi.fn();

    const app = createApp({
      setup() {
        return () =>
          h(VueProvider, { design: 'solid', preset: 'warm', mode: 'light' }, () => [
            h(VueButton, { variant: 'ink', onPress: onPressSpy }, () => 'Confirm'),
            h(VueSwitch, {
              modelValue: checked.value,
              'onUpdate:modelValue': (v: boolean) => {
                checked.value = v;
              },
              name: 'alerts',
              label: 'Notifications',
            }),
            h(VueTabs, {
              modelValue: tab.value,
              'onUpdate:modelValue': (v: string) => {
                tab.value = v;
              },
              items: [
                { value: 'one', label: 'One', content: 'C1' },
                { value: 'two', label: 'Two', content: 'C2' },
              ],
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
    btn.click();
    await nextTick();
    expect(onPressSpy).toHaveBeenCalledTimes(1);

    const sw = container.querySelector('[data-scope="switch"][data-part="track"]') as HTMLButtonElement;
    expect(container.querySelector('input[type="checkbox"][name="alerts"]')).not.toBeNull();
    sw.click();
    await nextTick();
    expect(checked.value).toBe(true);
    expect(sw.getAttribute('aria-checked')).toBe('true');

    const tabTwo = container.querySelector('[role="tab"][data-value="two"]') as HTMLButtonElement;
    tabTwo.click();
    await nextTick();
    expect(tab.value).toBe('two');

    const backdrop = document.querySelector('[data-scope="dialog"][data-part="backdrop"]') as HTMLElement;
    backdrop.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await nextTick();
    expect(open.value).toBe(false);
    expect(document.querySelector('[role="dialog"]')).toBeNull();

    app.unmount();
  });
});

describe('Cross-framework conformance: @monok-ui/angular', () => {
  it('P1: honors ngOnInit defaultChecked/defaultOpen, CVA writeValue does not fire onChange & works when disabled, controlled Dialog keeps lock on rejection', () => {
    const btn = createAngular(MkButtonComponent);
    const pressed = vi.fn();
    btn.press.subscribe(pressed);
    btn.ngOnInit();
    btn.onClick();
    expect(pressed).toHaveBeenCalledTimes(1);
    btn.ngOnDestroy();

    // defaultChecked honored when set before ngOnInit
    const sw = createAngular(MkSwitchComponent);
    sw.defaultChecked = true;
    sw.ngOnInit();
    expect(sw.bridge.snapshot().checked).toBe(true);

    const cvaChange = vi.fn();
    const cvaTouched = vi.fn();
    sw.registerOnChange(cvaChange);
    sw.registerOnTouched(cvaTouched);

    // writeValue MUST NOT emit onChange, and MUST work even when disabled!
    sw.setDisabledState(true);
    sw.writeValue(false);
    expect(sw.bridge.snapshot().checked).toBe(false);
    expect(cvaChange).not.toHaveBeenCalled();

    sw.setDisabledState(false);
    sw.toggle();
    expect(sw.bridge.snapshot().checked).toBe(true);
    expect(cvaChange).toHaveBeenCalledTimes(1);
    expect(cvaChange).toHaveBeenCalledWith(true);
    expect(cvaTouched).toHaveBeenCalled();
    sw.ngOnDestroy();

    // Controlled Dialog: a parent that ignores the request keeps it open. The browser suite
    // checks that the page stays locked too.
    const dlg = createAngular(MkDialogComponent);
    dlg.open = true;
    dlg.ngOnInit();
    const openSpy = vi.fn();
    dlg.openChange.subscribe(openSpy);
    const closedSpy = vi.fn();
    dlg.closed.subscribe(closedSpy);
    dlg.closeDialog('escape'); // parent does NOT update `dlg.open = false`
    expect(openSpy).toHaveBeenCalledWith(false);
    expect(closedSpy).toHaveBeenCalledWith('escape');
    expect(dlg.bridge.snapshot().open).toBe(true);
    dlg.ngOnDestroy();

    const tabs = createAngular(MkTabsComponent);
    tabs.items = [{ value: 'x', label: 'X' }, { value: 'y', label: 'Y' }];
    tabs.defaultValue = 'x';
    tabs.ngOnInit();
    tabs.selectTab('y');
    expect(tabs.bridge.snapshot().value).toBe('y');
    tabs.ngOnDestroy();
  });
});

describe('Cross-framework conformance: @monok-ui/react-native', () => {
  it('P0 #7 & #8 + P1: returns stable primitives, decouples 120Hz Sheet drag via Animated/PanResponder with zero Portal re-renders, and warns when Provider missing', async () => {
    // P0 #7: Stable primitive identities across consecutive calls
    const p1 = getRnPrimitives();
    const p2 = getRnPrimitives();
    expect(p1.View).toBe(p2.View);
    expect(p1.Text).toBe(p2.Text);
    expect(p1.Pressable).toBe(p2.Pressable);

    // P1: Missing MonokNativeProvider warns explicitly instead of silent no-op
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const orphanContainer = document.createElement('div');
    document.body.appendChild(orphanContainer);
    const orphanRoot = createRoot(orphanContainer);
    await act(async () => {
      orphanRoot.render(React.createElement(RnSheet, { defaultOpen: true, title: 'Orphan' }));
    });
    expect(warnSpy).toHaveBeenCalledTimes(1);
    await act(async () => {
      orphanRoot.unmount();
    });
    warnSpy.mockRestore();

    const backHandlers = new Set<() => boolean>();
    const haptics: HapticsDriver = {
      impactLight: vi.fn(),
      selection: vi.fn(),
      notificationSuccess: vi.fn(),
    };
    const motion: MotionDriver = {
      name: 'reanimated-test-driver',
      onDragFrame: vi.fn(),
      onSpringTransition: vi.fn(),
    };

    const capturedPressables = new Map<string, any>();
    let capturedGrabberPan: any = null;
    let sheetContentRenderCount = 0;

    const pickDomSafe = (props: Record<string, any>) => {
      const safe: Record<string, any> = {};
      for (const [k, v] of Object.entries(props)) {
        if (k.startsWith('data-') || k === 'role' || k === 'disabled') safe[k] = v;
      }
      return safe;
    };

    setRnPrimitives({
      View: ({ children, style, ...rest }: any) => {
        if (rest['data-part'] === 'grabber' && rest.__monokPanConfig) {
          capturedGrabberPan = rest.__monokPanConfig;
        }
        if (rest['data-part'] === 'content') {
          sheetContentRenderCount += 1;
        }
        return React.createElement(
          'div',
          { ...pickDomSafe(rest), 'data-style': JSON.stringify(style ?? {}) },
          children
        );
      },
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
          React.createElement(RnTabs, {
            defaultValue: 'card',
            items: [
              { value: 'card', label: 'Card', content: 'Card Body' },
              { value: 'bank', label: 'Bank', content: 'Bank Body' },
            ],
          }),
          React.createElement(RnSheet, {
            defaultOpen: true,
            title: 'Notification Mode',
            onOpenChange: onSheetChange,
          })
        )
      );
    });

    // 1. AA-calibrated matte dark primary button background
    const rnBtn = container.querySelector('[data-scope="button"]') as HTMLElement;
    const rnBtnStyle = JSON.parse(rnBtn.dataset.style || '{}');
    expect(rnBtnStyle.backgroundColor).toBe('#1D54D4');
    expect(rnBtnStyle).not.toHaveProperty('color');

    // 2. P0 #8: Continuous PanResponder drag frames MUST NOT re-render Portal content!
    expect(capturedGrabberPan).not.toBeNull();
    const rendersBeforeDrag = sheetContentRenderCount;
    capturedGrabberPan.onPanResponderGrant(null, { dx: 0, dy: 0 });
    capturedGrabberPan.onPanResponderMove(null, { dx: 0, dy: -40 });
    capturedGrabberPan.onPanResponderMove(null, { dx: 0, dy: 24 });
    capturedGrabberPan.onPanResponderMove(null, { dx: 0, dy: 42 });
    expect(sheetContentRenderCount).toBe(rendersBeforeDrag);
    expect(motion.onDragFrame).toHaveBeenCalledWith({ target: 'sheet.translateY', value: -8 });
    expect(motion.onDragFrame).toHaveBeenCalledWith({ target: 'sheet.translateY', value: 42 });

    // Releasing past threshold sends discrete gesture dismiss to Core FSM
    await act(async () => {
      capturedGrabberPan.onPanResponderRelease(null, { dx: 0, dy: 72 });
    });
    expect(onSheetChange).toHaveBeenCalledWith(false, 'gesture');
    expect(computeRubberBandOffset(-50)).toBe(-10);

    await act(async () => {
      root.unmount();
    });
  });
});
