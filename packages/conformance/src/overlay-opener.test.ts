import { afterEach, expect, it } from 'vitest';
import { getOverlayManager, OVERLAY_POLICY } from '@monok-ui/dom';

afterEach(() => {
  document.body.innerHTML = '';
});

function openAndClose(): void {
  const panel = document.createElement('div');
  panel.tabIndex = -1;
  document.body.append(panel);
  const close = getOverlayManager().register({
    ...OVERLAY_POLICY.dialog,
    id: 'opener',
    contentEl: panel,
    onRequestClose: () => {},
  });
  expect(document.activeElement).toBe(panel);
  close();
}

const press = (element: Element) =>
  element.dispatchEvent(new Event('pointerdown', { bubbles: true, composed: true }));

it('returns focus to the pressed button when the browser did not focus it', () => {
  getOverlayManager();
  document.body.innerHTML = '<main tabindex="-1"><button id="open"><span>Open</span></button></main>';
  press(document.querySelector('span')!);
  openAndClose();
  expect(document.activeElement?.id).toBe('open');

  document.querySelector('main')!.focus();
  press(document.querySelector('span')!);
  openAndClose();
  expect(document.activeElement?.id).toBe('open');
});

it('prefers the focused element over an earlier press', () => {
  getOverlayManager();
  document.body.innerHTML = '<button id="pressed"></button><button id="focused"></button>';
  press(document.querySelector('#pressed')!);
  document.querySelector<HTMLElement>('#focused')!.focus();
  openAndClose();
  expect(document.activeElement?.id).toBe('focused');
});
