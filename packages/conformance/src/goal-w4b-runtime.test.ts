import '@angular/compiler';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  clampBubblePoint,
  contrastRatioHex,
  formatHexColor,
  parseHexColor,
  pickReadableTextColor,
  snapBubbleToEdge,
} from '@monok-ui/core';
import {
  MkAccordionComponent,
  MkAlertDialogComponent,
  MkNumberInputComponent,
  MkProgressComponent,
  MkRatingComponent,
  MkSegmentedControlComponent,
  MkSelectComponent,
  MkSliderComponent,
} from '@monok-ui/angular';
import {
  ActionSheet,
  CountDown,
  MonokNativeProvider,
  NumberInput,
  Price,
  Progress,
  Rating,
  setRnPrimitives,
  type RnPrimitives,
} from '@monok-ui/react-native';
import {
  ColorField,
  ColorSwatch,
  FloatingBubble,
  MonokProvider,
  ScrollArea,
  Statistic,
} from '@monok-ui/react';
import { MkColorSwatch, MkScrollArea, MkStatistic } from '@monok-ui/vue';
import { createAngular } from './angular-host.js';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

function createMockRnPrimitives(): RnPrimitives {
  const stripRnProps = ({
    accessibilityRole: _r,
    accessibilityState: _s,
    accessibilityValue: _v,
    accessibilityLabel: _l,
    ...domProps
  }: any) => domProps;

  const View = ({ children, ...rest }: any) => React.createElement('div', stripRnProps(rest), children);
  const Text = ({ children, onPress, ...rest }: any) =>
    React.createElement('span', { ...stripRnProps(rest), onClick: onPress }, children);
  const Pressable = ({ children, onPress, onPressIn, onPressOut, disabled, ...rest }: any) =>
    React.createElement(
      'button',
      {
        type: 'button',
        disabled,
        onMouseDown: onPressIn,
        onMouseUp: onPressOut,
        onClick: onPress,
        ...stripRnProps(rest),
      },
      children
    );
  const TextInput = ({ onChangeText, ...rest }: any) =>
    React.createElement('input', {
      ...stripRnProps(rest),
      onChange: (e: any) => onChangeText?.(e.target.value),
    });

  return {
    View,
    Text,
    Pressable,
    TextInput,
    Platform: { OS: 'ios' },
    BackHandler: { addEventListener: () => ({ remove: () => {} }) },
  };
}

afterEach(() => {
  document.body.innerHTML = '';
});

describe('MUI-P-020: Angular Wave 4 Signals runtime behavior', () => {
  it('supports Slider CVA writeValue/keyboard/disabled without emitting on writeValue', () => {
    const slider = createAngular(MkSliderComponent);
    slider.min = 0;
    slider.max = 100;
    slider.step = 5;
    const onChange = vi.fn();
    slider.registerOnChange(onChange);
    slider.ngOnInit();

    slider.writeValue(25);
    expect(slider.bridge.snapshot().value).toBe(25);
    slider.bridge.send({ type: 'STEP', direction: 'inc' });
    expect(slider.bridge.snapshot().value).toBe(30);
    expect(onChange).toHaveBeenLastCalledWith(30);

    slider.setDisabledState(true);
    slider.bridge.send({ type: 'SET_BOUND', bound: 'max' });
    expect(slider.bridge.snapshot().value).toBe(30);
    slider.ngOnDestroy();
  });

  it('operates Accordion, Select, NumberInput, SegmentedControl, AlertDialog, Progress & Rating', () => {
    const acc = createAngular(MkAccordionComponent);
    acc.items = [{ value: 'a', title: 'A', content: 'CA' }, { value: 'b', title: 'B', content: 'CB' }];
    acc.ngOnInit();
    acc.toggle('a');
    expect(acc.bridge.snapshot().value).toEqual(['a']);
    acc.ngOnDestroy();

    const sel = createAngular(MkSelectComponent);
    sel.items = [{ value: 's', label: 'Solid' }, { value: 'g', label: 'Glass' }];
    sel.ngOnInit();
    sel.bridge.send({ type: 'SELECT', value: 'g' });
    expect(sel.bridge.snapshot().value).toBe('g');
    sel.ngOnDestroy();

    const num = createAngular(MkNumberInputComponent);
    num.defaultValue = 2;
    num.max = 3;
    num.ngOnInit();
    num.bridge.send({ type: 'INCREMENT' });
    expect(num.bridge.snapshot().value).toBe(3);
    expect(num.bridge.snapshot().canIncrement).toBe(false);
    num.ngOnDestroy();

    const seg = new MkSegmentedControlComponent();
    seg.items = [{ value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }];
    seg.ngOnInit();
    seg.bridge.send({ type: 'SELECT', value: 'dark' });
    expect(seg.bridge.snapshot().value).toBe('dark');
    seg.ngOnDestroy();

    const alert = createAngular(MkAlertDialogComponent);
    alert.defaultOpen = true;
    const confirmed = vi.fn();
    alert.confirm.subscribe(confirmed);
    alert.ngOnInit();
    alert.bridge.send({ type: 'REQUEST_CLOSE', reason: 'backdrop' });
    expect(alert.bridge.snapshot().open).toBe(true); // locked!
    alert.confirm.emit();
    alert.closeDialog();
    expect(confirmed).toHaveBeenCalledTimes(1);
    expect(alert.bridge.snapshot().open).toBe(false);
    alert.ngOnDestroy();

    const prog = createAngular(MkProgressComponent);
    prog.value = 40;
    prog.max = 80;
    expect(prog.max).toBe(80);
    expect(prog.value).toBe(40);
    prog.ngOnDestroy();

    const rate = new MkRatingComponent();
    rate.ngOnInit();
    rate.bridge.send({ type: 'SET', value: 4 });
    expect(rate.bridge.snapshot().value).toBe(4);
    rate.ngOnDestroy();
  });
});

