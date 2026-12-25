import { afterEach, describe, expect, it, vi } from 'vitest';
import { getOverlayManager } from '@monok-ui/dom';

afterEach(() => {
  document.body.innerHTML = '';
  document.body.style.overflow = '';
});

describe('MUI-P-048: OverlayManager IME Escape guard & returnFocusTo preservation', () => {
  it('ignores Escape during IME composition and closes normally afterwards', () => {
    const onClose = vi.fn();
    const mgr = getOverlayManager(document);
    const cleanup = mgr.register({ id: 'ime-dlg', onRequestClose: onClose });

    const imeEsc = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    Object.defineProperty(imeEsc, 'isComposing', { value: true });
    window.dispatchEvent(imeEsc);
    expect(onClose).not.toHaveBeenCalled();

    const ime229 = new KeyboardEvent('keydown', { key: 'Escape', keyCode: 229, bubbles: true, cancelable: true });
    window.dispatchEvent(ime229);
    expect(onClose).not.toHaveBeenCalled();

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    expect(onClose).toHaveBeenCalledTimes(1);
    cleanup();
  });

  it('preserves original returnFocusTo when re-registering an existing layer id', () => {
    const trigger = document.createElement('button');
    document.body.appendChild(trigger);
    trigger.focus();

    const modal = document.createElement('div');
    const innerInput = document.createElement('input');
    modal.appendChild(innerInput);
    document.body.appendChild(modal);

    const mgr = getOverlayManager(document);
    const c1 = mgr.register({ id: 're-reg', contentEl: modal, onRequestClose: () => {} });
    innerInput.focus();
    expect(document.activeElement).toBe(innerInput);

    // Re-registering same layer id must preserve `trigger`, NOT overwrite with `innerInput`
    const c2 = mgr.register({ id: 're-reg', contentEl: modal, onRequestClose: () => {} });
    c1();
    c2();
    expect(document.activeElement).toBe(trigger);
  });
});
