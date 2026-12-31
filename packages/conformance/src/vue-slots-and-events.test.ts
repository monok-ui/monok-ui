import { createApp, h, nextTick, type Component } from 'vue';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { MkInput, MkNumberInput, MkSelect, MkSidebar, MkTextarea } from '@monok-ui/vue';

let container: HTMLElement;
let unmount = () => {};

function mount(component: Component, props: Record<string, unknown>, slots: Record<string, () => unknown> = {}): void {
  const app = createApp({ render: () => h(component as never, props, slots as never) });
  app.mount(container);
  unmount = () => app.unmount();
}

beforeEach(() => {
  container = document.createElement('div');
  document.body.append(container);
});
afterEach(() => {
  unmount();
  container.remove();
  vi.restoreAllMocks();
});

it.each([
  ['MkInput', MkInput, {}],
  ['MkTextarea', MkTextarea, {}],
  ['MkNumberInput', MkNumberInput, {}],
  ['MkSelect', MkSelect, { items: [] }],
] as const)('%s marks the field invalid for an error in the slot', (_name, component, props) => {
  mount(component as Component, { label: 'Field', ...props }, { error: () => 'Enter a value' });
  const field = container.querySelector('input, textarea') ?? container.querySelector('button')!;
  expect(container.textContent).toContain('Enter a value');
  expect(field.getAttribute('aria-invalid')).toBe('true');
});

it('MkSidebar tells when it opens or closes, also without v-model:open', async () => {
  // A narrow screen: the panel covers the page, and choosing a place closes it.
  let narrow = false;
  vi.spyOn(window, 'matchMedia').mockImplementation(
    (media: string) => ({ media, get matches() { return narrow; }, addEventListener: (_: string, run: () => void) => (change = run), removeEventListener() {} }) as never
  );
  let change = () => {};
  const onUpdate = vi.fn();
  mount(MkSidebar, { label: 'Main', groups: [{ items: [{ value: 'inbox', label: 'Inbox' }] }], 'onUpdate:open': onUpdate });
  await nextTick();
  expect(onUpdate).not.toHaveBeenCalled();
  narrow = true;
  change();
  expect(onUpdate).toHaveBeenLastCalledWith(false);
  expect(onUpdate).toHaveBeenCalledTimes(1);
});