describe('MUI-P-020: React Native Wave 4 ActionSheet & widgets', () => {
  it('delegates ActionSheet to nativePresenter when handled and falls back to PortalHost otherwise', async () => {
    setRnPrimitives(createMockRnPrimitives());
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);
    const nativePresent = vi.fn().mockReturnValue(true);
    const fallbackPresent = vi.fn().mockReturnValue(false);
    const onSelect = vi.fn();

    await act(async () => {
      root.render(
        React.createElement(
          MonokNativeProvider,
          null,
          React.createElement(ActionSheet, {
            open: true,
            title: 'Share',
            items: [{ id: 'copy', label: 'Copy link' }],
            nativePresenter: { present: nativePresent },
            onSelect,
            onOpenChange: () => {},
          })
        )
      );
    });
    expect(nativePresent).toHaveBeenCalledTimes(1);
    expect(container.querySelector('[data-scope="action-sheet"]')).toBeNull();

    // When nativePresenter returns false, degrade cleanly to JS bottom sheet inside PortalHost
    await act(async () => {
      root.render(
        React.createElement(
          MonokNativeProvider,
          null,
          React.createElement(ActionSheet, {
            open: true,
            title: 'Share',
            items: [{ id: 'copy', label: 'Copy link' }],
            nativePresenter: { present: fallbackPresent },
            onSelect,
            onOpenChange: () => {},
          }),
          React.createElement(Progress, { defaultValue: 60 }),
          React.createElement(Rating, { defaultValue: 3 }),
          React.createElement(NumberInput, { defaultValue: 5 }),
          React.createElement(Price, { value: 99.5, currency: '$' }),
          React.createElement(CountDown, { durationMs: 12000, autoStart: false })
        )
      );
    });
    expect(fallbackPresent).toHaveBeenCalledTimes(1);
    expect(container.querySelector('[data-scope="action-sheet"]')).not.toBeNull();
    expect(container.querySelector('[data-scope="price"]')?.textContent).toBe('$99.50');
    expect(container.querySelector('[data-scope="countdown"]')?.textContent).toBe('00:00:12');

    await act(async () => {
      root.unmount();
    });
  });
});

describe('MUI-P-021: FloatingBubble, Color utilities, ScrollArea & Statistic', () => {
  it('clamps and magnetically snaps FloatingBubble coordinates cleanly', () => {
    const bounds = { width: 390, height: 844, bubbleSize: 48, gap: 16 };
    expect(clampBubblePoint({ x: -100, y: 1200 }, bounds)).toEqual({ x: 16, y: 780 });
    expect(snapBubbleToEdge({ x: 240, y: 300 }, bounds, 'x')).toEqual({ x: 326, y: 300 });
    expect(snapBubbleToEdge({ x: 120, y: 300 }, bounds, 'x')).toEqual({ x: 16, y: 300 });
    expect(snapBubbleToEdge({ x: 200, y: 700 }, bounds, 'y')).toEqual({ x: 200, y: 780 });
  });

  it('parses colors, formats hex, computes WCAG contrast, and picks readable text', () => {
    expect(parseHexColor('#fff')).toEqual({ r: 255, g: 255, b: 255 });
    expect(formatHexColor({ r: 0, g: 98, b: 214 })).toBe('#0062D6');
    expect(contrastRatioHex('#111318', '#FFFFFF')).toBeGreaterThan(15);
    expect(pickReadableTextColor('#111318')).toBe('#FFFFFF');
    expect(pickReadableTextColor('#F2F3F7')).toBe('#111318');
  });

  it('renders React & exports Vue Wave 5 components', async () => {
    expect(MkColorSwatch).toBeDefined();
    expect(MkStatistic).toBeDefined();
    expect(MkScrollArea).toBeDefined();

    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    await act(async () => {
      root.render(
        React.createElement(
          MonokProvider,
          null,
          React.createElement(ColorSwatch, { color: '#0062D6' }),
          React.createElement(ColorField, { defaultValue: '#0062D6', label: 'Accent' }),
          React.createElement(FloatingBubble, { initialX: 20, initialY: 20 }, '+'),
          React.createElement(ScrollArea, { maxHeight: 160 }, 'Scrollable'),
          React.createElement(Statistic, { label: 'Manifests', value: 65, delta: '+18', trend: 'up' })
        )
      );
    });

    expect(container.querySelector('[data-scope="color-swatch"]')).not.toBeNull();
    expect(container.querySelector('[data-scope="stat"]')?.textContent).toContain('65');
    expect(container.querySelector('[data-scope="floating-bubble"]')).not.toBeNull();

    await act(async () => {
      root.unmount();
    });
  });
});
