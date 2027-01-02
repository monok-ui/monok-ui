import { afterEach, expect, it } from 'vitest';
import { getOverlayManager, OVERLAY_POLICY } from '@monok-ui/dom';

afterEach(() => {
  document.body.innerHTML = '';
});

it('keeps Tab inside a dialog among the elements that are shown', () => {
  document.body.innerHTML = `
    <div id="panel" tabindex="-1">
      <button style="visibility: hidden">Hidden</button>
      <button id="first">First</button>
      <button id="last">Last</button>
      <div style="display: none"><button>Not there</button></div>
    </div>`;
  const close = getOverlayManager().register({
    ...OVERLAY_POLICY.dialog,
    id: 'shown',
    contentEl: document.getElementById('panel')!,
    onRequestClose: () => {},
  });
  const tab = (shiftKey = false) =>
    document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', shiftKey, bubbles: true, cancelable: true }));

  document.getElementById('last')!.focus();
  tab();
  expect(document.activeElement?.id).toBe('first');
  tab(true);
  expect(document.activeElement?.id).toBe('last');
  close();
});
