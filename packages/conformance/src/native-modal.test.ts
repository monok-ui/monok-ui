import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, expect, it } from 'vitest';
import { Dialog, MonokNativeProvider, setRnPrimitives, type RnPrimitives } from '@monok-ui/react-native';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

/** Keeps only what the test reads: Android's switch for hiding a view from TalkBack. */
const Host = ({ children, importantForAccessibility, role, 'aria-label': label }: any) =>
  React.createElement('div', { 'data-readers': importantForAccessibility, role, 'aria-label': label }, children);

afterEach(() => setRnPrimitives(null));

it('hides everything behind the top dialog from Android screen readers', async () => {
  setRnPrimitives({
    View: Host,
    Text: Host,
    Pressable: Host,
    BackHandler: { addEventListener: () => ({ remove() {} }) },
    Platform: { OS: 'android' },
  } as RnPrimitives);
  const container = document.createElement('div');
  const root = createRoot(container);
  const render = (first: boolean, second: boolean) =>
    act(async () =>
      root.render(
        React.createElement(
          MonokNativeProvider,
          null,
          React.createElement('p', null, 'page'),
          React.createElement(Dialog, { title: 'First', open: first }),
          React.createElement(Dialog, { title: 'Second', open: second })
        )
      )
    );
  const hidden = (selector: string) =>
    container.querySelector(selector)!.closest('[data-readers="no-hide-descendants"]') !== null;

  await render(false, false);
  expect(hidden('p')).toBe(false);
  await render(true, false);
  expect(hidden('p')).toBe(true);
  expect(hidden('[aria-label="First"]')).toBe(false);
  await render(true, true);
  expect(hidden('[aria-label="First"]')).toBe(true);
  expect(hidden('[aria-label="Second"]')).toBe(false);
  await render(true, false);
  expect(hidden('[aria-label="First"]')).toBe(false);
  await render(false, false);
  expect(hidden('p')).toBe(false);
  await act(async () => root.unmount());
});
