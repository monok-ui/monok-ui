import { describe, expect, it, vi } from 'vitest';
import {
  buildMpDesignClasses,
  createCountdownModel,
  createIndexBarModel,
  createMpOverlayHost,
  createSwipeCellModel,
  formatCountdownTime,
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

  it('formats durations and enforces start/pause/reset/step in CountdownModel', () => {
    const formatted = formatCountdownTime(2 * 86_400_000 + 3 * 3_600_000 + 4 * 60_000 + 5_000 + 67, 'DDd HH:mm:ss.SSS');
    expect(formatted).toEqual({
      days: 2,
      hours: 3,
      minutes: 4,
      seconds: 5,
      milliseconds: 67,
      formatted: '02d 03:04:05.067',
      completed: false,
    });

    // Without DD token, days fold cleanly into total hours
    expect(formatCountdownTime(25 * 3_600_000 + 61_000, 'HH:mm:ss').formatted).toBe('25:01:01');

    const onFinish = vi.fn();
    const model = createCountdownModel({ durationMs: 5_000, format: 'mm:ss', onFinish });
    expect(model.getSnapshot().formatted).toBe('00:05');
    expect(model.getSnapshot().completed).toBe(false);

    // Paused / unstarted countdown ignores step()
    expect(model.step(1_000)).toBe(false);
    expect(model.getSnapshot().remainingMs).toBe(5_000);

    // Start -> step -> pause -> step ignored -> resume -> finish
    expect(model.start()).toBe(true);
    expect(model.step(2_000)).toBe(true);
    expect(model.getSnapshot().formatted).toBe('00:03');

    expect(model.pause()).toBe(true);
    expect(model.step(1_000)).toBe(false);
    expect(model.getSnapshot().remainingMs).toBe(3_000);

    expect(model.start()).toBe(true);
    expect(model.step(4_000)).toBe(true);
    expect(model.getSnapshot().remainingMs).toBe(0);
    expect(model.getSnapshot().completed).toBe(true);
    expect(model.getSnapshot().running).toBe(false);
    expect(onFinish).toHaveBeenCalledTimes(1);

    // Cannot start completed countdown until reset
    expect(model.start()).toBe(false);
    model.reset(12_000);
    expect(model.getSnapshot().formatted).toBe('00:12');
    expect(model.getSnapshot().completed).toBe(false);
  });

  it('resolves closed/left/right swipe states cleanly in SwipeCellModel', () => {
    const onStateChange = vi.fn();
    const cell = createSwipeCellModel({ leftWidth: 80, rightWidth: 120, onStateChange });

    expect(cell.getSnapshot()).toEqual({
      state: 'closed',
      leftWidth: 80,
      rightWidth: 120,
      offsetX: 0,
      dragging: false,
      disabled: false,
    });

    // Small drag stays closed; exceeding threshold opens right
    expect(cell.resolveDragRelease(-20)).toBe('closed');
    expect(cell.resolveDragRelease(-60)).toBe('right');
    expect(cell.getSnapshot().offsetX).toBe(-120);

    // Fast positive flick closes right back to closed
    expect(cell.resolveDragRelease(10, 0.5)).toBe('closed');
    expect(cell.resolveDragRelease(10, 0.5)).toBe('left');
    expect(cell.getSnapshot().offsetX).toBe(80);

    // Zeroing open drawer width collapses back to closed
    cell.setWidths(0, 120);
    expect(cell.getSnapshot().state).toBe('closed');
    expect(cell.open('left')).toBe(false);

    // Disabled freezes open/close transitions
    cell.setDisabled(true);
    expect(cell.open('right')).toBe(false);
    expect(cell.resolveDragRelease(-100)).toBe('closed');

    cell.setDisabled(false);
    expect(cell.open('right')).toBe(true);
    expect(cell.close()).toBe(true);
    expect(onStateChange).toHaveBeenCalledWith('right');
  });
});
