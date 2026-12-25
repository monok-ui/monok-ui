import { describe, expect, it, vi } from 'vitest';
import {
  buildMpDesignClasses,
  createCarouselModel,
  createCountdownModel,
  createIndexBarModel,
  createMpOverlayHost,
  createPickerModel,
  createSwipeCellModel,
  formatCountdownTime,
  getCarouselIndicators,
  getMpButtonProps,
  getMpSwitchProps,
  getMpTargetCapabilities,
  validateField,
  validateForm,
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

  it('handles loop wrapping, clamping, swipe release, and indicators in CarouselModel', () => {
    const onChange = vi.fn();
    const carousel = createCarouselModel({ count: 3, loop: true, onChange });

    expect(carousel.getSnapshot().index).toBe(0);
    expect(carousel.getSnapshot().canPrev).toBe(true);
    expect(carousel.getSnapshot().canNext).toBe(true);
    expect(carousel.getSnapshot().indicators).toEqual([
      { index: 0, active: true, label: 'Slide 1 of 3' },
      { index: 1, active: false, label: 'Slide 2 of 3' },
      { index: 2, active: false, label: 'Slide 3 of 3' },
    ]);

    // Loop wrap backward and forward
    expect(carousel.prev()).toBe(true);
    expect(carousel.getSnapshot().index).toBe(2);
    expect(carousel.next()).toBe(true);
    expect(carousel.getSnapshot().index).toBe(0);
    expect(carousel.goTo(4)).toBe(true);
    expect(carousel.getSnapshot().index).toBe(1);

    // Swipe release: small drag stays, threshold drag advances, fast flick overrides
    expect(carousel.resolveSwipeRelease(-40, 300)).toBe(1);
    expect(carousel.resolveSwipeRelease(-90, 300)).toBe(2);
    expect(carousel.resolveSwipeRelease(10, 300, 0.5)).toBe(1);
    expect(carousel.resolveSwipeRelease(0, 300, -0.6)).toBe(2);

    // Non-loop clamps at edges
    carousel.setLoop(false);
    expect(carousel.getSnapshot().canNext).toBe(false);
    expect(carousel.next()).toBe(false);
    expect(carousel.getSnapshot().index).toBe(2);
    expect(carousel.goTo(-5)).toBe(true);
    expect(carousel.getSnapshot().index).toBe(0);
    expect(carousel.getSnapshot().canPrev).toBe(false);

    // Empty count helper and shrink safety
    expect(getCarouselIndicators(0, 0)).toEqual([]);
    carousel.setCount(0);
    expect(carousel.getSnapshot().count).toBe(0);
    expect(carousel.next()).toBe(false);
    expect(onChange).toHaveBeenCalled();
  });

  it('supports independent and cascading dependent columns in PickerModel', () => {
    const independent = createPickerModel<string>({
      columns: [
        [
          { value: 'am', label: 'AM' },
          { value: 'pm', label: 'PM' },
        ],
        [
          { value: '09', label: '09:00' },
          { value: '10', label: '10:00', disabled: true },
          { value: '11', label: '11:00' },
        ],
      ],
    });

    // Disabled index 1 skips forward to enabled index 2
    expect(independent.setColumnIndex(1, 1)).toBe(true);
    expect(independent.getSnapshot().indices).toEqual([0, 2]);
    expect(independent.setValues(['pm', '09'])).toBe(true);
    expect(independent.getSelectedTuples()).toEqual([
      { value: 'pm', label: 'PM', index: 1 },
      { value: '09', label: '09:00', index: 0 },
    ]);

    const onConfirm = vi.fn();
    const cascade = createPickerModel<string>({
      depth: 3,
      tree: [
        {
          value: 'ca',
          label: 'California',
          children: [
            {
              value: 'sf',
              label: 'San Francisco',
              children: [
                { value: 'soma', label: 'SoMa' },
                { value: 'mission', label: 'Mission' },
              ],
            },
            {
              value: 'la',
              label: 'Los Angeles',
              children: [{ value: 'venice', label: 'Venice' }],
            },
          ],
        },
        {
          value: 'ny',
          label: 'New York',
          children: [
            {
              value: 'nyc',
              label: 'New York City',
              children: [{ value: 'soho', label: 'SoHo' }],
            },
          ],
        },
      ],
      onConfirm,
    });

    expect(cascade.getSnapshot().values).toEqual(['ca', 'sf', 'soma']);
    expect(cascade.setColumnIndex(2, 1)).toBe(true);
    expect(cascade.getSnapshot().labels).toEqual(['California', 'San Francisco', 'Mission']);

    // Changing parent column updates downstream columns and resets child indices to 0
    expect(cascade.setColumnIndex(1, 1)).toBe(true);
    expect(cascade.getSnapshot().values).toEqual(['ca', 'la', 'venice']);
    expect(cascade.setColumnIndex(0, 1)).toBe(true);
    expect(cascade.getSnapshot().values).toEqual(['ny', 'nyc', 'soho']);

    const confirmed = cascade.confirm();
    expect(confirmed.labels).toEqual(['New York', 'New York City', 'SoHo']);
    expect(onConfirm).toHaveBeenCalledTimes(1);

    cascade.reset();
    expect(cascade.getSnapshot().values).toEqual(['ca', 'sf', 'soma']);
  });

  it('validates fields and forms with zero-DOM rules in form-validation', () => {
    // Required checks reject empty/whitespace/false/empty-array, but accept numeric 0
    expect(validateField('   ', { required: 'Name is required' })).toEqual({
      valid: false,
      error: 'Name is required',
      errors: ['Name is required'],
    });
    expect(validateField(false, { required: true }).valid).toBe(false);
    expect(validateField([], { required: true }).valid).toBe(false);
    expect(validateField(0, { required: true }).valid).toBe(true);

    // Optional empty fields skip minLength/maxLength/pattern
    expect(
      validateField('', { minLength: 4, maxLength: 10, pattern: /^[a-z]+$/ }).valid
    ).toBe(true);

    // minLength / maxLength / pattern (including stateful /g regex safety)
    expect(
      validateField('ab', { minLength: { value: 3, message: 'Too short' } }).error
    ).toBe('Too short');
    expect(validateField('abcdef', { maxLength: 4 }).valid).toBe(false);

    const globalCodeRegex = /^[A-Z]{2}\d{2}$/g;
    expect(validateField('AB12', { pattern: globalCodeRegex }).valid).toBe(true);
    expect(validateField('AB12', { pattern: globalCodeRegex }).valid).toBe(true);
    expect(
      validateField('bad', { pattern: { value: globalCodeRegex, message: 'Use AA00' } }).error
    ).toBe('Use AA00');

    // Rule arrays collect every failure in order
    const multi = validateField('a', [
      { minLength: { value: 4, message: 'Min 4 chars' } },
      { pattern: { value: /\d/, message: 'Needs a digit' } },
    ]);
    expect(multi).toEqual({
      valid: false,
      error: 'Min 4 chars',
      errors: ['Min 4 chars', 'Needs a digit'],
    });

    // validateForm with custom cross-field validator
    const invalidForm = validateForm(
      { username: 'mk', password: 'secret', confirmPassword: 'other' },
      {
        username: { required: true, minLength: 3 },
        password: { required: true, minLength: 6 },
        confirmPassword: {
          required: true,
          validator: (val, all) =>
            val === all.password ? true : 'Passwords must match',
        },
      }
    );
    expect(invalidForm.valid).toBe(false);
    expect(invalidForm.errors).toEqual({
      username: 'Must be at least 3 characters',
      confirmPassword: 'Passwords must match',
    });
    expect(invalidForm.firstError).toEqual({
      field: 'username',
      message: 'Must be at least 3 characters',
    });

    const validForm = validateForm(
      { username: 'monok', password: 'secret', confirmPassword: 'secret' },
      {
        username: { required: true, minLength: 3 },
        password: { required: true, minLength: 6 },
        confirmPassword: {
          required: true,
          validator: (val, all) => val === all.password || 'Passwords must match',
        },
      }
    );
    expect(validForm).toEqual({
      valid: true,
      errors: {},
      firstError: null,
    });
  });
});
