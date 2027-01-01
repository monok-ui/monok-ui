import { afterEach, describe, expect, it, vi } from 'vitest';

const OVERLAY_MANAGER_KEY = Symbol.for('monok-ui.overlay-manager');

describe('shared OverlayManager across separate @monok-ui/dom module copies', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    document.body.style.overflow = '';
    document.body.style.paddingRight = '';
    vi.resetModules();
  });

  it('stores one non-enumerable manager on the document and shares Escape and scroll lock', async () => {
    const copyA = await import('@monok-ui/dom/overlay-manager');
    vi.resetModules();
    const copyB = await import('@monok-ui/dom/overlay-manager');

    expect(copyA).not.toBe(copyB);
    expect(copyA.getOverlayManager).not.toBe(copyB.getOverlayManager);

    const managerA = copyA.getOverlayManager(document);
    const managerB = copyB.getOverlayManager(document);
    expect(managerA).toBe(managerB);

    const descriptor = Object.getOwnPropertyDescriptor(document, OVERLAY_MANAGER_KEY);
    expect(descriptor).toBeDefined();
    expect(descriptor?.enumerable).toBe(false);
    expect(descriptor?.value).toBe(managerA);
    expect(Object.keys(document)).not.toContain(String(OVERLAY_MANAGER_KEY));

    const bottomEl = document.createElement('div');
    bottomEl.tabIndex = -1;
    const topEl = document.createElement('div');
    topEl.tabIndex = -1;
    document.body.append(bottomEl, topEl);

    const onCloseBottom = vi.fn();
    const onCloseTop = vi.fn();

    const closeBottom = managerA.register({
      id: 'shared-test-bottom',
      contentEl: bottomEl,
      modal: true,
      lockScroll: true,
      onRequestClose: onCloseBottom,
    });
    const closeTop = managerB.register({
      id: 'shared-test-top',
      contentEl: topEl,
      modal: true,
      lockScroll: true,
      onRequestClose: onCloseTop,
    });

    try {
      expect(managerA.getStackIds()).toEqual(['shared-test-bottom', 'shared-test-top']);
      expect(managerB.getScrollLockCount()).toBe(2);
      expect(document.body.style.overflow).toBe('hidden');

      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      expect(onCloseTop).toHaveBeenCalledTimes(1);
      expect(onCloseTop).toHaveBeenCalledWith('escape');
      expect(onCloseBottom).not.toHaveBeenCalled();

      closeTop();
      expect(managerA.getScrollLockCount()).toBe(1);
      expect(document.body.style.overflow).toBe('hidden');

      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      expect(onCloseBottom).toHaveBeenCalledTimes(1);
      expect(onCloseBottom).toHaveBeenCalledWith('escape');

      closeBottom();
      expect(managerB.getScrollLockCount()).toBe(0);
      expect(document.body.style.overflow).toBe('');
      expect(managerA.getStackIds()).toEqual([]);
    } finally {
      closeTop();
      closeBottom();
    }
  });
});
