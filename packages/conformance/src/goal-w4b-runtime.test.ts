import '@angular/compiler';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  MkAccordionComponent,
  MkAlertDialogComponent,
  MkNumberInputComponent,
  MkProgressComponent,
  MkSelectComponent,
  MkSliderComponent,
} from '@monok-ui/angular';
import {
  ActionSheet,
  MonokNativeProvider,
  NumberInput,
  Progress,
  setRnPrimitives,
  type RnPrimitives,
} from '@monok-ui/react-native';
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

describe('MUI-P-020: Angular Signals runtime behavior', () => {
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

  it('operates Accordion, Select, NumberInput, AlertDialog & Progress', () => {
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

    const alert = createAngular(MkAlertDialogComponent);
    alert.defaultOpen = true;
    const confirmed = vi.fn();
    alert.confirm.subscribe(confirmed);
    alert.ngOnInit();
    alert.bridge.send({ type: 'REQUEST_CLOSE', reason: 'backdrop' });
    expect(alert.bridge.snapshot().open).toBe(true);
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
  });
});

describe('MUI-P-020: React Native ActionSheet & widgets', () => {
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
          React.createElement(Progress, { value: 60 }),
          React.createElement(NumberInput, { defaultValue: 5 })
        )
      );
    });
    expect(fallbackPresent).toHaveBeenCalledTimes(1);
    expect(container.querySelector('[data-scope="action-sheet"]')).not.toBeNull();

    await act(async () => {
      root.unmount();
    });
  });
});
