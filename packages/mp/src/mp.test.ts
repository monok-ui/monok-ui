import { describe, expect, it, vi } from 'vitest';
import {
  buildMpDesignClasses,
  createIndexBarModel,
  createMpOverlayHost,
  getMpButtonProps,
  getMpSwitchProps,
  getMpTargetCapabilities,
} from './index.js';

describe('@monok-ui/mp OverlayHost & WXSS helpers', () => {
  it('enforces single WeChat <page-container> slot with LIFO stacking and controlled dismiss', () => {
    const host = createMpOverlayHost();
    const sheet1Request = vi.fn();
    const sheet1DidDismiss = vi.fn();
    const sheet2Request = vi.fn();
    const sheet2WillDismiss = vi.fn();
    const sheet2DidDismiss = vi.fn();

    const p1 = host.present({
      id: 'filter-sheet',
      allowInteractiveDismiss: true,
      onRequestClose: sheet1Request,
      onDidDismiss: sheet1DidDismiss,
    });
    const p2 = host.present({
      id: 'unsaved-form-sheet',
      allowInteractiveDismiss: false,
      onRequestClose: sheet2Request,
      onWillDismiss: sheet2WillDismiss,
      onDidDismiss: sheet2DidDismiss,
    });

    // Only topmost overlay drives the single <page-container>
    expect(host.getSnapshot()).toEqual({
      showPageContainer: true,
      activeOverlayId: 'unsaved-form-sheet',
      activePresentationId: p2,
      stackDepth: 2,
      allowInteractiveDismiss: false,
    });

    // Attempting leave when allowInteractiveDismiss=false notifies JS without popping
    const allowed = host.handleLeaveAttempt('gesture');
    expect(allowed).toBe(false);
    expect(sheet2Request).toHaveBeenCalledWith('gesture', p2);
    expect(host.getSnapshot().activeOverlayId).toBe('unsaved-form-sheet');

    // Explicit JS approval triggers willDismiss -> pop -> didDismiss and promotes p1
    host.approveDismiss(p2);
    expect(sheet2WillDismiss).toHaveBeenCalledWith(p2);
    expect(sheet2DidDismiss).toHaveBeenCalledWith(p2);
    expect(host.getSnapshot().activeOverlayId).toBe('filter-sheet');
    expect(host.getSnapshot().activePresentationId).toBe(p1);

    host.approveDismiss(p1);
    expect(sheet1DidDismiss).toHaveBeenCalledWith(p1);
    expect(host.getSnapshot().showPageContainer).toBe(false);
  });

  it('builds WXSS-safe classes and zero-lag hover-class button props', () => {
    expect(buildMpDesignClasses('solid', 'crisp', 'dark')).toBe(
      'mk-design-solid mk-design-solid--crisp mk-mode-dark'
    );
    const btn = getMpButtonProps({ variant: 'primary', size: 'md', state: 'idle' });
    expect(btn.class).toContain('mk-solid-button__root');
    expect(btn.hoverClass).toBe('mk-pressed');
    expect(btn.hoverStartTime).toBe(0);

    const sw = getMpSwitchProps({ checked: true });
    expect(sw.trackClass).toContain('mk-state-checked');
    expect(sw.ariaChecked).toBe('true');

    expect(getMpTargetCapabilities('mp-weixin-webview').supportsSinglePageContainer).toBe(true);
    expect(getMpTargetCapabilities('app-vue-ios').supportsUtsNativeBridge).toBe(true);
  });

  it('indexes sections, clamps jumps, resolves ratios, and syncs scrollTop in IndexBar', () => {
    const onActiveChange = vi.fn();
    const model = createIndexBarModel(
      [
        { key: 'A', items: ['Apple', 'Apricot'] },
        { key: 'B', items: ['Banana'] },
        { key: 'C', items: ['Cherry', 'Clementine', 'Date'] },
        { key: 'M & N', label: 'M–N', items: ['Mango'] },
      ],
      { idPrefix: 'city list', onActiveChange }
    );

    const initial = model.getSnapshot();
    expect(initial.activeKey).toBe('A');
    expect(initial.activeIndex).toBe(0);
    expect(initial.anchors[0]?.scrollId).toBe('citylist-A-0');
    expect(initial.anchors[3]?.scrollId).toBe('citylist-MN-3');
    expect(initial.anchors[3]?.label).toBe('M–N');

    const snapshots: string[] = [];
    const unsub = model.subscribe((s) => {
      if (s.activeKey) snapshots.push(s.activeKey);
    });

    // Direct jump & duplicate no-op
    expect(model.jumpTo('C')).toBe(true);
    expect(model.jumpTo('C')).toBe(false);
    expect(model.jumpTo('Z')).toBe(false);
    expect(onActiveChange).toHaveBeenCalledWith('C', 2);

    // Ratio lookup clamps to [0, 1]
    expect(model.jumpByRatio(0.99)).toBe(true);
    expect(model.getSnapshot().activeKey).toBe('M & N');
    expect(model.jumpByRatio(-1)).toBe(true);
    expect(model.getSnapshot().activeKey).toBe('A');

    // Step clamps within bounds
    expect(model.step(1)).toBe(true);
    expect(model.getSnapshot().activeKey).toBe('B');
    expect(model.step(-5)).toBe(true);
    expect(model.getSnapshot().activeKey).toBe('A');

    // scrollTop sync picks last section whose offset <= scrollTop
    expect(model.syncFromScrollTop(245, [0, 120, 240, 480])).toBe(true);
    expect(model.getSnapshot().activeKey).toBe('C');
    expect(model.getSnapshot().activeScrollId).toBe('citylist-C-2');

    // Dragging state toggle notifies cleanly
    model.setDragging(true);
    expect(model.getSnapshot().isDragging).toBe(true);
    model.setDragging(false);
    expect(model.getSnapshot().isDragging).toBe(false);

    unsub();
    expect(snapshots).toContain('C');

    // Removing active section falls back to first anchor
    model.setSections([{ key: 'X', items: ['Xylophone'] }]);
    expect(model.getSnapshot().activeKey).toBe('X');
  });
});
