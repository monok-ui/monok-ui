import React, { act, createElement as h, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { Accordion, Alert, Button, Chip, Message, MonokNativeProvider, setRnPrimitives, Tabs, type RnPrimitives } from '@monok-ui/react-native';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const host = (tag: string) => ({ children }: { children?: ReactNode }) => h(tag, null, children);

beforeEach(() =>
  setRnPrimitives({
    View: host('x-view'),
    Text: host('x-text'),
    Pressable: host('x-pressable'),
    BackHandler: { addEventListener: () => ({ remove() {} }) },
    Platform: { OS: 'ios' },
  } as RnPrimitives)
);
afterEach(() => setRnPrimitives(null));

/** Words that React Native would crash on: "Text strings must be rendered within a <Text> component". */
async function looseText(element: ReactNode): Promise<string[]> {
  const container = document.createElement('div');
  const root = createRoot(container);
  await act(async () => root.render(h(MonokNativeProvider, null, element)));
  const loose: string[] = [];
  const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (node.textContent && !node.parentElement!.closest('x-text')) loose.push(node.textContent);
  }
  expect(container.textContent).toContain('42');
  await act(async () => root.unmount());
  return loose;
}

/** `Order {42}` in JSX is a list of two children, not one string. */
const split = ['Order ', 42];

it.each([
  ['Button', () => h(Button, null, ...split)],
  ['Chip', () => h(Chip, null, ...split)],
  ['Message', () => h(Message, { from: 'me' }, ...split)],
  ['Alert', () => h(Alert, { title: split }, ...split)],
  ['Tabs', () => h(Tabs, { items: [{ value: 'a', label: 'A', content: 'Order 42' }] })],
  ['Accordion', () => h(Accordion, { items: [{ value: 'a', title: 'A', content: split }], defaultValue: ['a'] })],
])('%s wraps words in a Text', async (_name, element) => {
  expect(await looseText(element() as ReactNode)).toEqual([]);
});
