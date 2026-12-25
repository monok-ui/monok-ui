import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  Editable,
  LiveRegion,
  MonokNativeProvider,
  setRnPrimitives,
  type RnPrimitives,
} from '@monok-ui/react-native';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function stripRn({
  accessibilityRole: _r,
  accessibilityState: _s,
  accessibilityValue: _v,
  accessibilityLabel: _l,
  accessibilityLiveRegion: _lr,
  ...rest
}: Record<string, unknown>): Record<string, unknown> {
  return rest;
}

describe('Wave 16: React Native Editable & LiveRegion conformance', () => {
  afterEach(() => {
    setRnPrimitives(null);
  });

  it('transitions Editable from preview to TextInput, commits value, and fires haptics', () => {
    const mockPrimitives: RnPrimitives = {
      View: ({ children, accessibilityLiveRegion, ...rest }: any) =>
        React.createElement(
          'div',
          {
            ...stripRn(rest),
            'data-live-region': accessibilityLiveRegion,
          },
          children
        ),
      Text: ({ children, ...rest }: any) => React.createElement('span', stripRn(rest), children),
      Pressable: ({ children, onPress, disabled, ...rest }: any) =>
        React.createElement(
          'button',
          { ...stripRn(rest), type: 'button', disabled, onClick: onPress },
          children
        ),
      TextInput: ({ value, onChangeText, onBlur, onSubmitEditing, ...rest }: any) =>
        React.createElement('input', {
          ...stripRn(rest),
          type: 'text',
          value,
          onChange: (e: any) => onChangeText?.(e.target.value),
          onBlur,
          onKeyDown: (e: any) => {
            if (e.key === 'Enter') onSubmitEditing?.();
          },
        }),
      BackHandler: {
        addEventListener: () => ({ remove: () => {} }),
      },
      Platform: { OS: 'ios' },
    };
    setRnPrimitives(mockPrimitives);

    const selection = vi.fn();
    const onValueCommit = vi.fn();
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    act(() => {
      root.render(
        React.createElement(
          MonokNativeProvider,
          { haptics: { selection } as any },
          React.createElement(
            'div',
            null,
            React.createElement(Editable, { defaultValue: 'Flight NH848', onValueCommit }),
            React.createElement(LiveRegion, { message: 'Gate updated', politeness: 'assertive' })
          )
        )
      );
    });

    const live = container.querySelector('[data-scope="live-region"]');
    expect(live?.getAttribute('data-live-region')).toBe('assertive');

    const preview = container.querySelector('[data-scope="editable"]') as HTMLButtonElement;
    expect(preview.textContent).toBe('Flight NH848');

    act(() => {
      preview.click();
    });
    const input = container.querySelector('input[type="text"]') as HTMLInputElement;
    expect(input).toBeTruthy();

    act(() => {
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!;
      setter.call(input, 'Flight JL006');
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    act(() => {
      input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    });

    expect(onValueCommit).toHaveBeenCalledWith('Flight JL006');
    expect(selection).toHaveBeenCalledTimes(1);
    expect(container.querySelector('[data-scope="editable"]')?.textContent).toBe('Flight JL006');

    act(() => root.unmount());
    container.remove();
  });
});
