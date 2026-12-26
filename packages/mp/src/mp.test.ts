import { describe, expect, it, vi } from 'vitest';
import {
  auditMpCspPolicy,
  buildMpDesignClasses,
  computeMpPageSlice,
  computeMpQuotaPercent,
  computeMpScrollSpyActive,
  createCarouselModel,
  createCountdownModel,
  createDateRangeModel,
  createDateRangePresets,
  createIndexBarModel,
  createMpActionBarModel,
  createMpAngleSliderModel,
  createMpBatchSelectModel,
  createMpButtonGroupModel,
  createMpColorAreaModel,
  createMpColorSwatchModel,
  createMpCopyFeedbackModel,
  createMpCountdownButtonModel,
  createMpDisclosureGroupModel,
  createMpGridListModel,
  createMpInlineConfirmModel,
  createMpInputGroupModel,
  createMpJsonTreeModel,
  createMpMarqueeModel,
  createMpNavigationRailModel,
  createMpOverlayHost,
  createMpPaginationModel,
  createMpRangeSliderModel,
  createMpSearchFieldModel,
  createMpScrollSpyModel,
  createMpSegmentGroupModel,
  createMpSelectionModel,
  createMpShortcutRecorderModel,
  createMpSpinnerModel,
  createMpSplitButtonModel,
  createMpStepQueueModel,
  createMpStepsProgressModel,
  createMpStickyHeaderModel,
  createMpStopwatchModel,
  createMpTagInputModel,
  createMpTimeFieldModel,
  createMpWizardModel,
  createPickerModel,
  createSwipeCellModel,
  decodeMpBase64UrlUtf8,
  encodeMpBase64UrlUtf8,
  escapeMpCsvCell,
  evaluateMpPasswordStrength,
  calculateDayCount,
  clampIsoDate,
  clampMpRatio,
  clampStepValue,
  compareMpSemver2,
  computeMpMeterStatus,
  formatCompactNumber,
  formatCountdownTime,
  formatCurrency,
  formatMpBytes,
  formatMpDurationMs,
  formatMpRelativeTime,
  formatMpShortcutBinding,
  formatMpStopwatchMs,
  getCarouselIndicators,
  getMpButtonProps,
  getMpPaginationLinks,
  getMpCalloutSemantics,
  getMpContrastRatioHex,
  getMpRelativeLuminance,
  getMpSwitchProps,
  getMpTargetCapabilities,
  isValidIsoDate,
  isMpAllowedOrigin,
  isMpHstsPreloadEligible,
  isValidMpHttpHeaderName,
  isValidMpHttpHeaderValue,
  maskMpEmail,
  maskMpLast4,
  maskMpSecret,
  matchesMpETagWeak,
  matchesMpIfNoneMatch,
  matchesMpMimePattern,
  negotiateMpContentEncoding,
  negotiateMpLanguage,
  normalizeMpHexColor,
  normalizeMpShortcutBinding,
  parseMpAcceptEncoding,
  parseMpAcceptLanguage,
  parseMpByteRangeHeader,
  parseMpCacheControlMaxAge,
  parseMpContentDispositionFilename,
  parseMpCspPolicy,
  parseMpETag,
  parseMpHstsHeader,
  parseMpLinkHeader,
  parseMpMimeType,
  parseMpSafeOrigin,
  parseMpSemver2,
  pickMpReadableCheckColor,
  pointerMpAngleFromCenter,
  resolveMpNavigationRailMode,
  resolveMpStickyElevation,
  sanitizeMpFilename,
  serializeMpCsvRow,
  slugifyMp,
  splitMpHighlightSegments,
  truncateMpEnd,
  truncateMpMiddle,
  validateField,
  validateForm,
  validateMpCspNonce,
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

  it('validates ISO dates, swaps reversed picks, clamps bounds, builds presets, and clears in DateRangeModel', () => {
    // Leap-year and calendar-rollover validation
    expect(isValidIsoDate('2024-02-29')).toBe(true);
    expect(isValidIsoDate('2023-02-29')).toBe(false);
    expect(isValidIsoDate('2026-04-31')).toBe(false);
    expect(isValidIsoDate('2026-12-26')).toBe(true);
    expect(isValidIsoDate('2026/12/26')).toBe(false);

    // Inclusive dayCount & clamping
    expect(calculateDayCount('2026-12-01', '2026-12-01')).toBe(1);
    expect(calculateDayCount('2026-12-10', '2026-12-05')).toBe(6);
    expect(clampIsoDate('2026-11-20', '2026-12-01', '2026-12-31')).toBe('2026-12-01');
    expect(clampIsoDate('2027-01-05', '2026-12-01', '2026-12-31')).toBe('2026-12-31');

    // Preset ranges clamped cleanly to bounds
    const presets = createDateRangePresets('2026-12-26', {
      min: '2026-12-10',
      max: '2026-12-26',
    });
    expect(presets.map((p) => p.id)).toEqual([
      'today',
      'last-7-days',
      'last-30-days',
      'this-month',
    ]);
    expect(presets[0]).toEqual({
      id: 'today',
      label: 'Today',
      start: '2026-12-26',
      end: '2026-12-26',
    });
    expect(presets[1]).toEqual({
      id: 'last-7-days',
      label: 'Last 7 days',
      start: '2026-12-20',
      end: '2026-12-26',
    });
    expect(presets[2]?.start).toBe('2026-12-10');
    expect(presets[3]?.start).toBe('2026-12-10');

    // Model interactions: invalid ignored, earlier end date swaps, clear resets
    const onChange = vi.fn();
    const model = createDateRangeModel({
      min: '2026-12-01',
      max: '2026-12-31',
      onChange,
    });
    expect(model.selectDate('2026-02-30')).toBe(false);
    expect(model.selectDate('2026-12-20')).toBe(true);
    expect(model.getSnapshot()).toEqual({
      start: '2026-12-20',
      end: null,
      dayCount: null,
      complete: false,
      min: '2026-12-01',
      max: '2026-12-31',
    });

    // Picking an earlier end date swaps start/end automatically
    expect(model.selectDate('2026-12-15')).toBe(true);
    expect(model.getSnapshot()).toEqual({
      start: '2026-12-15',
      end: '2026-12-20',
      dayCount: 6,
      complete: true,
      min: '2026-12-01',
      max: '2026-12-31',
    });

    // Picking again starts a fresh range; out-of-range dates clamp
    expect(model.selectDate('2027-01-15')).toBe(true);
    expect(model.getSnapshot().start).toBe('2026-12-31');
    expect(model.getSnapshot().end).toBeNull();

    // applyPreset + setBounds clamping + clear
    expect(model.applyPreset(presets[1]!)).toBe(true);
    expect(model.getSnapshot().dayCount).toBe(7);
    model.setBounds('2026-12-22', '2026-12-25');
    expect(model.getSnapshot().start).toBe('2026-12-22');
    expect(model.getSnapshot().end).toBe('2026-12-25');
    expect(model.getSnapshot().dayCount).toBe(4);

    expect(model.clear()).toBe(true);
    expect(model.clear()).toBe(false);
    expect(model.getSnapshot().start).toBeNull();
    expect(model.getSnapshot().end).toBeNull();
    expect(model.getSnapshot().dayCount).toBeNull();
    expect(onChange).toHaveBeenCalledTimes(6);
  });

  it('formats currency, compact numbers, and snapped steps with no-Intl fallback in number-format', () => {
    // Intl-backed formatting
    expect(formatCurrency(1234.5, { currency: 'USD', locale: 'en-US' })).toBe('$1,234.50');
    expect(formatCurrency(1500, { currency: 'JPY', locale: 'en-US' })).toBe('¥1,500');
    expect(formatCurrency(Number.NaN)).toBe('—');
    expect(formatCurrency(Number.POSITIVE_INFINITY, { fallbackValue: 'N/A' })).toBe('N/A');
    expect(formatCurrency(42, { symbol: 'CHF ' })).toBe('CHF 42.00');

    expect(formatCompactNumber(1500, { locale: 'en-US' })).toBe('1.5K');
    expect(formatCompactNumber(2_400_000, { locale: 'en-US' })).toBe('2.4M');
    expect(formatCompactNumber(Number.NaN)).toBe('—');

    // Pure-JS fallback when Intl is unavailable
    vi.stubGlobal('Intl', undefined);
    try {
      expect(formatCurrency(1234.5, { currency: 'USD' })).toBe('$1,234.50');
      expect(formatCurrency(-99.9, { currency: 'EUR' })).toBe('-€99.90');
      expect(formatCurrency(-0.001, { currency: 'USD' })).toBe('$0.00');
      expect(formatCurrency(1200, { currency: 'CNY', useGrouping: false })).toBe('¥1200.00');
      expect(formatCurrency(50, { currency: 'SEK' })).toBe('SEK 50.00');

      expect(formatCompactNumber(950)).toBe('950');
      expect(formatCompactNumber(1000)).toBe('1K');
      expect(formatCompactNumber(1500)).toBe('1.5K');
      expect(formatCompactNumber(-2400)).toBe('-2.4K');
      expect(formatCompactNumber(999_950)).toBe('1M');
      expect(formatCompactNumber(1_250_000, { maximumFractionDigits: 2 })).toBe('1.25M');
      expect(formatCompactNumber(3_000_000_000)).toBe('3B');
    } finally {
      vi.unstubAllGlobals();
    }

    // clampStepValue: clamping, step snapping, float precision, swapped bounds, non-finite
    expect(clampStepValue(5.3, 0, 10, 0.5)).toBe(5.5);
    expect(clampStepValue(-5, 0, 10, 1)).toBe(0);
    expect(clampStepValue(15, 0, 10, 1)).toBe(10);
    expect(clampStepValue(0.30000000000000004, 0, 1, 0.1)).toBe(0.3);
    expect(clampStepValue(7, 10, 0, 2)).toBe(8);
    expect(clampStepValue(Number.NaN, 2, 10, 1)).toBe(2);
    expect(clampStepValue(3.33, 0, 10, 0)).toBe(3.33);
  });

  it('supports single/multiple, toggle, toggleAll, clear, indeterminate, and disabled exclusion in MpSelectionModel', () => {
    const changes: string[][] = [];
    const multi = createMpSelectionModel({
      keys: ['a', 'b', 'c', 'd'],
      disabledKeys: ['c'],
      initialSelectedKeys: ['a', 'c', 'missing'],
      onSelectionChange: (keys) => changes.push(keys),
    });

    // Disabled and unknown initial keys are filtered out
    expect(multi.getSnapshot()).toEqual({
      mode: 'multiple',
      selectedKeys: ['a'],
      selectedCount: 1,
      selectableCount: 3,
      allSelected: false,
      someSelected: true,
      indeterminate: true,
    });
    expect(multi.isSelected('a')).toBe(true);
    expect(multi.isSelected('c')).toBe(false);

    // Disabled and unknown keys are ignored on toggle
    expect(multi.toggle('c')).toBe(false);
    expect(multi.toggle('z')).toBe(false);

    // toggleAll selects all enabled keys (excludes disabled 'c')
    expect(multi.toggleAll()).toBe(true);
    expect(multi.getSnapshot()).toEqual({
      mode: 'multiple',
      selectedKeys: ['a', 'b', 'd'],
      selectedCount: 3,
      selectableCount: 3,
      allSelected: true,
      someSelected: true,
      indeterminate: false,
    });

    // toggleAll again clears all
    expect(multi.toggleAll()).toBe(true);
    expect(multi.getSnapshot().selectedKeys).toEqual([]);
    expect(multi.getSnapshot().allSelected).toBe(false);
    expect(multi.getSnapshot().indeterminate).toBe(false);

    // Clear when empty is a no-op
    expect(multi.clear()).toBe(false);

    // Toggle individual items & subscribe
    const seen: number[] = [];
    const unsub = multi.subscribe((snap) => seen.push(snap.selectedCount));
    expect(multi.toggle('b')).toBe(true);
    expect(multi.toggle('d')).toBe(true);
    expect(multi.getSnapshot().indeterminate).toBe(true);
    expect(multi.clear()).toBe(true);
    unsub();
    expect(seen).toEqual([1, 2, 0]);

    // Pruning via setKeys removes newly-disabled key
    expect(multi.selectAll()).toBe(true);
    multi.setKeys(['a', 'b', 'd'], ['b']);
    expect(multi.getSnapshot().selectedKeys).toEqual(['a', 'd']);
    expect(multi.getSnapshot().allSelected).toBe(true);
    expect(multi.getSnapshot().selectableCount).toBe(2);

    // Single mode replaces selection, toggles off same key, blocks toggleAll
    const single = createMpSelectionModel({
      mode: 'single',
      keys: ['x', 'y', 'z'],
      disabledKeys: ['z'],
    });
    expect(single.toggleAll()).toBe(false);
    expect(single.selectAll()).toBe(false);
    expect(single.toggle('z')).toBe(false);
    expect(single.toggle('x')).toBe(true);
    expect(single.getSnapshot().selectedKeys).toEqual(['x']);
    expect(single.getSnapshot().indeterminate).toBe(true);
    expect(single.toggle('y')).toBe(true);
    expect(single.getSnapshot().selectedKeys).toEqual(['y']);
    expect(single.toggle('y')).toBe(true);
    expect(single.getSnapshot().selectedKeys).toEqual([]);

    expect(changes).toEqual([
      ['a', 'b', 'd'],
      [],
      ['b'],
      ['b', 'd'],
      [],
      ['a', 'b', 'd'],
      ['a', 'd'],
    ]);
  });

  it('enforces validation gate, disabled step skip, linear jump guard, progressPercent, and reset in MpWizardModel', () => {
    let emailValid = false;
    const changes: Array<{ idx: number; id: string; prev: number }> = [];
    const errors: Array<{ id: string; msg: string }> = [];
    const onComplete = vi.fn();

    const wizard = createMpWizardModel({
      steps: [
        { id: 'account', label: 'Account' },
        { id: 'legacy', label: 'Legacy', disabled: true },
        { id: 'billing', label: 'Billing', optional: true },
        { id: 'review', label: 'Review' },
      ],
      linear: true,
      validateStep: (stepId) => {
        if (stepId === 'account' && !emailValid) {
          return 'Enter a valid email';
        }
        return null;
      },
      onStepChange: (idx, id, prev) => changes.push({ idx, id, prev }),
      onError: (id, msg) => errors.push({ id, msg }),
      onComplete,
    });

    expect(wizard.getSnapshot().currentIndex).toBe(0);
    expect(wizard.getSnapshot().progressPercent).toBe(25);
    expect(wizard.getSnapshot().canPrev).toBe(false);
    expect(wizard.getSnapshot().canNext).toBe(true);

    // Linear guard blocks jumping past incomplete required step 0
    expect(wizard.goTo(2)).toBe(false);
    expect(wizard.goTo(3)).toBe(false);
    expect(wizard.goTo(1)).toBe(false);

    // Validation gate blocks next() and marks step error
    expect(wizard.next()).toBe(false);
    expect(wizard.getSnapshot().currentIndex).toBe(0);
    expect(wizard.getSnapshot().steps[0]?.status).toBe('error');
    expect(wizard.getSnapshot().steps[0]?.error).toBe('Enter a valid email');
    expect(errors).toEqual([{ id: 'account', msg: 'Enter a valid email' }]);

    // Passing validation completes step 0 and skips disabled step 1 -> lands on billing (2)
    emailValid = true;
    expect(wizard.next()).toBe(true);
    expect(wizard.getSnapshot().currentIndex).toBe(2);
    expect(wizard.getSnapshot().currentStepId).toBe('billing');
    expect(wizard.getSnapshot().progressPercent).toBe(75);
    expect(wizard.getSnapshot().steps[0]?.status).toBe('completed');
    expect(wizard.getSnapshot().steps[1]?.status).toBe('disabled');
    expect(wizard.getSnapshot().steps[2]?.status).toBe('active');
    expect(wizard.getSnapshot().canPrev).toBe(true);

    // Optional billing step allows jumping forward to review (3) in linear mode
    expect(wizard.goTo(3)).toBe(true);
    expect(wizard.getSnapshot().isLastStep).toBe(true);
    expect(wizard.getSnapshot().progressPercent).toBe(100);

    // prev() goes back to billing (2), then skips disabled legacy (1) to account (0)
    expect(wizard.prev()).toBe(true);
    expect(wizard.getSnapshot().currentIndex).toBe(2);
    expect(wizard.prev()).toBe(true);
    expect(wizard.getSnapshot().currentIndex).toBe(0);
    expect(wizard.prev()).toBe(false);

    // Complete wizard from last step
    expect(wizard.goTo(3)).toBe(true);
    expect(wizard.next()).toBe(true);
    expect(wizard.getSnapshot().completed).toBe(true);
    expect(wizard.getSnapshot().progressPercent).toBe(100);
    expect(wizard.getSnapshot().canNext).toBe(false);
    expect(onComplete).toHaveBeenCalledTimes(1);

    // Reset clears completed state, errors, and returns to initial enabled step
    wizard.setError('account', 'Manual error');
    wizard.reset();
    expect(wizard.getSnapshot()).toMatchObject({
      currentIndex: 0,
      currentStepId: 'account',
      progressPercent: 25,
      completed: false,
      canPrev: false,
      canNext: true,
    });
    expect(wizard.getSnapshot().steps[0]?.status).toBe('active');
    expect(wizard.getSnapshot().steps[0]?.error).toBeNull();

    // Initial disabled step snaps forward cleanly
    const skippedStart = createMpWizardModel({
      steps: [
        { id: 'disabled-first', label: 'Skipped', disabled: true },
        { id: 'real-start', label: 'Start' },
      ],
    });
    expect(skippedStart.getSnapshot().currentIndex).toBe(1);
    expect(skippedStart.getSnapshot().currentStepId).toBe('real-start');
    expect(skippedStart.getSnapshot().canPrev).toBe(false);
    expect(changes).toEqual([
      { idx: 2, id: 'billing', prev: 0 },
      { idx: 3, id: 'review', prev: 2 },
      { idx: 2, id: 'billing', prev: 3 },
      { idx: 0, id: 'account', prev: 2 },
      { idx: 3, id: 'review', prev: 0 },
    ]);
  });

  it('computes pageCount, offset, hasPrev/hasNext, rangeLabel, clamping, and updates in MpPaginationModel', () => {
    const snapshots: Array<{ page: number; rangeLabel: string }> = [];
    const pager = createMpPaginationModel({
      total: 45,
      pageSize: 10,
      onChange: (snap) => snapshots.push({ page: snap.page, rangeLabel: snap.rangeLabel }),
    });

    expect(pager.getSnapshot()).toEqual({
      total: 45,
      pageSize: 10,
      page: 1,
      pageCount: 5,
      offset: 0,
      hasPrev: false,
      hasNext: true,
      rangeLabel: '1-10 of 45',
    });
    expect(pager.total).toBe(45);
    expect(pager.pageSize).toBe(10);
    expect(pager.page).toBe(1);
    expect(pager.pageCount).toBe(5);
    expect(pager.offset).toBe(0);
    expect(pager.hasPrev).toBe(false);
    expect(pager.hasNext).toBe(true);
    expect(pager.rangeLabel).toBe('1-10 of 45');

    // prev() at page 1 is a no-op
    expect(pager.prev()).toBe(false);

    // subscribe + next()
    const seenOffsets: number[] = [];
    const unsub = pager.subscribe((snap) => seenOffsets.push(snap.offset));
    expect(pager.next()).toBe(true);
    expect(pager.page).toBe(2);
    expect(pager.offset).toBe(10);
    expect(pager.hasPrev).toBe(true);
    expect(pager.rangeLabel).toBe('11-20 of 45');

    // goTo clamps to last page
    expect(pager.goTo(99)).toBe(true);
    expect(pager.page).toBe(5);
    expect(pager.offset).toBe(40);
    expect(pager.hasNext).toBe(false);
    expect(pager.rangeLabel).toBe('41-45 of 45');
    expect(pager.next()).toBe(false);

    // setTotal shrinks pageCount and clamps active page cleanly
    expect(pager.setTotal(18)).toBe(true);
    expect(pager.pageCount).toBe(2);
    expect(pager.page).toBe(2);
    expect(pager.offset).toBe(10);
    expect(pager.rangeLabel).toBe('11-18 of 18');

    // setPageSize recalculates bounds
    expect(pager.setPageSize(20)).toBe(true);
    expect(pager.pageCount).toBe(1);
    expect(pager.page).toBe(1);
    expect(pager.rangeLabel).toBe('1-18 of 18');

    // Zero total reports '0 of 0'
    expect(pager.setTotal(0)).toBe(true);
    expect(pager.getSnapshot()).toMatchObject({
      total: 0,
      page: 1,
      pageCount: 1,
      offset: 0,
      hasPrev: false,
      hasNext: false,
      rangeLabel: '0 of 0',
    });

    unsub();
    expect(seenOffsets).toEqual([10, 40, 10, 0, 0]);
    expect(snapshots).toEqual([
      { page: 2, rangeLabel: '11-20 of 45' },
      { page: 5, rangeLabel: '41-45 of 45' },
      { page: 2, rangeLabel: '11-18 of 18' },
      { page: 1, rangeLabel: '1-18 of 18' },
      { page: 1, rangeLabel: '0 of 0' },
    ]);
  });

  it('adds, deduplicates case-insensitively, and enforces maxTags in MpTagInputModel', () => {
    const snapshots: Array<{ tags: string[]; atLimit: boolean }> = [];
    const model = createMpTagInputModel({
      initialTags: ['React', 'react', '  Vue  '],
      maxTags: 3,
      onChange: (snap) => snapshots.push({ tags: snap.tags, atLimit: snap.atLimit }),
    });

    expect(model.tags).toEqual(['React', 'Vue']);
    expect(model.count).toBe(2);
    expect(model.maxTags).toBe(3);
    expect(model.atLimit).toBe(false);

    // Blank and case-insensitive duplicates are ignored
    expect(model.add('   ')).toBe(false);
    expect(model.add('VUE')).toBe(false);

    // Third tag hits maxTags=3
    expect(model.add('Angular')).toBe(true);
    expect(model.tags).toEqual(['React', 'Vue', 'Angular']);
    expect(model.atLimit).toBe(true);

    // Fourth tag is rejected at limit
    expect(model.add('Svelte')).toBe(false);
    expect(model.getSnapshot()).toEqual({
      tags: ['React', 'Vue', 'Angular'],
      count: 3,
      maxTags: 3,
      atLimit: true,
    });
    expect(snapshots).toEqual([{ tags: ['React', 'Vue', 'Angular'], atLimit: true }]);
  });

  it('splits delimiters in addMany and supports remove, removeLast, clear, and subscribe in MpTagInputModel', () => {
    const model = createMpTagInputModel();
    const seen: number[] = [];
    const unsub = model.subscribe((snap) => seen.push(snap.count));

    const added = model.addMany('Core, DOM; wc\nWC,  mp\r\nTokens, ');
    expect(added).toEqual(['Core', 'DOM', 'wc', 'mp', 'Tokens']);
    expect(model.tags).toEqual(['Core', 'DOM', 'wc', 'mp', 'Tokens']);

    // Case-insensitive remove
    expect(model.remove('dom')).toBe(true);
    expect(model.remove('missing')).toBe(false);
    expect(model.tags).toEqual(['Core', 'wc', 'mp', 'Tokens']);

    // removeLast & clear
    expect(model.removeLast()).toBe('Tokens');
    expect(model.tags).toEqual(['Core', 'wc', 'mp']);
    expect(model.clear()).toBe(true);
    expect(model.clear()).toBe(false);
    expect(model.removeLast()).toBeNull();
    expect(model.tags).toEqual([]);

    unsub();
    expect(seen).toEqual([5, 4, 3, 0]);
  });

  it('supports allowDuplicates and custom delimiters in MpTagInputModel', () => {
    const model = createMpTagInputModel({
      allowDuplicates: true,
      delimiters: ['|'],
    });
    expect(model.addMany('alpha | beta | ALPHA')).toEqual(['alpha', 'beta', 'ALPHA']);
    expect(model.tags).toEqual(['alpha', 'beta', 'ALPHA']);
    expect(model.maxTags).toBeNull();
    expect(model.atLimit).toBe(false);
  });

  it('formats past, future, and just-now relative times in en-US, zh-CN, and ar', () => {
    const now = Date.UTC(2026, 11, 26, 12, 0, 0);

    expect(formatMpRelativeTime(now - 2000, { now, locale: 'en-US' })).toBe('just now');
    expect(formatMpRelativeTime(now - 2000, { now, locale: 'zh-CN' })).toBe('刚刚');
    expect(formatMpRelativeTime(now - 2000, { now, locale: 'ar' })).toBe('الآن');

    expect(formatMpRelativeTime(now - 5 * 60 * 1000, { now, locale: 'en-US' })).toContain('5');
    expect(formatMpRelativeTime(now + 2 * 3600 * 1000, { now, locale: 'en-US' })).toContain('2');
    expect(formatMpRelativeTime(now - 86400 * 1000, { now, locale: 'zh-CN' })).toBe('昨天');
    expect(formatMpRelativeTime(now + 86400 * 1000, { now, locale: 'zh-CN' })).toBe('明天');
    expect(formatMpRelativeTime(now - 86400 * 1000, { now, locale: 'ar' })).toBe('أمس');

    // Invalid inputs return fallbackValue
    expect(formatMpRelativeTime(Number.NaN, { now })).toBe('—');
    expect(formatMpRelativeTime(new Date('invalid'), { now, fallbackValue: 'N/A' })).toBe('N/A');
  });

  it('falls back safely without Intl.RelativeTimeFormat across en-US, zh-CN, and ar', () => {
    const now = Date.UTC(2026, 11, 26, 12, 0, 0);
    vi.stubGlobal('Intl', undefined);
    try {
      expect(formatMpRelativeTime(now - 1000, { now, locale: 'en-US' })).toBe('just now');
      expect(formatMpRelativeTime(now - 1000, { now, locale: 'en-US', numeric: 'always' })).toBe('1 second ago');
      expect(formatMpRelativeTime(now - 5 * 60 * 1000, { now, locale: 'en-US' })).toBe('5 minutes ago');
      expect(formatMpRelativeTime(now + 3 * 3600 * 1000, { now, locale: 'en-US' })).toBe('in 3 hours');
      expect(formatMpRelativeTime(now - 86400 * 1000, { now, locale: 'en-US' })).toBe('yesterday');
      expect(formatMpRelativeTime(now + 86400 * 1000, { now, locale: 'en-US' })).toBe('tomorrow');
      expect(formatMpRelativeTime(now - 2 * 60 * 1000, { now, locale: 'en-US', style: 'narrow' })).toBe('2m ago');

      expect(formatMpRelativeTime(now - 5 * 60 * 1000, { now, locale: 'zh-CN' })).toBe('5分钟前');
      expect(formatMpRelativeTime(now + 2 * 3600 * 1000, { now, locale: 'zh-CN' })).toBe('2小时后');
      expect(formatMpRelativeTime(now - 3 * 86400 * 1000, { now, locale: 'zh-CN' })).toBe('3天前');
      expect(formatMpRelativeTime(now - 86400 * 1000, { now, locale: 'zh-CN' })).toBe('昨天');

      expect(formatMpRelativeTime(now - 60 * 1000, { now, locale: 'ar' })).toBe('منذ دقيقة');
      expect(formatMpRelativeTime(now - 2 * 60 * 1000, { now, locale: 'ar' })).toBe('منذ دقيقتين');
      expect(formatMpRelativeTime(now - 5 * 60 * 1000, { now, locale: 'ar' })).toBe('منذ 5 دقائق');
      expect(formatMpRelativeTime(now + 4 * 86400 * 1000, { now, locale: 'ar' })).toBe('خلال 4 أيام');
      expect(formatMpRelativeTime(now - 86400 * 1000, { now, locale: 'ar' })).toBe('أمس');
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('handles unit rounding promotion (seconds -> minutes -> hours -> years) and Date instances', () => {
    const now = new Date(Date.UTC(2026, 11, 26, 12, 0, 0));
    vi.stubGlobal('Intl', undefined);
    try {
      expect(formatMpRelativeTime(new Date(now.getTime() - 59_600), { now, locale: 'en-US' })).toBe('1 minute ago');
      expect(formatMpRelativeTime(new Date(now.getTime() - 59.6 * 60_000), { now, locale: 'en-US' })).toBe('1 hour ago');
      expect(formatMpRelativeTime(new Date(now.getTime() - 400 * 86400_000), { now, locale: 'zh-CN' })).toBe('1年前');
      expect(formatMpRelativeTime(new Date(now.getTime() + 12 * 30 * 86400_000), { now, locale: 'en-US' })).toBe('in 1 year');
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('scores empty and weak passwords with meterInput projection in evaluateMpPasswordStrength', () => {
    const empty = evaluateMpPasswordStrength('');
    expect(empty).toMatchObject({
      score: 0,
      level: 'very-weak',
      label: 'Very weak',
      percent: 0,
      meterInput: { value: 0, min: 0, max: 100, low: 25, high: 75, optimum: 100 },
    });
    expect(empty.checks.notCommon).toBe(false);

    const shortDigits = evaluateMpPasswordStrength('42');
    expect(shortDigits.score).toBe(1);
    expect(shortDigits.level).toBe('weak');
    expect(shortDigits.percent).toBe(25);
    expect(shortDigits.checks.minLength).toBe(false);
    expect(shortDigits.checks.hasDigit).toBe(true);
    expect(shortDigits.checks.notCommon).toBe(true);
  });

  it('caps common passwords at score 1 regardless of length or digits in evaluateMpPasswordStrength', () => {
    for (const candidate of ['password', '123456789', 'qwerty123', '  Password1  ']) {
      const result = evaluateMpPasswordStrength(candidate);
      expect(result.checks.notCommon).toBe(false);
      expect(result.score).toBeLessThanOrEqual(1);
      expect(result.percent).toBeLessThanOrEqual(25);
    }
  });

  it('scores fair, strong, and very-strong passwords accurately in evaluateMpPasswordStrength', () => {
    const fair = evaluateMpPasswordStrength('abcdefgh1');
    expect(fair.score).toBe(2);
    expect(fair.level).toBe('fair');
    expect(fair.percent).toBe(50);

    const strong = evaluateMpPasswordStrength('Abcdefg1');
    expect(strong.score).toBe(3);
    expect(strong.level).toBe('strong');
    expect(strong.percent).toBe(75);
    expect(strong.meterInput.value).toBe(75);

    const veryStrong = evaluateMpPasswordStrength('Monok!UI#2026');
    expect(veryStrong.score).toBe(4);
    expect(veryStrong.level).toBe('very-strong');
    expect(veryStrong.label).toBe('Very strong');
    expect(veryStrong.percent).toBe(100);
    expect(veryStrong.checks).toEqual({
      minLength: true,
      hasLower: true,
      hasUpper: true,
      hasDigit: true,
      hasSymbol: true,
      notCommon: true,
    });
  });

  it('clamps minLength >= 4 and falls back to 8 for non-finite values in evaluateMpPasswordStrength', () => {
    const tooSmall = evaluateMpPasswordStrength('Ab1!', 1);
    expect(tooSmall.checks.minLength).toBe(true);
    expect(tooSmall.score).toBe(4);

    const nonFinite = evaluateMpPasswordStrength('Ab1!xy', Number.NaN);
    expect(nonFinite.checks.minLength).toBe(false);
    expect(nonFinite.score).toBe(3);
  });

  it('maps callout tones to ARIA role and aria-live in getMpCalloutSemantics', () => {
    expect(getMpCalloutSemantics()).toEqual({ tone: 'info', role: 'status', ariaLive: 'polite' });
    expect(getMpCalloutSemantics('neutral')).toEqual({ tone: 'neutral', role: 'status', ariaLive: 'polite' });
    expect(getMpCalloutSemantics('success')).toEqual({ tone: 'success', role: 'status', ariaLive: 'polite' });
    expect(getMpCalloutSemantics('warning')).toEqual({ tone: 'warning', role: 'alert', ariaLive: 'polite' });
    expect(getMpCalloutSemantics('danger')).toEqual({ tone: 'danger', role: 'alert', ariaLive: 'assertive' });
    expect(getMpCalloutSemantics('unknown')).toEqual({ tone: 'info', role: 'status', ariaLive: 'polite' });
  });

  it('wraps ArrowUp/ArrowDown and mirrors ArrowLeft/ArrowRight in RTL in createMpTimeFieldModel', () => {
    const model = createMpTimeFieldModel({
      defaultValue: '23:59:59',
      includeSeconds: true,
      direction: 'ltr',
    });

    expect(model.getSnapshot()).toMatchObject({
      hour: 23,
      minute: 59,
      second: 59,
      value: '23:59:59',
      activeSegment: 'hour',
      segments: ['hour', 'minute', 'second'],
    });

    model.handleKey('ArrowUp');
    expect(model.getSnapshot().value).toBe('00:59:59');
    model.handleKey('ArrowDown');
    expect(model.getSnapshot().value).toBe('23:59:59');

    // LTR traversal + Home/End
    model.handleKey('ArrowRight');
    expect(model.getSnapshot().activeSegment).toBe('minute');
    model.handleKey('End');
    expect(model.getSnapshot().activeSegment).toBe('second');
    model.handleKey('Home');
    expect(model.getSnapshot().activeSegment).toBe('hour');

    // RTL mirroring
    model.setDirection('rtl');
    model.handleKey('ArrowLeft');
    expect(model.getSnapshot().activeSegment).toBe('minute');
    model.handleKey('ArrowLeft');
    expect(model.getSnapshot().activeSegment).toBe('second');
    model.handleKey('ArrowRight');
    expect(model.getSnapshot().activeSegment).toBe('minute');
  });

  it('handles two-digit entry and ignores malformed time strings without resetting to 09:00', () => {
    const onChange = vi.fn();
    const model = createMpTimeFieldModel({ defaultValue: '14:35', onChange });

    expect(model.setValue('not-a-time')).toBe(false);
    expect(model.setValue('25:00')).toBe(false);
    expect(model.setValue('12:60')).toBe(false);
    expect(model.setValue('12:30:99')).toBe(false);
    expect(model.setValue('')).toBe(false);
    expect(model.getSnapshot().value).toBe('14:35');
    expect(onChange).not.toHaveBeenCalled();

    // Two-digit entry on hour ('1' -> 01, '7' -> 17)
    model.handleKey('1');
    expect(model.getSnapshot().value).toBe('01:35');
    model.handleKey('7');
    expect(model.getSnapshot().value).toBe('17:35');
  });

  it('clamps hidden second segment to hour when includeSeconds toggles off in createMpTimeFieldModel', () => {
    const seen: string[] = [];
    const model = createMpTimeFieldModel({
      defaultValue: '08:15:42',
      includeSeconds: true,
    });
    const unsub = model.subscribe((snap) => seen.push(snap.value));

    expect(model.focusSegment('second')).toBe(true);
    expect(model.getSnapshot().activeSegment).toBe('second');

    expect(model.setIncludeSeconds(false)).toBe(true);
    expect(model.getSnapshot().activeSegment).toBe('hour');
    expect(model.getSnapshot().segments).toEqual(['hour', 'minute']);
    expect(model.getSnapshot().value).toBe('08:15');
    expect(model.focusSegment('second')).toBe(false);

    // Toggling back on restores preserved second value
    expect(model.setIncludeSeconds(true)).toBe(true);
    expect(model.getSnapshot().value).toBe('08:15:42');
    unsub();
    expect(seen).toContain('08:15');
  });

  it('freezes mutations while disabled in createMpTimeFieldModel', () => {
    const model = createMpTimeFieldModel({ defaultValue: '10:20', disabled: true });
    expect(model.step(1)).toBe(false);
    expect(model.setDigit(5)).toBe(false);
    expect(model.handleKey('ArrowUp')).toBe(false);
    expect(model.focusSegment('minute')).toBe(false);
    expect(model.getSnapshot().value).toBe('10:20');
  });

  it('handles IME-safe Enter submit, Escape clear, and deduplicated recent queries in createMpSearchFieldModel', () => {
    const submitted: string[] = [];
    const cleared = vi.fn();
    const model = createMpSearchFieldModel({
      maxRecent: 3,
      defaultRecent: ['Tabs', 'tabs', 'Dialog'],
      onSubmit: (q) => submitted.push(q),
      onClear: cleared,
    });

    expect(model.getSnapshot().recentQueries).toEqual(['Tabs', 'Dialog']);
    expect(model.setValue('  Swatch  ')).toBe(true);
    expect(model.getSnapshot().showClear).toBe(true);

    // IME composing Enter & Escape must be ignored
    expect(model.handleKey('Enter', true)).toBe(false);
    expect(model.handleKey('Escape', true)).toBe(false);
    expect(submitted).toEqual([]);
    expect(cleared).not.toHaveBeenCalled();

    // Real Enter trims & deduplicates case-insensitively at front
    expect(model.handleKey('Enter', false)).toBe(true);
    expect(submitted).toEqual(['Swatch']);
    expect(model.getSnapshot().recentQueries).toEqual(['Swatch', 'Tabs', 'Dialog']);

    // Re-submitting existing query promotes it to index 0 without duplicating
    model.setValue('tabs');
    model.submit();
    expect(model.getSnapshot().recentQueries).toEqual(['tabs', 'Swatch', 'Dialog']);

    // Exceeding maxRecent=3 drops oldest entry
    model.pickRecent('Meter');
    expect(model.getSnapshot().recentQueries).toEqual(['Meter', 'tabs', 'Swatch']);
    expect(model.getSnapshot().value).toBe('Meter');

    // Escape clears value & submittedQuery
    expect(model.handleKey('Escape')).toBe(true);
    expect(model.getSnapshot().value).toBe('');
    expect(model.getSnapshot().hasValue).toBe(false);
    expect(model.getSnapshot().showClear).toBe(false);
    expect(cleared).toHaveBeenCalledTimes(1);

    expect(model.clearRecent()).toBe(true);
    expect(model.getSnapshot().recentQueries).toEqual([]);
  });

  it('respects disabled and readOnly guards in createMpSearchFieldModel', () => {
    const onSubmit = vi.fn();
    const model = createMpSearchFieldModel({ defaultValue: 'query', readOnly: true, onSubmit });

    expect(model.getSnapshot().showClear).toBe(false);
    expect(model.setValue('next')).toBe(false);
    expect(model.clear()).toBe(false);
    expect(model.handleKey('Escape')).toBe(false);
    expect(model.pickRecent('other')).toBe(false);
    // Enter submit remains allowed in readOnly when not disabled
    expect(model.handleKey('Enter')).toBe(true);
    expect(onSubmit).toHaveBeenCalledWith('query');

    model.setDisabled(true);
    expect(model.handleKey('Enter')).toBe(false);
    expect(model.clearRecent()).toBe(false);
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it('normalizes hex colors and computes WCAG 2.1 0.04045 readable checkmark contrast in color-swatch', () => {
    expect(normalizeMpHexColor('#0f8')).toBe('#00FF88');
    expect(normalizeMpHexColor('1a2b3c')).toBe('#1A2B3C');

    // Verify exact 0.04045 branch boundary luminance behavior
    const belowThreshold = getMpRelativeLuminance({ r: 10, g: 10, b: 10 }); // 10/255 ≈ 0.03921 <= 0.04045
    const aboveThreshold = getMpRelativeLuminance({ r: 11, g: 11, b: 11 }); // 11/255 ≈ 0.04314 > 0.04045
    expect(belowThreshold).toBeCloseTo(10 / 255 / 12.92, 6);
    expect(aboveThreshold).toBeCloseTo(Math.pow((11 / 255 + 0.055) / 1.055, 2.4), 6);

    expect(getMpContrastRatioHex('#FFFFFF', '#000000')).toBe(21);
    expect(getMpContrastRatioHex('invalid', '#FFFFFF')).toBeNull();
    expect(pickMpReadableCheckColor('#000000')).toBe('#FFFFFF');
    expect(pickMpReadableCheckColor('#111318')).toBe('#FFFFFF');
    expect(pickMpReadableCheckColor('#FFFFFF')).toBe('#111318');
    expect(pickMpReadableCheckColor('#FACC15')).toBe('#111318');
  });

  it('mirrors RTL arrows, skips disabled swatches, handles columns/Home/End/Enter/Space in createMpColorSwatchModel', () => {
    const picked: string[] = [];
    const model = createMpColorSwatchModel({
      swatches: [
        { value: '#0062d6', label: 'Cobalt' },
        { value: '#14803c', label: 'Emerald', disabled: true },
        { value: '#facc15', label: 'Sun' },
        { value: '#111318', label: 'Ink' },
      ],
      columns: 2,
      direction: 'ltr',
      onValueChange: (hex) => picked.push(hex),
    });

    expect(model.getSnapshot().items[2]?.textColor).toBe('#111318');
    expect(model.getSnapshot().items[3]?.textColor).toBe('#FFFFFF');

    // LTR ArrowRight skips disabled index 1 -> 2
    model.handleKey('ArrowRight');
    expect(model.getSnapshot().focusedIndex).toBe(2);

    // End -> 3, ArrowUp (cols=2) hits disabled 1 -> skips to 0
    model.handleKey('End');
    expect(model.getSnapshot().focusedIndex).toBe(3);
    model.handleKey('ArrowUp');
    expect(model.getSnapshot().focusedIndex).toBe(0);

    // ArrowDown (cols=2) -> 2, Enter selects Sun
    model.handleKey('ArrowDown');
    expect(model.getSnapshot().focusedIndex).toBe(2);
    expect(model.handleKey('Enter')).toBe(true);
    expect(model.getSnapshot().selectedValue).toBe('#FACC15');

    // RTL ArrowLeft advances forward (2 -> 3), Space selects Ink
    model.setDirection('rtl');
    model.handleKey('ArrowLeft');
    expect(model.getSnapshot().focusedIndex).toBe(3);
    expect(model.handleKey(' ')).toBe(true);
    expect(model.getSnapshot().selectedValue).toBe('#111318');

    // Home -> 0; direct selection of disabled swatch fails
    model.handleKey('Home');
    expect(model.getSnapshot().focusedIndex).toBe(0);
    expect(model.select('#14803c')).toBe(false);
    expect(picked).toEqual(['#FACC15', '#111318']);
  });

  it('freezes mutations while disabled and ignores unknown hex in createMpColorSwatchModel', () => {
    const model = createMpColorSwatchModel({
      swatches: [{ value: '#fff', label: 'White' }],
      disabled: true,
    });
    expect(model.select('#fff')).toBe(false);
    expect(model.selectIndex(0)).toBe(false);
    expect(model.handleKey('Enter')).toBe(false);
    expect(model.focusIndex(0)).toBe(false);

    model.setDisabled(false);
    expect(model.select('#123456')).toBe(false);
    expect(model.select('#fff')).toBe(true);
    expect(model.getSnapshot().selectedValue).toBe('#FFFFFF');
  });

  it('notifies subscribers cleanly across updates in createMpSearchFieldModel and createMpColorSwatchModel', () => {
    const searchSeen: string[] = [];
    const search = createMpSearchFieldModel();
    const unsubSearch = search.subscribe((s) => searchSeen.push(s.value));
    search.setValue('alpha');
    search.clear();
    unsubSearch();
    search.setValue('beta');
    expect(searchSeen).toEqual(['alpha', '']);

    const swatchSeen: Array<string | null> = [];
    const swatch = createMpColorSwatchModel({
      swatches: [
        { value: '#000', label: 'Black' },
        { value: '#fff', label: 'White' },
      ],
    });
    const unsubSwatch = swatch.subscribe((s) => swatchSeen.push(s.selectedValue));
    swatch.select('#fff');
    unsubSwatch();
    swatch.select('#000');
    expect(swatchSeen).toEqual(['#FFFFFF']);
  });

  it('resolves compact/medium/expanded breakpoints and guards non-finite widths in resolveMpNavigationRailMode', () => {
    expect(resolveMpNavigationRailMode(390)).toBe('compact');
    expect(resolveMpNavigationRailMode(599)).toBe('compact');
    expect(resolveMpNavigationRailMode(600)).toBe('medium');
    expect(resolveMpNavigationRailMode(1023)).toBe('medium');
    expect(resolveMpNavigationRailMode(1024)).toBe('expanded');
    expect(resolveMpNavigationRailMode(Number.NaN)).toBe('expanded');
    expect(resolveMpNavigationRailMode(-50)).toBe('compact');
    expect(resolveMpNavigationRailMode(700, 500, 900)).toBe('medium');
    expect(resolveMpNavigationRailMode(950, 500, 900)).toBe('expanded');
  });

  it('preserves user expand/collapse override across viewport resizes in createMpNavigationRailModel', () => {
    const modeEvents: string[] = [];
    const rail = createMpNavigationRailModel({
      items: [
        { id: 'home', label: 'Home' },
        { id: 'inbox', label: 'Inbox', badgeCount: 3 },
        { id: 'disabled', label: 'Locked', disabled: true },
        { id: 'settings', label: 'Settings' },
      ],
      viewportWidthPx: 800,
      onModeChange: (m) => modeEvents.push(m),
    });

    expect(rail.getSnapshot()).toMatchObject({
      mode: 'medium',
      showLabels: false,
      isBottomBar: false,
      activeId: 'home',
      userExpanded: null,
    });

    // User expands medium rail -> expanded
    expect(rail.toggleExpanded()).toBe(true);
    expect(rail.getSnapshot()).toMatchObject({
      mode: 'expanded',
      showLabels: true,
      userExpanded: true,
    });

    // Resizing to compact forces compact bottom bar while keeping userExpanded=true
    expect(rail.setViewportWidth(420)).toBe(true);
    expect(rail.getSnapshot()).toMatchObject({
      mode: 'compact',
      isBottomBar: true,
      showLabels: true,
      userExpanded: true,
    });
    expect(rail.toggleExpanded()).toBe(false);

    // Resizing back to medium restores user override (expanded)
    expect(rail.setViewportWidth(768)).toBe(true);
    expect(rail.getSnapshot().mode).toBe('expanded');

    // Explicit collapse overrides desktop expanded viewport
    expect(rail.setViewportWidth(1440)).toBe(true);
    expect(rail.setExpanded(false)).toBe(true);
    expect(rail.getSnapshot().mode).toBe('medium');
    expect(rail.setViewportWidth(Number.NaN)).toBe(false);
    expect(modeEvents).toEqual(['expanded', 'compact', 'expanded', 'medium']);
  });

  it('supports roving Arrow/Home/End/Enter/Space navigation, disabled skipping, and RTL compact arrows in createMpNavigationRailModel', () => {
    const activeEvents: string[] = [];
    const rail = createMpNavigationRailModel({
      items: [
        { id: 'home', label: 'Home' },
        { id: 'locked', label: 'Locked', disabled: true },
        { id: 'inbox', label: 'Inbox' },
        { id: 'settings', label: 'Settings' },
      ],
      viewportWidthPx: 400,
      direction: 'ltr',
      onActiveChange: (id) => activeEvents.push(id),
    });

    expect(rail.select('locked')).toBe(false);
    expect(rail.handleKey('ArrowDown')).toBe(true);
    expect(rail.getSnapshot().focusedId).toBe('inbox');

    rail.handleKey('End');
    expect(rail.getSnapshot().focusedId).toBe('settings');

    rail.handleKey('Home');
    expect(rail.getSnapshot().focusedId).toBe('home');

    // RTL compact mode: ArrowLeft moves forward (skips locked -> inbox), ArrowRight moves backward (home)
    rail.setDirection('rtl');
    rail.handleKey('ArrowLeft');
    expect(rail.getSnapshot().focusedId).toBe('inbox');
    rail.handleKey('Enter');
    expect(rail.getSnapshot().activeId).toBe('inbox');

    rail.handleKey('ArrowRight');
    expect(rail.getSnapshot().focusedId).toBe('home');
    rail.handleKey(' ');
    expect(rail.getSnapshot().activeId).toBe('home');
    expect(activeEvents).toEqual(['inbox', 'home']);
  });

  it('enforces minDistance, non-crossing clamp, and finite guards in createMpRangeSliderModel', () => {
    const changes: Array<[number, number]> = [];
    const model = createMpRangeSliderModel({
      min: 0,
      max: 100,
      step: 5,
      minDistance: 15,
      defaultValue: [80, 20],
      onValueChange: (pair) => changes.push(pair),
    });

    // Initial crossing pair clamps start <= end - minDistance
    expect(model.getSnapshot().start).toBe(5);
    expect(model.getSnapshot().end).toBe(20);
    expect(model.getSnapshot().startRatio).toBeCloseTo(0.05, 6);
    expect(model.getSnapshot().endRatio).toBeCloseTo(0.2, 6);

    // Non-finite inputs are ignored cleanly
    expect(model.setThumb('start', Number.NaN)).toBe(false);
    expect(model.setThumb('end', Number.POSITIVE_INFINITY)).toBe(false);
    expect(model.step(Number.NaN, 'start')).toBe(false);

    // Move end to 80, attempt to push start past end - minDistance (65)
    expect(model.setThumb('end', 80)).toBe(true);
    expect(model.setThumb('start', 95)).toBe(true);
    expect(model.getSnapshot().start).toBe(65);
    expect(model.getSnapshot().end).toBe(80);

    // Attempt to pull end below start + minDistance (80) is clamped (no-op)
    expect(model.setThumb('end', 10)).toBe(false);
    expect(model.getSnapshot().end).toBe(80);
    expect(changes).toEqual([
      [5, 80],
      [65, 80],
    ]);
  });

  it('mirrors RTL ArrowLeft/ArrowRight and handles PageUp/PageDown/Home/End in createMpRangeSliderModel', () => {
    const model = createMpRangeSliderModel({
      min: 0,
      max: 100,
      step: 1,
      minDistance: 10,
      defaultValue: [30, 70],
      direction: 'ltr',
    });

    // LTR: ArrowRight +1, PageUp +10, End clamps start to end - minDistance (60)
    model.handleKey('ArrowRight', 'start');
    expect(model.getSnapshot().start).toBe(31);
    model.handleKey('PageUp', 'start');
    expect(model.getSnapshot().start).toBe(41);
    model.handleKey('End', 'start');
    expect(model.getSnapshot().start).toBe(60);

    // RTL: ArrowLeft increments, ArrowRight decrements
    model.setDirection('rtl');
    model.handleKey('ArrowLeft', 'end');
    expect(model.getSnapshot().end).toBe(71);
    model.handleKey('ArrowRight', 'end');
    expect(model.getSnapshot().end).toBe(70);
    model.handleKey('PageDown', 'start');
    expect(model.getSnapshot().start).toBe(50);
    model.handleKey('Home', 'end');
    expect(model.getSnapshot().end).toBe(60);

    // Disabled freezes all mutations
    model.setDisabled(true);
    expect(model.handleKey('ArrowLeft', 'end')).toBe(false);
    expect(model.setThumb('start', 0)).toBe(false);
    expect(model.focusThumb('end')).toBe(false);
    expect(model.getSnapshot().start).toBe(50);
    expect(model.getSnapshot().end).toBe(60);
  });

  it('notifies and unsubscribes listeners cleanly in navigation-rail and range-slider models', () => {
    const railSeen: string[] = [];
    const rail = createMpNavigationRailModel({
      items: [
        { id: 'a', label: 'A' },
        { id: 'b', label: 'B' },
      ],
    });
    const unsubRail = rail.subscribe((s) => railSeen.push(s.activeId ?? ''));
    rail.select('b');
    unsubRail();
    rail.select('a');
    expect(railSeen).toEqual(['b']);

    const rangeSeen: number[] = [];
    const range = createMpRangeSliderModel({ defaultValue: [10, 90] });
    const unsubRange = range.subscribe((s) => rangeSeen.push(s.start));
    range.setThumb('start', 20);
    unsubRange();
    range.setThumb('start', 30);
    expect(rangeSeen).toEqual([20]);
  });

  it('computes 12-o-clock clockwise degrees and finite guards in pointerMpAngleFromCenter', () => {
    expect(pointerMpAngleFromCenter(0, -10)).toBe(0);
    expect(pointerMpAngleFromCenter(10, 0)).toBe(90);
    expect(pointerMpAngleFromCenter(0, 10)).toBe(180);
    expect(pointerMpAngleFromCenter(-10, 0)).toBe(270);
    expect(pointerMpAngleFromCenter(0, 0)).toBeNull();
    expect(pointerMpAngleFromCenter(Number.NaN, 10)).toBeNull();
    expect(pointerMpAngleFromCenter(10, Number.POSITIVE_INFINITY)).toBeNull();
  });

  it('handles wrap/clamp, Shift 10x, PageUp/PageDown, and Home/End in createMpAngleSliderModel', () => {
    const seen: number[] = [];
    const dial = createMpAngleSliderModel({
      min: 0,
      max: 360,
      step: 1,
      largeStep: 45,
      defaultValue: 0,
      onValueChange: (val) => seen.push(val),
    });

    expect(dial.getSnapshot().angleCss).toBe('0deg');
    expect(dial.getSnapshot().ariaValueText).toBe('0°');

    // Wrap mode: ArrowLeft from 0 wraps to 359
    expect(dial.handleKey('ArrowLeft')).toBe(true);
    expect(dial.getSnapshot().value).toBe(359);

    // ArrowRight wraps back to 0, Shift+ArrowUp +10, PageUp +45, PageDown -45
    dial.handleKey('ArrowRight');
    dial.handleKey('ArrowUp', true);
    expect(dial.getSnapshot().value).toBe(10);
    dial.handleKey('PageUp');
    expect(dial.getSnapshot().value).toBe(55);
    dial.handleKey('PageDown');
    expect(dial.getSnapshot().value).toBe(10);
    dial.handleKey('End');
    expect(dial.getSnapshot().value).toBe(359);
    dial.handleKey('Home');
    expect(dial.getSnapshot().value).toBe(0);

    // Switch to clamp mode
    expect(dial.setWrap(false)).toBe(true);
    dial.handleKey('ArrowLeft');
    expect(dial.getSnapshot().value).toBe(0);
    dial.handleKey('End');
    expect(dial.getSnapshot().value).toBe(360);
    expect(dial.setFromPointer(10, 0)).toBe(true);
    expect(dial.getSnapshot().value).toBe(90);
    expect(dial.setValue(Number.NaN)).toBe(false);
    expect(seen).toEqual([359, 0, 10, 55, 10, 359, 0, 360, 90]);
  });

  it('guards disabled and readOnly mutations in createMpAngleSliderModel', () => {
    const dial = createMpAngleSliderModel({ defaultValue: 45, readOnly: true });
    expect(dial.setValue(90)).toBe(false);
    expect(dial.setFromPointer(0, 10)).toBe(false);
    expect(dial.handleKey('ArrowUp')).toBe(false);
    expect(dial.step(15)).toBe(false);
    expect(dial.getSnapshot().value).toBe(45);

    expect(dial.setReadOnly(false)).toBe(true);
    expect(dial.setDisabled(true)).toBe(true);
    expect(dial.setValue(180)).toBe(false);
    expect(dial.getSnapshot().value).toBe(45);
  });

  it('supports Shift+Arrow range selection, Ctrl/Cmd+A, and disabled skip in createMpGridListModel', () => {
    const selections: string[][] = [];
    const activated: string[] = [];
    const grid = createMpGridListModel({
      items: [
        { id: 'a', textValue: 'Alpha' },
        { id: 'b', textValue: 'Beta', disabled: true },
        { id: 'c', textValue: 'Gamma' },
        { id: 'd', textValue: 'Delta' },
      ],
      selectionMode: 'multiple',
      onSelectionChange: (ids) => selections.push(ids),
      onActivate: (id) => activated.push(id),
    });

    expect(grid.getSnapshot().focusedId).toBe('a');
    expect(grid.toggleSelect('b')).toBe(false);

    // Shift+ArrowDown skips disabled 'b' -> range ['a', 'c']
    grid.handleKey('ArrowDown', { shiftKey: true });
    expect(grid.getSnapshot().selectedIds).toEqual(['a', 'c']);
    expect(grid.getSnapshot().focusedId).toBe('c');

    // Ctrl+A selects all enabled (skips disabled 'b')
    grid.handleKey('a', { ctrlKey: true });
    expect(grid.getSnapshot().selectedIds).toEqual(['a', 'c', 'd']);

    // Escape clears selection, Space toggles focused 'c', Enter toggles off + activates
    grid.handleKey('Escape');
    expect(grid.getSnapshot().selectedIds).toEqual([]);
    grid.handleKey(' ');
    expect(grid.getSnapshot().selectedIds).toEqual(['c']);
    grid.handleKey('Enter');
    expect(grid.getSnapshot().selectedIds).toEqual([]);
    expect(activated).toEqual(['c']);
    expect(selections).toEqual([['a', 'c'], ['a', 'c', 'd'], [], ['c'], []]);
  });

  it('handles wrap-around typeahead with timeout reset and innerFocusActive in createMpGridListModel', () => {
    let clock = 1000;
    const grid = createMpGridListModel({
      items: [
        { id: '1', textValue: 'Apple' },
        { id: '2', textValue: 'Apricot' },
        { id: '3', textValue: 'Banana' },
        { id: '4', textValue: 'Cherry' },
      ],
      selectionMode: 'single',
      typeaheadTimeoutMs: 500,
      now: () => clock,
    });

    grid.typeahead('b');
    expect(grid.getSnapshot().focusedId).toBe('3');

    // Advance past timeout so buffer resets; 'a' wraps to Apple ('1'), then 'p' -> Apricot? Wait: buffer is 'ap' matches Apple or wraps
    clock += 800;
    grid.typeahead('a');
    expect(grid.getSnapshot().focusedId).toBe('1');
    grid.handleKey(' ');
    expect(grid.getSnapshot().selectedIds).toEqual(['1']);

    // ArrowRight enables innerFocusActive; Escape clears innerFocusActive without clearing selection
    grid.handleKey('ArrowRight');
    expect(grid.getSnapshot().innerFocusActive).toBe(true);
    grid.handleKey('Escape');
    expect(grid.getSnapshot().innerFocusActive).toBe(false);
    expect(grid.getSnapshot().selectedIds).toEqual(['1']);

    // ArrowRight then ArrowLeft exits innerFocusActive
    grid.handleKey('ArrowRight');
    grid.handleKey('ArrowLeft');
    expect(grid.getSnapshot().innerFocusActive).toBe(false);
  });

  it('prunes stale and newly disabled IDs on setItems in createMpGridListModel', () => {
    const grid = createMpGridListModel({
      items: [
        { id: 'x', textValue: 'Xray' },
        { id: 'y', textValue: 'Yankee' },
        { id: 'z', textValue: 'Zulu' },
      ],
      selectionMode: 'multiple',
      defaultSelectedIds: ['x', 'y', 'z'],
    });

    expect(grid.getSnapshot().selectedIds).toEqual(['x', 'y', 'z']);
    grid.focusItem('y');
    grid.setItems([
      { id: 'x', textValue: 'Xray', disabled: true },
      { id: 'z', textValue: 'Zulu' },
    ]);
    expect(grid.getSnapshot().selectedIds).toEqual(['z']);
    expect(grid.getSnapshot().focusedId).toBe('z');
  });

  it('notifies and unsubscribes listeners cleanly in angle-slider and grid-list models', () => {
    const angleSeen: number[] = [];
    const dial = createMpAngleSliderModel({ defaultValue: 10 });
    const unsubAngle = dial.subscribe((s) => angleSeen.push(s.value));
    dial.setValue(25);
    unsubAngle();
    dial.setValue(40);
    expect(angleSeen).toEqual([25]);

    const gridSeen: string[] = [];
    const grid = createMpGridListModel({
      items: [
        { id: '1', textValue: 'One' },
        { id: '2', textValue: 'Two' },
      ],
    });
    const unsubGrid = grid.subscribe((s) => gridSeen.push(s.focusedId ?? ''));
    grid.focusItem('2');
    unsubGrid();
    grid.focusItem('1');
    expect(gridSeen).toEqual(['2']);
  });

  it('formats MM:SS.cc and clamps negative/non-finite inputs in formatMpStopwatchMs', () => {
    expect(formatMpStopwatchMs(0)).toBe('00:00.00');
    expect(formatMpStopwatchMs(1250)).toBe('00:01.25');
    expect(formatMpStopwatchMs(62259)).toBe('01:02.25');
    expect(formatMpStopwatchMs(600000)).toBe('10:00.00');
    expect(formatMpStopwatchMs(-500)).toBe('00:00.00');
    expect(formatMpStopwatchMs(Number.NaN)).toBe('00:00.00');
    expect(formatMpStopwatchMs(Number.POSITIVE_INFINITY)).toBe('00:00.00');
  });

  it('steps deterministically, tracks lap deltas, enforces maxLaps, and resets in createMpStopwatchModel', () => {
    const laps: Array<{ index: number; totalMs: number; deltaMs: number }> = [];
    const model = createMpStopwatchModel({
      maxLaps: 2,
      onLap: (entry) => laps.push({ index: entry.index, totalMs: entry.totalMs, deltaMs: entry.deltaMs }),
    });

    // Stepping while paused or with non-finite/non-positive deltas is ignored
    expect(model.step(1000)).toBe(false);
    expect(model.pause()).toBe(false);
    expect(model.start()).toBe(true);
    expect(model.start()).toBe(false);
    expect(model.step(Number.NaN)).toBe(false);
    expect(model.step(0)).toBe(false);
    expect(model.step(-100)).toBe(false);

    expect(model.step(1250)).toBe(true);
    expect(model.getSnapshot().formatted).toBe('00:01.25');
    const l1 = model.lap();
    expect(l1).toEqual({
      index: 1,
      totalMs: 1250,
      deltaMs: 1250,
      formattedTotal: '00:01.25',
      formattedDelta: '00:01.25',
    });

    model.step(2000);
    const l2 = model.lap();
    expect(l2.deltaMs).toBe(2000);

    model.step(500);
    const l3 = model.lap();
    expect(l3.index).toBe(3);
    expect(l3.totalMs).toBe(3750);
    expect(l3.deltaMs).toBe(500);
    // maxLaps=2 keeps only the latest two laps
    expect(model.getSnapshot().laps.map((l) => l.index)).toEqual([2, 3]);
    expect(model.getSnapshot().lastDeltaMs).toBe(500);
    expect(laps).toHaveLength(3);

    expect(model.toggle()).toBe(false);
    expect(model.step(500)).toBe(false);
    expect(model.getSnapshot().elapsedMs).toBe(3750);

    model.reset();
    expect(model.getSnapshot()).toEqual({
      elapsedMs: 0,
      formatted: '00:00.00',
      running: false,
      laps: [],
      lastDeltaMs: 0,
    });
  });

  it('supports initialElapsedMs and subscriber cleanup in createMpStopwatchModel', () => {
    const seen: string[] = [];
    const model = createMpStopwatchModel({ initialElapsedMs: 61500 });
    expect(model.getSnapshot().formatted).toBe('01:01.50');

    const unsub = model.subscribe((snap) => seen.push(snap.formatted));
    model.start();
    model.step(500);
    unsub();
    model.step(1000);
    expect(seen).toEqual(['01:01.50', '01:02.00']);
  });

  it('normalizes and formats shortcuts across mac and other platforms', () => {
    expect(normalizeMpShortcutBinding('commandorcontrol + shift + k')).toBe('Mod+Shift+K');
    expect(normalizeMpShortcutBinding('ctrl+option+esc')).toBe('Ctrl+Alt+Escape');
    expect(normalizeMpShortcutBinding('Shift')).toBe('');
    expect(normalizeMpShortcutBinding('   ')).toBe('');

    expect(formatMpShortcutBinding('Mod+Shift+K', 'mac')).toBe('⇧⌘K');
    expect(formatMpShortcutBinding('Ctrl+Alt+Enter', 'mac')).toBe('⌃⌥↵');
    expect(formatMpShortcutBinding('Mod+Shift+K', 'other')).toBe('Ctrl+Shift+K');
    expect(formatMpShortcutBinding('Alt+Space', 'other')).toBe('Alt+Space');
  });

  it('guards IME composition and bare modifiers in createMpShortcutRecorderModel', () => {
    const onChange = vi.fn();
    const rec = createMpShortcutRecorderModel({ platform: 'mac', onChange });

    expect(rec.recordKey({ key: 'k', metaKey: true })).toBe('ignored');
    expect(rec.startRecording()).toBe(true);
    expect(rec.recordKey({ key: 'k', metaKey: true, isComposing: true })).toBe('ignored');
    expect(rec.recordKey({ key: 'k', metaKey: true, keyCode: 229 })).toBe('ignored');
    expect(rec.recordKey({ key: 'Shift', shiftKey: true })).toBe('ignored');
    expect(rec.recordKey({ key: 'Meta', metaKey: true })).toBe('ignored');
    expect(rec.getSnapshot().recording).toBe(true);
    expect(rec.getSnapshot().binding).toBe('');
    expect(onChange).not.toHaveBeenCalled();

    expect(rec.recordKey({ key: 'k', metaKey: true, shiftKey: true })).toBe('recorded');
    expect(rec.getSnapshot()).toMatchObject({
      binding: 'Meta+Shift+K',
      displayLabel: '⇧⌘K',
      recording: false,
      conflict: null,
    });
    expect(onChange).toHaveBeenCalledWith('Meta+Shift+K', '⇧⌘K');
  });

  it('cancels on bare Escape and clears on bare Backspace/Delete in createMpShortcutRecorderModel', () => {
    const onChange = vi.fn();
    const rec = createMpShortcutRecorderModel({ defaultBinding: 'Ctrl+S', onChange });

    rec.startRecording();
    expect(rec.recordKey({ key: 'Escape' })).toBe('canceled');
    expect(rec.getSnapshot().recording).toBe(false);
    expect(rec.getSnapshot().binding).toBe('Ctrl+S');
    expect(onChange).not.toHaveBeenCalled();

    rec.startRecording();
    expect(rec.recordKey({ key: 'Backspace' })).toBe('cleared');
    expect(rec.getSnapshot().binding).toBe('');
    expect(onChange).toHaveBeenCalledWith('', '');

    rec.setBinding('Alt+D');
    rec.startRecording();
    expect(rec.recordKey({ key: 'Delete' })).toBe('cleared');
    expect(rec.getSnapshot().binding).toBe('');
    expect(onChange).toHaveBeenCalledTimes(2);
  });

  it('detects platform-aware reserved conflicts including Mod expansion in createMpShortcutRecorderModel', () => {
    const conflicts: Array<{ binding: string; reserved: string; displayLabel: string }> = [];
    const rec = createMpShortcutRecorderModel({
      platform: 'other',
      defaultBinding: 'Alt+J',
      reserved: ['Mod+K', 'Ctrl+Shift+P'],
      onConflict: (binding, reserved, displayLabel) => conflicts.push({ binding, reserved, displayLabel }),
    });

    rec.startRecording();
    expect(rec.recordKey({ key: 'k', ctrlKey: true })).toBe('conflict');
    expect(rec.getSnapshot()).toMatchObject({
      binding: 'Alt+J',
      conflict: 'Mod+K',
      conflictLabel: 'Ctrl+K',
      recording: true,
    });
    expect(conflicts).toEqual([{ binding: 'Ctrl+K', reserved: 'Mod+K', displayLabel: 'Ctrl+K' }]);

    // Switching platform to mac clears Ctrl+K vs Mod+K collision for stored/next checks
    expect(rec.setPlatform('mac')).toBe(true);
    expect(rec.recordKey({ key: 'k', metaKey: true })).toBe('conflict');
    expect(conflicts[1]).toEqual({ binding: 'Meta+K', reserved: 'Mod+K', displayLabel: '⌘K' });

    // Non-conflicting chord records cleanly and clears conflict
    expect(rec.recordKey({ key: 'm', metaKey: true, altKey: true })).toBe('recorded');
    expect(rec.getSnapshot().conflict).toBeNull();
    expect(rec.getSnapshot().binding).toBe('Meta+Alt+M');
    expect(rec.getSnapshot().displayLabel).toBe('⌥⌘M');
  });

  it('respects disabled guard and unsubscribes cleanly in createMpShortcutRecorderModel', () => {
    const seen: string[] = [];
    const rec = createMpShortcutRecorderModel({ disabled: true });
    const unsub = rec.subscribe((s) => seen.push(s.binding));

    expect(rec.startRecording()).toBe(false);
    expect(rec.recordKey({ key: 'k', ctrlKey: true })).toBe('ignored');
    expect(rec.setDisabled(false)).toBe(true);
    rec.setBinding('Ctrl+B');
    unsub();
    rec.setBinding('Ctrl+I');
    expect(seen).toEqual(['', 'Ctrl+B']);
  });

  it('manages open/close/toggle state and callbacks in createMpSplitButtonModel', () => {
    const openChanges: boolean[] = [];
    const onPrimary = vi.fn();
    const model = createMpSplitButtonModel({
      onOpenChange: (open) => openChanges.push(open),
      onPrimaryAction: onPrimary,
    });

    expect(model.getSnapshot()).toEqual({ open: false, disabled: false });
    expect(model.closeMenu()).toBe(false);
    expect(model.openMenu()).toBe(true);
    expect(model.openMenu()).toBe(false);
    expect(model.getSnapshot().open).toBe(true);

    // Primary action fires callback and closes open menu
    expect(model.triggerPrimary()).toBe(true);
    expect(onPrimary).toHaveBeenCalledTimes(1);
    expect(model.getSnapshot().open).toBe(false);

    expect(model.toggleMenu()).toBe(true);
    expect(model.toggleMenu()).toBe(false);
    expect(openChanges).toEqual([true, false, true, false]);
  });

  it('handles IME-safe ArrowDown/Escape keyboard transitions in createMpSplitButtonModel', () => {
    const model = createMpSplitButtonModel();

    expect(model.handleKey('ArrowDown', true)).toBe('ignored');
    expect(model.handleKey('ArrowDown', false, 229)).toBe('ignored');
    expect(model.getSnapshot().open).toBe(false);

    expect(model.handleKey('ArrowDown')).toBe('opened');
    expect(model.getSnapshot().open).toBe(true);
    expect(model.handleKey('ArrowDown')).toBe('ignored');

    expect(model.handleKey('Escape', true)).toBe('ignored');
    expect(model.handleKey('Escape', false, 229)).toBe('ignored');
    expect(model.getSnapshot().open).toBe(true);

    expect(model.handleKey('Escape')).toBe('closed');
    expect(model.getSnapshot().open).toBe(false);
  });

  it('enforces disabled guards and closes open menu when disabled in createMpSplitButtonModel', () => {
    const onOpenChange = vi.fn();
    const onPrimary = vi.fn();
    const model = createMpSplitButtonModel({
      defaultOpen: true,
      onOpenChange,
      onPrimaryAction: onPrimary,
    });

    expect(model.getSnapshot().open).toBe(true);
    expect(model.setDisabled(true)).toBe(true);
    expect(model.setDisabled(true)).toBe(false);
    expect(model.getSnapshot()).toEqual({ open: false, disabled: true });
    expect(onOpenChange).toHaveBeenCalledWith(false);

    expect(model.openMenu()).toBe(false);
    expect(model.toggleMenu()).toBe(false);
    expect(model.triggerPrimary()).toBe(false);
    expect(model.handleKey('ArrowDown')).toBe('ignored');
    expect(onPrimary).not.toHaveBeenCalled();

    // Unsubscribe cleanly
    const seen: boolean[] = [];
    const unsub = model.subscribe((s) => seen.push(s.open));
    model.setDisabled(false);
    model.openMenu();
    unsub();
    model.closeMenu();
    expect(seen).toEqual([false, true]);
  });

  it('resets to defaultOpen when enabled in createMpSplitButtonModel', () => {
    const model = createMpSplitButtonModel({ defaultOpen: true });
    model.closeMenu();
    expect(model.getSnapshot().open).toBe(false);
    model.reset();
    expect(model.getSnapshot().open).toBe(true);
  });

  it('defaults cooldown to 60s and formats displayLabel in createMpCountdownButtonModel', () => {
    const model = createMpCountdownButtonModel();
    expect(model.getSnapshot()).toEqual({
      cooldownSeconds: 60,
      remainingSeconds: 0,
      coolingDown: false,
      disabled: false,
      buttonDisabled: false,
      idleLabel: 'Send code',
      displayLabel: 'Send code',
    });

    const invalid = createMpCountdownButtonModel({ cooldownSeconds: Number.NaN, idleLabel: '  ' });
    expect(invalid.getSnapshot().cooldownSeconds).toBe(60);
    expect(invalid.getSnapshot().idleLabel).toBe('Send code');
  });

  it('triggers cooldown, ticks deterministically, fires onComplete, and resets in createMpCountdownButtonModel', () => {
    const onSend = vi.fn();
    const onComplete = vi.fn();
    const model = createMpCountdownButtonModel({
      cooldownSeconds: 3,
      idleLabel: 'Send OTP',
      onSend,
      onComplete,
    });

    // Tick while idle is ignored
    expect(model.tick(1)).toBe(false);
    expect(model.trigger()).toBe(true);
    expect(onSend).toHaveBeenCalledTimes(1);
    expect(model.getSnapshot()).toMatchObject({
      remainingSeconds: 3,
      coolingDown: true,
      buttonDisabled: true,
      displayLabel: 'Send OTP (3s)',
    });

    // Re-trigger during cooldown is ignored
    expect(model.trigger()).toBe(false);
    expect(onSend).toHaveBeenCalledTimes(1);

    // Invalid ticks are ignored
    expect(model.tick(0)).toBe(false);
    expect(model.tick(-2)).toBe(false);
    expect(model.tick(Number.NaN)).toBe(false);

    expect(model.tick(1)).toBe(true);
    expect(model.getSnapshot().displayLabel).toBe('Send OTP (2s)');
    expect(onComplete).not.toHaveBeenCalled();

    expect(model.tick(5)).toBe(true);
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(model.getSnapshot()).toMatchObject({
      remainingSeconds: 0,
      coolingDown: false,
      buttonDisabled: false,
      displayLabel: 'Send OTP',
    });

    model.trigger();
    model.reset();
    expect(model.getSnapshot().coolingDown).toBe(false);
    expect(model.getSnapshot().remainingSeconds).toBe(0);
  });

  it('respects disabled state and rejects triggers in createMpCountdownButtonModel', () => {
    const onSend = vi.fn();
    const model = createMpCountdownButtonModel({ disabled: true, cooldownSeconds: 10, onSend });
    expect(model.getSnapshot().buttonDisabled).toBe(true);
    expect(model.trigger()).toBe(false);
    expect(onSend).not.toHaveBeenCalled();

    expect(model.setDisabled(false)).toBe(true);
    expect(model.setCooldownSeconds(15)).toBe(true);
    expect(model.setIdleLabel('Resend')).toBe(true);
    expect(model.getSnapshot().cooldownSeconds).toBe(15);
    expect(model.getSnapshot().idleLabel).toBe('Resend');
    expect(model.trigger()).toBe(true);
    expect(model.getSnapshot().displayLabel).toBe('Resend (15s)');
  });

  it('notifies and unsubscribes cleanly in createMpCountdownButtonModel', () => {
    const seen: string[] = [];
    const model = createMpCountdownButtonModel({ cooldownSeconds: 2, idleLabel: 'Go' });
    const unsub = model.subscribe((snap) => seen.push(snap.displayLabel));
    model.trigger();
    model.tick(1);
    unsub();
    model.tick(1);
    expect(seen).toEqual(['Go (2s)', 'Go (1s)']);
  });

  it('handles single-expand toggle, unknown IDs, and collapseAll in createMpDisclosureGroupModel', () => {
    const changes: string[][] = [];
    const model = createMpDisclosureGroupModel({
      itemIds: ['a', 'b', 'c'],
      defaultExpandedIds: ['a', 'b', 'missing'],
      onExpandedChange: (ids) => changes.push(ids),
    });

    // Single mode keeps only the first valid defaultExpandedId
    expect(model.getSnapshot()).toEqual({
      expandedIds: ['a'],
      allowsMultipleExpanded: false,
      disabled: false,
    });

    expect(model.toggle('unknown')).toEqual(['a']);
    expect(model.expandAll()).toEqual(['a']);
    expect(model.toggle('b')).toEqual(['b']);
    expect(model.toggle('b')).toEqual([]);
    expect(model.expand('c')).toEqual(['c']);
    expect(model.collapseAll()).toEqual([]);
    expect(changes).toEqual([['b'], [], ['c'], []]);
  });

  it('supports allowsMultipleExpanded, expandAll, collapse, and narrowing to single in createMpDisclosureGroupModel', () => {
    const changes: string[][] = [];
    const model = createMpDisclosureGroupModel({
      itemIds: ['one', 'two', 'three'],
      allowsMultipleExpanded: true,
      onExpandedChange: (ids) => changes.push(ids),
    });

    expect(model.expandAll()).toEqual(['one', 'two', 'three']);
    expect(model.expandAll()).toEqual(['one', 'two', 'three']);
    expect(model.collapse('two')).toEqual(['one', 'three']);

    // Switching allowsMultiple off collapses extras to the first expanded item
    expect(model.setAllowsMultiple(false)).toBe(true);
    expect(model.getSnapshot().expandedIds).toEqual(['one']);
    expect(changes).toEqual([['one', 'two', 'three'], ['one', 'three'], ['one']]);
  });

  it('guards disabled mutations, prunes stale IDs, and resets in createMpDisclosureGroupModel', () => {
    const model = createMpDisclosureGroupModel({
      itemIds: ['x', 'y', 'z'],
      allowsMultipleExpanded: true,
      defaultExpandedIds: ['x', 'z'],
    });

    model.setItemIds(['z', 'w']);
    expect(model.getSnapshot().expandedIds).toEqual(['z']);

    expect(model.setDisabled(true)).toBe(true);
    expect(model.toggle('w')).toEqual(['z']);
    expect(model.expandAll()).toEqual(['z']);
    expect(model.collapseAll()).toEqual(['z']);

    model.setDisabled(false);
    model.setItemIds(['x', 'y', 'z']);
    model.reset();
    expect(model.getSnapshot().expandedIds).toEqual(['x', 'z']);
  });

  it('notifies and unsubscribes cleanly in createMpDisclosureGroupModel', () => {
    const seen: string[][] = [];
    const model = createMpDisclosureGroupModel({
      itemIds: ['p', 'q'],
      allowsMultipleExpanded: true,
    });
    const unsub = model.subscribe((snap) => seen.push(snap.expandedIds));
    model.toggle('p');
    unsub();
    model.toggle('q');
    expect(seen).toEqual([['p']]);
  });

  it('guards rapid double-clicks within armingGuardMs using injectable now() in createMpInlineConfirmModel', () => {
    let clock = 1000;
    const onConfirm = vi.fn();
    const phases: string[] = [];
    const model = createMpInlineConfirmModel({
      armingGuardMs: 250,
      autoResetMs: 4000,
      now: () => clock,
      onConfirm,
      onPhaseChange: (phase) => phases.push(phase),
    });

    expect(model.getSnapshot()).toEqual({ phase: 'idle', armedAtMs: null, disabled: false });
    expect(model.press()).toBe('armed');
    expect(model.getSnapshot()).toEqual({ phase: 'armed', armedAtMs: 1000, disabled: false });

    // Rapid accidental double-click within guard window is ignored
    clock = 1150;
    expect(model.press()).toBe('ignored');
    expect(model.getSnapshot().phase).toBe('armed');
    expect(onConfirm).not.toHaveBeenCalled();

    // At exactly armingGuardMs (250ms), press confirms
    clock = 1250;
    expect(model.press()).toBe('confirmed');
    expect(model.getSnapshot()).toEqual({ phase: 'confirmed', armedAtMs: null, disabled: false });
    expect(onConfirm).toHaveBeenCalledTimes(1);

    // Further presses are ignored until reset()
    expect(model.press()).toBe('ignored');
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(phases).toEqual(['armed', 'confirmed']);
  });

  it('expires armed phase on tick() after autoResetMs and supports cancel() in createMpInlineConfirmModel', () => {
    let clock = 5000;
    const model = createMpInlineConfirmModel({
      armingGuardMs: 200,
      autoResetMs: 4000,
      now: () => clock,
    });

    expect(model.tick()).toBe(false);
    expect(model.cancel()).toBe(false);

    model.press();
    clock = 8999;
    expect(model.tick()).toBe(false);
    expect(model.getSnapshot().phase).toBe('armed');

    clock = 9000;
    expect(model.tick()).toBe(true);
    expect(model.getSnapshot()).toEqual({ phase: 'idle', armedAtMs: null, disabled: false });

    model.press();
    expect(model.cancel()).toBe(true);
    expect(model.getSnapshot().phase).toBe('idle');
  });

  it('cancels armed phase on setDisabled(true) and ignores invalid timing fallbacks in createMpInlineConfirmModel', () => {
    let clock = 0;
    const onConfirm = vi.fn();
    const model = createMpInlineConfirmModel({
      armingGuardMs: -50,
      autoResetMs: Number.NaN,
      now: () => clock,
      onConfirm,
    });

    model.press();
    clock = 100;
    // Default guardMs=250 blocks premature confirm
    expect(model.press()).toBe('ignored');

    expect(model.setDisabled(true)).toBe(true);
    expect(model.getSnapshot()).toEqual({ phase: 'idle', armedAtMs: null, disabled: true });
    expect(model.press()).toBe('ignored');
    expect(onConfirm).not.toHaveBeenCalled();

    model.setDisabled(false);
    model.press();
    clock = 4099;
    expect(model.tick()).toBe(false);
    clock = 4100;
    expect(model.tick()).toBe(true);
  });

  it('resets confirmed state and unsubscribes cleanly in createMpInlineConfirmModel', () => {
    let clock = 0;
    const seen: string[] = [];
    const model = createMpInlineConfirmModel({
      armingGuardMs: 0,
      now: () => clock,
    });
    const unsub = model.subscribe((snap) => seen.push(snap.phase));
    model.press();
    model.press();
    expect(model.getSnapshot().phase).toBe('confirmed');
    unsub();
    model.reset();
    expect(model.getSnapshot().phase).toBe('idle');
    expect(seen).toEqual(['armed', 'confirmed']);
  });

  it('toggles play/pause and emits onPauseChange in createMpMarqueeModel', () => {
    const changes: boolean[] = [];
    const model = createMpMarqueeModel({
      onPauseChange: (paused) => changes.push(paused),
    });

    expect(model.getSnapshot()).toMatchObject({
      isPaused: false,
      isHovered: false,
      pauseOnHover: true,
      direction: 'start',
      reverse: false,
      speedPxPerSec: 48,
      repeatCount: 2,
      reducedMotion: false,
      isEffectivelyRunning: true,
    });

    expect(model.play()).toBe(false);
    expect(model.pause()).toBe(true);
    expect(model.pause()).toBe(false);
    expect(model.getSnapshot().isEffectivelyRunning).toBe(false);
    expect(model.toggle()).toBe(false);
    expect(model.getSnapshot().isEffectivelyRunning).toBe(true);
    expect(changes).toEqual([true, false]);
  });

  it('respects hover pause and reducedMotion without firing onPauseChange in createMpMarqueeModel', () => {
    const changes: boolean[] = [];
    const model = createMpMarqueeModel({
      pauseOnHover: true,
      onPauseChange: (paused) => changes.push(paused),
    });

    expect(model.hoverEnter()).toBe(true);
    expect(model.getSnapshot().isEffectivelyRunning).toBe(false);
    expect(model.setPauseOnHover(false)).toBe(true);
    expect(model.getSnapshot().isEffectivelyRunning).toBe(true);
    expect(model.hoverLeave()).toBe(true);

    expect(model.setReducedMotion(true)).toBe(true);
    expect(model.getSnapshot().isEffectivelyRunning).toBe(false);
    expect(model.setReducedMotion(false)).toBe(true);
    expect(model.getSnapshot().isEffectivelyRunning).toBe(true);
    expect(changes).toEqual([]);
  });

  it('clamps speedPxPerSec and repeatCount and handles reverse/direction in createMpMarqueeModel', () => {
    const model = createMpMarqueeModel({
      speedPxPerSec: 999,
      repeatCount: 12.8,
      direction: 'end',
      reverse: true,
    });
    expect(model.getSnapshot().speedPxPerSec).toBe(400);
    expect(model.getSnapshot().repeatCount).toBe(8);
    expect(model.getSnapshot().direction).toBe('end');
    expect(model.getSnapshot().reverse).toBe(true);

    expect(model.setSpeedPxPerSec(2)).toBe(true);
    expect(model.getSnapshot().speedPxPerSec).toBe(8);
    expect(model.setSpeedPxPerSec(Number.NaN)).toBe(true);
    expect(model.getSnapshot().speedPxPerSec).toBe(48);
    expect(model.setRepeatCount(0)).toBe(true);
    expect(model.getSnapshot().repeatCount).toBe(1);
    expect(model.setDirection('start')).toBe(true);
    expect(model.setReverse(false)).toBe(true);
    expect(model.getSnapshot().direction).toBe('start');
    expect(model.getSnapshot().reverse).toBe(false);
  });

  it('notifies and unsubscribes cleanly in createMpMarqueeModel', () => {
    const seen: boolean[] = [];
    const model = createMpMarqueeModel();
    const unsub = model.subscribe((snap) => seen.push(snap.isPaused));
    model.pause();
    unsub();
    model.play();
    expect(seen).toEqual([true]);
  });

  it('clamps non-finite coordinates and supports fine/coarse move in createMpColorAreaModel', () => {
    const seen: Array<{ x: number; y: number }> = [];
    const model = createMpColorAreaModel({
      defaultValue: { x: 1.5, y: Number.NaN },
      step: 0.01,
      coarseStep: 0.1,
      onChange: (pt) => seen.push(pt),
    });

    expect(model.getSnapshot()).toMatchObject({
      x: 1,
      y: 0.5,
      step: 0.01,
      coarseStep: 0.1,
      dir: 'ltr',
      disabled: false,
      isDragging: false,
      ariaValueText: '100%, 50%',
    });

    expect(model.set(Number.POSITIVE_INFINITY, 0.2)).toBe(false);
    expect(model.set(0.5, -0.2)).toBe(true);
    expect(model.move(-2, 1, true)).toBe(true);
    expect(model.move(1, 2, false)).toBe(true);
    expect(seen).toEqual([
      { x: 0.5, y: 0 },
      { x: 0.3, y: 0.1 },
      { x: 0.31, y: 0.12 },
    ]);
  });

  it('handles keyboard arrows, Shift coarse step, Home/End, and RTL mirroring in createMpColorAreaModel', () => {
    const model = createMpColorAreaModel({
      defaultValue: { x: 0.5, y: 0.5 },
      dir: 'ltr',
    });

    model.handleKey('ArrowRight');
    expect(model.getSnapshot().x).toBe(0.51);
    model.handleKey('ArrowUp', true);
    expect(model.getSnapshot().y).toBe(0.6);
    model.handleKey('Home');
    expect(model.getSnapshot().x).toBe(0);
    model.handleKey('End');
    expect(model.getSnapshot().x).toBe(1);

    expect(model.setDir('rtl')).toBe(true);
    model.set(0.5, 0.5);
    // In RTL, ArrowLeft increases x and ArrowRight decreases x
    model.handleKey('ArrowLeft', true);
    expect(model.getSnapshot().x).toBe(0.6);
    model.handleKey('ArrowRight');
    expect(model.getSnapshot().x).toBe(0.59);
  });

  it('guards disabled interactions and manages dragging state in createMpColorAreaModel', () => {
    const onChange = vi.fn();
    const model = createMpColorAreaModel({ defaultValue: { x: 0.4, y: 0.6 }, onChange });

    expect(model.dragStart()).toBe(true);
    expect(model.getSnapshot().isDragging).toBe(true);

    expect(model.setDisabled(true)).toBe(true);
    expect(model.getSnapshot().isDragging).toBe(false);
    expect(model.set(0.9, 0.9)).toBe(false);
    expect(model.handleKey('ArrowUp')).toBe(false);
    expect(model.dragStart()).toBe(false);
    expect(onChange).not.toHaveBeenCalled();

    expect(model.setDisabled(false)).toBe(true);
    expect(model.dragStart()).toBe(true);
    expect(model.dragEnd()).toBe(true);
  });

  it('notifies and unsubscribes cleanly in createMpColorAreaModel', () => {
    const seen: string[] = [];
    const model = createMpColorAreaModel({ defaultValue: { x: 0.2, y: 0.3 } });
    const unsub = model.subscribe((snap) => seen.push(snap.ariaValueText));
    model.set(0.5, 0.5);
    unsub();
    model.set(0.8, 0.9);
    expect(seen).toEqual(['50%, 50%']);
  });

  it('selects initial enabled item and handles RTL horizontal arrows in createMpSegmentGroupModel', () => {
    const changes: string[] = [];
    const model = createMpSegmentGroupModel({
      items: [
        { value: 'day', label: 'Day' },
        { value: 'week', label: 'Week', disabled: true },
        { value: 'month', label: 'Month' },
      ],
      defaultValue: 'week',
      orientation: 'horizontal',
      dir: 'ltr',
      onValueChange: (val) => changes.push(val),
    });

    // Disabled defaultValue falls back to first enabled item
    expect(model.getSnapshot().value).toBe('day');
    expect(model.getSnapshot().activeIndex).toBe(0);
    expect(model.select('week')).toBe(false);

    // ArrowRight skips disabled 'week' -> 'month'
    expect(model.handleKey('ArrowRight')).toBe(true);
    expect(model.getSnapshot().value).toBe('month');
    expect(model.handleKey('Home')).toBe(true);
    expect(model.getSnapshot().value).toBe('day');
    expect(model.handleKey('End')).toBe(true);
    expect(model.getSnapshot().value).toBe('month');

    // RTL mirroring: ArrowRight goes backward ('month' -> 'day'), ArrowLeft goes forward ('day' -> 'month')
    expect(model.setDir('rtl')).toBe(true);
    expect(model.handleKey('ArrowRight')).toBe(true);
    expect(model.getSnapshot().value).toBe('day');
    expect(model.handleKey('ArrowLeft')).toBe(true);
    expect(model.getSnapshot().value).toBe('month');

    expect(changes).toEqual(['month', 'day', 'month', 'day', 'month']);
  });

  it('supports vertical orientation and blocks selection when disabled in createMpSegmentGroupModel', () => {
    const model = createMpSegmentGroupModel({
      items: [
        { value: 'list', label: 'List' },
        { value: 'grid', label: 'Grid' },
      ],
      orientation: 'vertical',
      defaultValue: 'list',
    });

    expect(model.handleKey('ArrowLeft')).toBe(false);
    expect(model.handleKey('ArrowDown')).toBe(true);
    expect(model.getSnapshot().value).toBe('grid');
    expect(model.handleKey('ArrowUp')).toBe(true);
    expect(model.getSnapshot().value).toBe('list');

    expect(model.setDisabled(true)).toBe(true);
    expect(model.select('grid')).toBe(false);
    expect(model.handleKey('ArrowDown')).toBe(false);
    expect(model.getSnapshot().value).toBe('list');
  });

  it('prunes removed or disabled values on setItems in createMpSegmentGroupModel', () => {
    const changes: string[] = [];
    const model = createMpSegmentGroupModel({
      items: [
        { value: 'a', label: 'A' },
        { value: 'b', label: 'B' },
      ],
      defaultValue: 'b',
      onValueChange: (val) => changes.push(val),
    });

    model.setItems([
      { value: 'a', label: 'A' },
      { value: 'b', label: 'B', disabled: true },
    ]);
    expect(model.getSnapshot().value).toBe('a');
    expect(changes).toEqual(['a']);

    model.setItems([{ value: 'c', label: 'C', disabled: true }]);
    expect(model.getSnapshot().value).toBeNull();
    expect(model.getSnapshot().activeIndex).toBe(-1);
  });

  it('notifies and unsubscribes cleanly in createMpSegmentGroupModel', () => {
    const seen: Array<string | null> = [];
    const model = createMpSegmentGroupModel({
      items: [
        { value: 'x', label: 'X' },
        { value: 'y', label: 'Y' },
      ],
    });
    const unsub = model.subscribe((snap) => seen.push(snap.value));
    model.select('y');
    unsub();
    model.select('x');
    expect(seen).toEqual(['y']);
  });

  it('flattens objects, toggles paths, and handles expandAll/collapseAll in createMpJsonTreeModel', () => {
    const changes: Array<readonly string[]> = [];
    const data = {
      name: 'monok-ui',
      meta: {
        version: '0.4.0',
        tags: ['wc', 'mp'],
      },
    };
    const model = createMpJsonTreeModel({
      data,
      onExpandedChange: (paths) => changes.push(paths),
    });

    expect(model.getSnapshot().expandedPaths).toEqual(['$']);
    expect(model.getSnapshot().visibleNodes.map((n) => n.path)).toEqual([
      '$',
      '$.name',
      '$.meta',
    ]);

    model.toggle('$.meta');
    expect(model.getSnapshot().visibleNodes.map((n) => n.path)).toEqual([
      '$',
      '$.name',
      '$.meta',
      '$.meta.version',
      '$.meta.tags',
    ]);

    model.expandAll();
    expect(model.getSnapshot().expandedPaths).toEqual(['$', '$.meta', '$.meta.tags']);
    expect(model.getSnapshot().visibleNodes.some((n) => n.path === '$.meta.tags[0]')).toBe(true);

    model.collapseAll();
    expect(model.getSnapshot().expandedPaths).toEqual([]);
    expect(model.getSnapshot().visibleNodes).toHaveLength(1);
    expect(changes).toEqual([
      ['$', '$.meta'],
      ['$', '$.meta', '$.meta.tags'],
      [],
    ]);
  });

  it('detects circular references with WeakSet while allowing shared DAG nodes in createMpJsonTreeModel', () => {
    const shared = { label: 'shared' };
    const cyclic: Record<string, unknown> = { a: shared, b: shared };
    cyclic.self = cyclic;

    const model = createMpJsonTreeModel({ data: cyclic });
    const nodes = model.expandAll() && model.getSnapshot().visibleNodes;
    const circularNode = nodes.find((n) => n.path === '$.self');
    expect(circularNode).toMatchObject({
      kind: 'circular',
      summary: '[Circular]',
      expandable: false,
      expanded: false,
    });
    expect(nodes.some((n) => n.path === '$.a.label')).toBe(true);
    expect(nodes.some((n) => n.path === '$.b.label')).toBe(true);
  });

  it('caps traversal depth via maxDepth in createMpJsonTreeModel', () => {
    const nested = { l1: { l2: { l3: { value: 42 } } } };
    const model = createMpJsonTreeModel({
      data: nested,
      maxDepth: 2,
    });
    model.expandAll();
    const truncated = model.getSnapshot().visibleNodes.find((n) => n.path === '$.l1.l2.l3');
    expect(truncated).toMatchObject({
      kind: 'truncated',
      summary: '[MaxDepth]',
      expandable: false,
    });

    expect(model.setMaxDepth(Number.NaN)).toBe(true);
    expect(model.getSnapshot().maxDepth).toBe(6);
    model.expandAll();
    expect(model.getSnapshot().visibleNodes.some((n) => n.path === '$.l1.l2.l3.value')).toBe(true);
  });

  it('memoizes visibleNodes when unchanged and unsubscribes cleanly in createMpJsonTreeModel', () => {
    const data = { k: { v: 1 } };
    const model = createMpJsonTreeModel({ data });
    const first = model.getSnapshot().visibleNodes;
    const second = model.getSnapshot().visibleNodes;
    expect(first).toBe(second);

    const seen: number[] = [];
    const unsub = model.subscribe((snap) => seen.push(snap.expandedPaths.length));
    model.toggle('$.k');
    unsub();
    model.collapseAll();
    expect(seen).toEqual([2]);
  });

  it('transitions idle -> copied -> idle with injectable now() in createMpCopyFeedbackModel', () => {
    let clock = 1000;
    const copies: string[] = [];
    const statuses: string[] = [];
    const model = createMpCopyFeedbackModel({
      value: 'npm i @monok-ui/core',
      timeoutMs: 3000,
      now: () => clock,
      onCopy: (val) => copies.push(val),
      onStatusChange: (status) => statuses.push(status),
    });

    expect(model.getSnapshot()).toEqual({
      value: 'npm i @monok-ui/core',
      status: 'idle',
      copied: false,
      expiresAtMs: null,
      disabled: false,
    });

    expect(model.markCopied()).toBe(true);
    expect(model.getSnapshot()).toMatchObject({
      status: 'copied',
      copied: true,
      expiresAtMs: 4000,
    });

    clock = 3999;
    expect(model.tick()).toBe(false);
    clock = 4000;
    expect(model.tick()).toBe(true);
    expect(model.getSnapshot()).toMatchObject({
      status: 'idle',
      copied: false,
      expiresAtMs: null,
    });
    expect(copies).toEqual(['npm i @monok-ui/core']);
    expect(statuses).toEqual(['copied', 'idle']);
  });

  it('handles markError, auto-reset timeout clamping, and reset in createMpCopyFeedbackModel', () => {
    let clock = 0;
    const model = createMpCopyFeedbackModel({
      value: 'secret',
      timeoutMs: Number.NaN,
      now: () => clock,
    });

    // Invalid timeout falls back to 3000ms
    expect(model.markError()).toBe(true);
    expect(model.getSnapshot().status).toBe('error');
    expect(model.getSnapshot().expiresAtMs).toBe(3000);

    clock = 2999;
    expect(model.tick()).toBe(false);
    clock = 3000;
    expect(model.tick()).toBe(true);
    expect(model.getSnapshot().status).toBe('idle');

    // Clamp overly large timeouts to 30_000ms
    expect(model.setTimeoutMs(999_999)).toBe(true);
    model.markCopied();
    expect(model.getSnapshot().expiresAtMs).toBe(33_000);
    expect(model.reset()).toBe(true);
    expect(model.reset()).toBe(false);
  });

  it('guards disabled state and cancels active status on setDisabled(true) in createMpCopyFeedbackModel', () => {
    const onStatusChange = vi.fn();
    const model = createMpCopyFeedbackModel({
      value: 'token',
      now: () => 500,
      onStatusChange,
    });

    model.markCopied();
    expect(model.setDisabled(true)).toBe(true);
    expect(model.getSnapshot()).toMatchObject({
      status: 'idle',
      copied: false,
      expiresAtMs: null,
      disabled: true,
    });
    expect(model.markCopied()).toBe(false);
    expect(model.markError()).toBe(false);
    expect(onStatusChange).toHaveBeenLastCalledWith('idle');

    model.setValue('next-token');
    expect(model.getSnapshot().value).toBe('next-token');
  });

  it('notifies and unsubscribes cleanly in createMpCopyFeedbackModel', () => {
    const seen: string[] = [];
    const model = createMpCopyFeedbackModel({ value: 'abc', now: () => 0 });
    const unsub = model.subscribe((snap) => seen.push(snap.status));
    model.markCopied();
    unsub();
    model.reset();
    expect(seen).toEqual(['copied']);
  });

  it('tracks step, percent, item states, and completion in createMpStepsProgressModel', () => {
    const steps: number[] = [];
    let completions = 0;
    const model = createMpStepsProgressModel({
      count: 4,
      onStepChange: (step) => steps.push(step),
      onComplete: () => {
        completions += 1;
      },
    });

    expect(model.getSnapshot()).toEqual({
      count: 4,
      step: 0,
      maxReached: 0,
      percent: 0,
      hasPrevStep: false,
      hasNextStep: true,
      isCompleted: false,
      linear: false,
      states: ['current', 'upcoming', 'upcoming', 'upcoming'],
    });

    expect(model.prev()).toBe(false);
    expect(model.next()).toBe(true);
    expect(model.getSnapshot()).toMatchObject({
      step: 1,
      percent: 33,
      states: ['done', 'current', 'upcoming', 'upcoming'],
    });

    expect(model.goTo(3)).toBe(true);
    expect(model.getSnapshot().percent).toBe(100);
    expect(model.next()).toBe(true);
    expect(model.getSnapshot().isCompleted).toBe(true);
    expect(model.getSnapshot().states).toEqual(['done', 'done', 'done', 'done']);
    expect(model.next()).toBe(false);
    expect(completions).toBe(1);

    expect(model.prev()).toBe(true);
    expect(model.getSnapshot().isCompleted).toBe(false);
    expect(model.getSnapshot().step).toBe(2);
    expect(steps).toEqual([1, 3, 2]);
  });

  it('enforces linear progression guard in createMpStepsProgressModel', () => {
    const model = createMpStepsProgressModel({ count: 4, linear: true });

    expect(model.goTo(2)).toBe(false);
    expect(model.getSnapshot().step).toBe(0);
    expect(model.goTo(1)).toBe(true);
    expect(model.goTo(3)).toBe(false);
    expect(model.goTo(2)).toBe(true);
    expect(model.goTo(0)).toBe(true);
    expect(model.goTo(3)).toBe(true);
    expect(model.getSnapshot().step).toBe(3);

    expect(model.setLinear(false)).toBe(true);
    expect(model.reset()).toBe(true);
    expect(model.goTo(3)).toBe(true);
  });

  it('clamps invalid counts, non-finite targets, and supports complete() in createMpStepsProgressModel', () => {
    const onComplete = vi.fn();
    const model = createMpStepsProgressModel({
      count: 0,
      defaultStep: 5,
      onComplete,
    });

    expect(model.getSnapshot().count).toBe(1);
    expect(model.getSnapshot().step).toBe(0);
    expect(model.getSnapshot().percent).toBe(0);

    expect(model.setCount(3)).toBe(true);
    expect(model.goTo(Number.NaN)).toBe(false);
    expect(model.complete()).toBe(true);
    expect(model.complete()).toBe(false);
    expect(model.getSnapshot()).toMatchObject({
      step: 2,
      percent: 100,
      isCompleted: true,
    });
    expect(onComplete).toHaveBeenCalledTimes(1);

    expect(model.setCount(2)).toBe(true);
    expect(model.getSnapshot().step).toBe(1);
    expect(model.getSnapshot().maxReached).toBe(1);
  });

  it('notifies and unsubscribes cleanly in createMpStepsProgressModel', () => {
    const seen: number[] = [];
    const model = createMpStepsProgressModel({ count: 3 });
    const unsub = model.subscribe((snap) => seen.push(snap.step));
    model.next();
    unsub();
    model.next();
    expect(seen).toEqual([1]);
  });

  it('resolves active section sorted by top and handles empty/non-finite inputs in computeMpScrollSpyActive', () => {
    expect(computeMpScrollSpyActive({ sections: [], scrollTop: 0 })).toBeNull();
    expect(
      computeMpScrollSpyActive({
        sections: [{ id: 'bad', top: Number.NaN }],
        scrollTop: 100,
      })
    ).toBeNull();

    const sections = [
      { id: 'api', top: 900 },
      { id: 'intro', top: 0 },
      { id: 'tokens', top: 400 },
    ];
    expect(computeMpScrollSpyActive({ sections, scrollTop: -50, offsetPx: 80 })).toBe('intro');
    expect(computeMpScrollSpyActive({ sections, scrollTop: 319, offsetPx: 80 })).toBe('intro');
    expect(computeMpScrollSpyActive({ sections, scrollTop: 320, offsetPx: 80 })).toBe('tokens');
    expect(computeMpScrollSpyActive({ sections, scrollTop: 950, offsetPx: 80 })).toBe('api');
  });

  it('activates trailing short section via bottom-snap in computeMpScrollSpyActive', () => {
    const sections = [
      { id: 'overview', top: 0 },
      { id: 'body', top: 300 },
      { id: 'footer', top: 970 },
    ];
    expect(
      computeMpScrollSpyActive({
        sections,
        scrollTop: 380,
        offsetPx: 40,
        viewportHeight: 600,
        scrollHeight: 1000,
      })
    ).toBe('body');
    expect(
      computeMpScrollSpyActive({
        sections,
        scrollTop: 400,
        offsetPx: 40,
        viewportHeight: 600,
        scrollHeight: 1000,
      })
    ).toBe('footer');
  });

  it('tracks activeId changes, viewport updates, and reset in createMpScrollSpyModel', () => {
    const seen: Array<string | null> = [];
    const model = createMpScrollSpyModel({
      sections: [
        { id: 'a', top: 0 },
        { id: 'b', top: 300 },
        { id: 'c', top: 800 },
      ],
      offsetPx: 50,
      onActiveChange: (id) => seen.push(id),
    });

    expect(model.getSnapshot().activeId).toBe('a');
    expect(model.setScrollTop(Number.NaN)).toBe(false);
    expect(model.setScrollTop(260)).toBe(true);
    expect(model.getSnapshot().activeId).toBe('b');

    expect(model.setViewport(500, 760)).toBe(true);
    expect(model.getSnapshot().activeId).toBe('c');

    expect(model.setOffsetPx(100)).toBe(true);
    expect(model.setSections([{ id: 'only', top: 0 }])).toBe(true);
    expect(model.getSnapshot().activeId).toBe('only');

    expect(model.reset()).toBe(true);
    expect(model.getSnapshot().scrollTop).toBe(0);
    expect(seen).toEqual(['b', 'c', 'only']);
  });

  it('notifies and unsubscribes cleanly in createMpScrollSpyModel', () => {
    const seen: Array<string | null> = [];
    const model = createMpScrollSpyModel({
      sections: [
        { id: 's1', top: 0 },
        { id: 's2', top: 200 },
      ],
    });
    const unsub = model.subscribe((snap) => seen.push(snap.activeId));
    model.setScrollTop(200);
    unsub();
    model.setScrollTop(0);
    expect(seen).toEqual(['s2']);
  });

  it('clamps selectedCount finitely and auto-closes at 0 in createMpActionBarModel', () => {
    const model = createMpActionBarModel({ selectedCount: -3 });
    expect(model.getSnapshot()).toEqual({
      selectedCount: 0,
      isOpen: false,
      busyActionId: null,
      isBusy: false,
      disabled: false,
    });

    expect(model.setSelectedCount(Number.NaN)).toBe(false);
    expect(model.setSelectedCount(3.9)).toBe(true);
    expect(model.getSnapshot()).toMatchObject({ selectedCount: 3, isOpen: true });

    expect(model.setSelectedCount(0)).toBe(true);
    expect(model.getSnapshot().isOpen).toBe(false);
  });

  it('enforces busy-action lock during startAction/finishAction in createMpActionBarModel', () => {
    const onAction = vi.fn();
    const onClear = vi.fn();
    const model = createMpActionBarModel({ selectedCount: 4, onAction, onClear });

    expect(model.finishAction()).toBe(false);
    expect(model.startAction('   ')).toBe(false);
    expect(model.startAction('archive')).toBe(true);
    expect(model.getSnapshot()).toMatchObject({ busyActionId: 'archive', isBusy: true });

    // Busy lock blocks concurrent actions and clear
    expect(model.startAction('delete')).toBe(false);
    expect(model.triggerAction('export')).toBe(false);
    expect(model.clear()).toBe(false);
    expect(onAction).toHaveBeenCalledTimes(1);
    expect(onClear).not.toHaveBeenCalled();

    expect(model.finishAction()).toBe(true);
    expect(model.getSnapshot().isBusy).toBe(false);
    expect(model.triggerAction('export')).toBe(true);
    expect(onAction).toHaveBeenLastCalledWith('export');
    expect(model.clear()).toBe(true);
    expect(onClear).toHaveBeenCalledWith(4);
    expect(model.getSnapshot().isOpen).toBe(false);
  });

  it('clears busy state on setDisabled(true) and blocks mutations in createMpActionBarModel', () => {
    const onAction = vi.fn();
    const model = createMpActionBarModel({ selectedCount: 2, onAction });

    model.startAction('move');
    expect(model.setDisabled(true)).toBe(true);
    expect(model.getSnapshot()).toMatchObject({
      busyActionId: null,
      isBusy: false,
      disabled: true,
    });
    expect(model.startAction('delete')).toBe(false);
    expect(model.triggerAction('delete')).toBe(false);
    expect(model.clear()).toBe(false);
    expect(onAction).toHaveBeenCalledTimes(1);

    expect(model.reset()).toBe(true);
    expect(model.reset()).toBe(false);
  });

  it('notifies and unsubscribes cleanly in createMpActionBarModel', () => {
    const seen: number[] = [];
    const model = createMpActionBarModel({ selectedCount: 1 });
    const unsub = model.subscribe((snap) => seen.push(snap.selectedCount));
    model.setSelectedCount(5);
    unsub();
    model.clear();
    expect(seen).toEqual([5]);
  });

  it('applies asymmetric hysteresis and clamps exitPx <= enterPx in resolveMpStickyElevation', () => {
    expect(
      resolveMpStickyElevation({ scrollTop: 15, currentElevated: false, enterPx: 16, exitPx: 8 })
    ).toBe(false);
    expect(
      resolveMpStickyElevation({ scrollTop: 16, currentElevated: false, enterPx: 16, exitPx: 8 })
    ).toBe(true);
    // Deadband holds elevated state
    expect(
      resolveMpStickyElevation({ scrollTop: 12, currentElevated: true, enterPx: 16, exitPx: 8 })
    ).toBe(true);
    expect(
      resolveMpStickyElevation({ scrollTop: 9, currentElevated: true, enterPx: 16, exitPx: 8 })
    ).toBe(true);
    expect(
      resolveMpStickyElevation({ scrollTop: 8, currentElevated: true, enterPx: 16, exitPx: 8 })
    ).toBe(false);
    // exitPx > enterPx clamps to enterPx
    expect(
      resolveMpStickyElevation({ scrollTop: 9, currentElevated: true, enterPx: 10, exitPx: 40 })
    ).toBe(false);
    expect(
      resolveMpStickyElevation({ scrollTop: -10, currentElevated: true, enterPx: 16, exitPx: 8 })
    ).toBe(false);
  });

  it('tracks elevated changes, threshold updates, and reset in createMpStickyHeaderModel', () => {
    const changes: boolean[] = [];
    const model = createMpStickyHeaderModel({
      enterPx: 24,
      exitPx: 10,
      onElevatedChange: (val) => changes.push(val),
    });

    expect(model.getSnapshot()).toEqual({
      scrollTop: 0,
      elevated: false,
      enterPx: 24,
      exitPx: 10,
    });
    expect(model.setScrollTop(Number.NaN)).toBe(false);
    expect(model.setScrollTop(24)).toBe(true);
    expect(model.getSnapshot().elevated).toBe(true);
    // Hysteresis holds at 14
    expect(model.setScrollTop(14)).toBe(true);
    expect(model.getSnapshot().elevated).toBe(true);
    // Raising exit threshold past current scrollTop drops elevation
    expect(model.setThresholds(20, 15)).toBe(true);
    expect(model.getSnapshot().elevated).toBe(false);
    expect(model.setThresholds(Number.NaN, 5)).toBe(false);

    model.setScrollTop(40);
    expect(model.reset()).toBe(true);
    expect(model.getSnapshot().scrollTop).toBe(0);
    expect(model.getSnapshot().elevated).toBe(false);
    expect(changes).toEqual([true, false, true, false]);
  });

  it('supports default thresholds and initial elevated scrollTop in createMpStickyHeaderModel', () => {
    const model = createMpStickyHeaderModel({ defaultScrollTop: 30 });
    expect(model.getSnapshot()).toEqual({
      scrollTop: 30,
      elevated: true,
      enterPx: 16,
      exitPx: 8,
    });
    expect(model.setScrollTop(10)).toBe(true);
    expect(model.getSnapshot().elevated).toBe(true);
    expect(model.setScrollTop(8)).toBe(true);
    expect(model.getSnapshot().elevated).toBe(false);
  });

  it('notifies and unsubscribes cleanly in createMpStickyHeaderModel', () => {
    const seen: boolean[] = [];
    const model = createMpStickyHeaderModel({ enterPx: 10, exitPx: 4 });
    const unsub = model.subscribe((snap) => seen.push(snap.elevated));
    model.setScrollTop(12);
    unsub();
    model.setScrollTop(0);
    expect(seen).toEqual([true]);
  });

  it('toggles single items, skips disabled items, and memoizes selectedIds in createMpBatchSelectModel', () => {
    const model = createMpBatchSelectModel({
      items: [
        { id: 'a' },
        { id: 'b', disabled: true },
        { id: 'c' },
        { id: 'd' },
      ],
    });

    const initialRef = model.getSnapshot().selectedIds;
    expect(initialRef).toEqual([]);
    expect(model.toggle('b')).toBe(false);
    // Unchanged selection keeps identical memoized array reference
    expect(model.getSnapshot().selectedIds).toBe(initialRef);

    expect(model.toggle('a')).toBe(true);
    const refAfterA = model.getSnapshot().selectedIds;
    expect(refAfterA).toEqual(['a']);
    expect(refAfterA).not.toBe(initialRef);
    expect(model.getSnapshot()).toMatchObject({
      selectedCount: 1,
      selectableCount: 3,
      allSelected: false,
      indeterminate: true,
    });
    // Reading snapshot twice returns the exact same memoized array reference
    expect(model.getSnapshot().selectedIds).toBe(refAfterA);

    expect(model.toggle('a')).toBe(true);
    expect(model.getSnapshot().selectedIds).toEqual([]);
  });

  it('supports Shift-range selection skipping disabled items in createMpBatchSelectModel', () => {
    const model = createMpBatchSelectModel({
      items: [
        { id: '1' },
        { id: '2', disabled: true },
        { id: '3' },
        { id: '4' },
        { id: '5' },
      ],
    });

    model.toggle('1');
    expect(model.toggle('4', true)).toBe(true);
    expect(model.getSnapshot().selectedIds).toEqual(['1', '3', '4']);
    expect(model.getSnapshot().anchorId).toBe('4');

    // Backward range from anchor '4' to '1' keeps selection idempotent
    expect(model.selectRange('5', '3')).toBe(true);
    expect(model.getSnapshot().selectedIds).toEqual(['1', '3', '4', '5']);
    expect(model.selectRange('missing', '1')).toBe(false);
  });

  it('handles selectAll, clear, setItems pruning, and reset in createMpBatchSelectModel', () => {
    const changes: string[][] = [];
    const model = createMpBatchSelectModel({
      items: [
        { id: 'x' },
        { id: 'y', disabled: true },
        { id: 'z' },
      ],
      defaultSelectedIds: ['x', 'y'],
      onSelectionChange: (ids) => changes.push([...ids]),
    });

    // Disabled default ID 'y' ignored
    expect(model.getSnapshot().selectedIds).toEqual(['x']);
    expect(model.selectAll()).toBe(true);
    expect(model.selectAll()).toBe(false);
    expect(model.getSnapshot()).toMatchObject({
      selectedIds: ['x', 'z'],
      allSelected: true,
      indeterminate: false,
    });

    // setItems prunes disabled/removed IDs
    model.setItems([{ id: 'x', disabled: true }, { id: 'z' }]);
    expect(model.getSnapshot().selectedIds).toEqual(['z']);

    expect(model.clear()).toBe(true);
    expect(model.clear()).toBe(false);
    expect(model.getSnapshot().selectedIds).toEqual([]);

    // Restore original items and reset
    model.setItems([{ id: 'x' }, { id: 'y', disabled: true }, { id: 'z' }]);
    expect(model.reset()).toBe(true);
    expect(model.getSnapshot().selectedIds).toEqual(['x']);
    expect(changes).toEqual([['x', 'z'], ['z'], [], ['x']]);
  });

  it('notifies and unsubscribes cleanly in createMpBatchSelectModel', () => {
    const seen: number[] = [];
    const model = createMpBatchSelectModel({
      items: [{ id: 'p' }, { id: 'q' }],
    });
    const unsub = model.subscribe((snap) => seen.push(snap.selectedCount));
    model.toggle('p');
    unsub();
    model.toggle('q');
    expect(seen).toEqual([1]);
  });

  it('formats IEC and SI byte sizes with boundary rounding in formatMpBytes', () => {
    expect(formatMpBytes(0)).toBe('0 B');
    expect(formatMpBytes(512)).toBe('512 B');
    expect(formatMpBytes(1536)).toBe('1.5 KiB');
    expect(formatMpBytes(1500, { standard: 'si' })).toBe('1.5 KB');
    expect(formatMpBytes(1024 * 1024 * 2.345, { standard: 'iec', decimals: 2 })).toBe('2.35 MiB');
    expect(formatMpBytes(1024 * 1024 - 1, { standard: 'iec', decimals: 1 })).toBe('1.0 MiB');
    expect(formatMpBytes(1000 * 1000 - 1, { standard: 'si', decimals: 1 })).toBe('1.0 MB');
  });

  it('guards non-finite, negative, and extreme decimals in formatMpBytes', () => {
    expect(formatMpBytes(-1)).toBe('—');
    expect(formatMpBytes(Number.NaN)).toBe('—');
    expect(formatMpBytes(Number.POSITIVE_INFINITY, { fallback: 'N/A' })).toBe('N/A');
    expect(formatMpBytes(1024, { decimals: -5 })).toBe('1.0 KiB');
    expect(formatMpBytes(2048, { decimals: 10 })).toBe('2.000000 KiB');
  });

  it('computes clamped storage quota percentages in computeMpQuotaPercent', () => {
    expect(computeMpQuotaPercent(50, 200)).toBe(25);
    expect(computeMpQuotaPercent(1, 3, 2)).toBe(33.33);
    expect(computeMpQuotaPercent(250, 200)).toBe(100);
    expect(computeMpQuotaPercent(-10, 100)).toBe(0);
    expect(computeMpQuotaPercent(10, 0)).toBe(0);
    expect(computeMpQuotaPercent(Number.NaN, 100)).toBe(0);
    expect(computeMpQuotaPercent(10, Number.POSITIVE_INFINITY)).toBe(0);
  });

  it('handles zero-decimal rounding edge cases in computeMpQuotaPercent', () => {
    expect(computeMpQuotaPercent(0, 1024)).toBe(0);
    expect(computeMpQuotaPercent(75, 100, -1)).toBe(75);
    expect(computeMpQuotaPercent(1, 3, 8)).toBe(33.3333);
  });

  it('truncates end strings safely without splitting Unicode surrogate pairs in truncateMpEnd', () => {
    expect(truncateMpEnd('hello', 10)).toBe('hello');
    expect(truncateMpEnd('hello world', 6)).toBe('hello…');
    expect(truncateMpEnd('😀😁😂😃😄', 4)).toBe('😀😁😂…');
    expect(truncateMpEnd('abcdef', 5, { ellipsis: '...' })).toBe('ab...');
  });

  it('handles empty and tiny limits cleanly in truncateMpEnd', () => {
    expect(truncateMpEnd('', 5)).toBe('');
    expect(truncateMpEnd('abc', 0)).toBe('');
    expect(truncateMpEnd('abc', Number.NaN)).toBe('');
    expect(truncateMpEnd('abcdef', 2, { ellipsis: '...' })).toBe('..');
    expect(truncateMpEnd('abcdef', 1)).toBe('…');
  });

  it('truncates middle strings preserving extension and Unicode code points in truncateMpMiddle', () => {
    expect(truncateMpMiddle('short.txt', 20)).toBe('short.txt');
    expect(truncateMpMiddle('report-2026-final.tar.gz', 14, { keepEnd: 6 })).toBe('report-…tar.gz');
    expect(truncateMpMiddle('😀😁😂😃😄😅😆', 5, { keepEnd: 2 })).toBe('😀😁…😅😆');
    expect(truncateMpMiddle('abcdefghij', 6)).toBe('abc…ij');
  });

  it('guards empty, non-positive, and oversized keepEnd bounds in truncateMpMiddle', () => {
    expect(truncateMpMiddle('', 10)).toBe('');
    expect(truncateMpMiddle('abcdef', 0)).toBe('');
    expect(truncateMpMiddle('abcdef', -3)).toBe('');
    expect(truncateMpMiddle('abcdef', 4, { keepEnd: 0 })).toBe('abc…');
    expect(truncateMpMiddle('abcdef', 5, { keepEnd: 99 })).toBe('a…def');
  });

  it('masks last4 values identically to MonokPrivacyMaskService in maskMpLast4', () => {
    expect(maskMpLast4('')).toBe('');
    expect(maskMpLast4('   ')).toBe('');
    expect(maskMpLast4('12')).toBe('••');
    expect(maskMpLast4('1234')).toBe('••••');
    expect(maskMpLast4('4242 1234 5678 9012')).toBe('•••• 9012');
    expect(maskMpLast4('4242123456789012', '*')).toBe('**** 9012');
  });

  it('masks emails and falls back to full secret masking on malformed input in maskMpEmail', () => {
    expect(maskMpEmail('alice@example.com')).toBe('a***@example.com');
    expect(maskMpEmail('a@example.com')).toBe('*@example.com');
    expect(maskMpEmail('  bob@monok.ui  ')).toBe('b***@monok.ui');
    expect(maskMpEmail('missing-at')).toBe('••••');
    expect(maskMpEmail('@example.com')).toBe('••••');
    expect(maskMpEmail('alice@')).toBe('••••');
  });

  it('masks secrets with configurable visiblePrefix/visibleSuffix in maskMpSecret', () => {
    expect(maskMpSecret('')).toBe('');
    expect(maskMpSecret('abc')).toBe('••••');
    expect(maskMpSecret('123456789')).toBe('•••••••••');
    expect(maskMpSecret('sk_live_1234567890')).toBe('sk_••••7890');
    expect(maskMpSecret('tok_abcdef123456', 4, 2)).toBe('tok_••••56');
    expect(maskMpSecret('tok_abcdef123456', 0, 0)).toBe('••••');
    expect(maskMpSecret('tok_abcdef123456', Number.NaN, -3)).toBe('••••');
  });

  it('handles Unicode code points cleanly in privacy-mask helpers', () => {
    expect(maskMpLast4('😀😁😂😃😄😅')).toBe('•••• 😂😃😄😅');
    expect(maskMpEmail('😀name@example.com')).toBe('😀***@example.com');
    expect(maskMpSecret('🔑ab123456789', 1, 3)).toBe('🔑••••789');
  });

  it('advances FIFO steps via completeActive, skipActive, and failActive in createMpStepQueueModel', () => {
    const snapshots: Array<{ activeId: string | null; completed: number; failed: number }> = [];
    const queue = createMpStepQueueModel({
      items: [
        { id: 'build', label: 'Build' },
        { id: 'lint', label: 'Lint' },
        { id: 'test', label: 'Test' },
        { id: 'deploy', label: 'Deploy' },
      ],
      onChange: (snap) =>
        snapshots.push({
          activeId: snap.activeId,
          completed: snap.completedCount,
          failed: snap.failedCount,
        }),
    });

    expect(queue.getSnapshot()).toMatchObject({
      activeId: 'build',
      completedCount: 0,
      failedCount: 0,
      isFinished: false,
    });
    expect(queue.getSnapshot().items.map((i) => i.status)).toEqual([
      'active',
      'pending',
      'pending',
      'pending',
    ]);

    expect(queue.completeActive()).toBe(true);
    expect(queue.skipActive()).toBe(true);
    expect(queue.failActive()).toBe(true);
    expect(queue.completeActive()).toBe(true);
    expect(queue.getSnapshot().items.map((i) => i.status)).toEqual([
      'done',
      'skipped',
      'failed',
      'done',
    ]);
    expect(queue.getSnapshot()).toMatchObject({
      activeId: null,
      completedCount: 3,
      failedCount: 1,
      isFinished: true,
    });

    // Once finished, further transitions return false
    expect(queue.completeActive()).toBe(false);
    expect(queue.skipActive()).toBe(false);
    expect(queue.failActive()).toBe(false);
    expect(snapshots).toHaveLength(4);
  });

  it('returns memoized frozen items arrays across unchanged reads in createMpStepQueueModel', () => {
    const queue = createMpStepQueueModel({
      items: [
        { id: 'a', label: 'A' },
        { id: 'b', label: 'B' },
      ],
    });

    const first = queue.getSnapshot().items;
    const second = queue.getSnapshot().items;
    expect(first).toBe(second);
    expect(Object.isFrozen(first)).toBe(true);
    expect(Object.isFrozen(first[0])).toBe(true);

    queue.completeActive();
    const afterStep = queue.getSnapshot().items;
    expect(afterStep).not.toBe(first);
    expect(afterStep).toBe(queue.getSnapshot().items);
    expect(Object.isFrozen(afterStep)).toBe(true);
    expect(Object.isFrozen(afterStep[0])).toBe(true);
  });

  it('resets workflow steps cleanly and handles empty queues in createMpStepQueueModel', () => {
    const queue = createMpStepQueueModel({
      items: [
        { id: 's1', label: 'Step 1' },
        { id: 's2', label: 'Step 2' },
      ],
    });

    queue.failActive();
    queue.completeActive();
    expect(queue.getSnapshot().isFinished).toBe(true);

    queue.reset();
    expect(queue.getSnapshot()).toMatchObject({
      activeId: 's1',
      completedCount: 0,
      failedCount: 0,
      isFinished: false,
    });
    expect(queue.getSnapshot().items.map((i) => i.status)).toEqual(['active', 'pending']);

    const empty = createMpStepQueueModel({ items: [] });
    expect(empty.getSnapshot()).toEqual({
      items: [],
      activeId: null,
      completedCount: 0,
      failedCount: 0,
      isFinished: true,
    });
    expect(empty.completeActive()).toBe(false);
  });

  it('notifies and unsubscribes cleanly in createMpStepQueueModel', () => {
    const seen: Array<string | null> = [];
    const queue = createMpStepQueueModel({
      items: [
        { id: 'one', label: 'One' },
        { id: 'two', label: 'Two' },
      ],
    });

    const unsub = queue.subscribe((snap) => seen.push(snap.activeId));
    queue.completeActive();
    unsub();
    queue.completeActive();
    expect(seen).toEqual(['two']);
  });

  it('lowercases, collapses separators, and trims hyphens in slugifyMp', () => {
    expect(slugifyMp('  Hello, Monok UI! v2.0  ')).toBe('hello-monok-ui-v2-0');
    expect(slugifyMp('___A & B / C___')).toBe('a-b-c');
    expect(slugifyMp('!!!')).toBe('');
    expect(slugifyMp('')).toBe('');
  });

  it('enforces maxLength and clamps invalid caps in slugifyMp', () => {
    expect(slugifyMp('alpha-beta-gamma', 11)).toBe('alpha-beta');
    expect(slugifyMp('alpha-beta-gamma', 10)).toBe('alpha-beta');
    expect(slugifyMp('abcdef', 0)).toBe('a');
    expect(slugifyMp('abcdef', -5)).toBe('a');
    expect(slugifyMp('hello world', Number.NaN)).toBe('hello-world');
  });

  it('strips illegal/control chars and trailing dots/spaces in sanitizeMpFilename', () => {
    expect(sanitizeMpFilename('  my/file:name*?"<>|.md..  ')).toBe('myfilename.md');
    expect(sanitizeMpFilename('bad\u0000name\u001f\u007f.txt')).toBe('badname.txt');
    expect(sanitizeMpFilename('   ', 'report')).toBe('report');
    expect(sanitizeMpFilename('...   ')).toBe('export');
  });

  it('prefixes Windows reserved names and caps length at 120 chars in sanitizeMpFilename', () => {
    expect(sanitizeMpFilename('CON')).toBe('_CON');
    expect(sanitizeMpFilename('nul.tar.gz')).toBe('_nul.tar.gz');
    expect(sanitizeMpFilename('Com9.log')).toBe('_Com9.log');
    expect(sanitizeMpFilename('lpt1')).toBe('_lpt1');
    expect(sanitizeMpFilename('console.log')).toBe('console.log');
    expect(sanitizeMpFilename('a'.repeat(150)).length).toBe(120);
  });

  it('computes middle page indices and 1-based range bounds in computeMpPageSlice', () => {
    expect(computeMpPageSlice({ total: 42, page: 2, pageSize: 10 })).toEqual({
      page: 2,
      pageSize: 10,
      totalPages: 5,
      startIndex: 10,
      endIndexExclusive: 20,
      rangeStart: 11,
      rangeEnd: 20,
    });
  });

  it('handles partial final pages and clamps out-of-range page numbers in computeMpPageSlice', () => {
    expect(computeMpPageSlice({ total: 42, page: 99, pageSize: 10 })).toEqual({
      page: 5,
      pageSize: 10,
      totalPages: 5,
      startIndex: 40,
      endIndexExclusive: 42,
      rangeStart: 41,
      rangeEnd: 42,
    });
    expect(computeMpPageSlice({ total: 42, page: -3, pageSize: 10 }).page).toBe(1);
    expect(computeMpPageSlice({ total: 42, page: Number.NaN, pageSize: 10 }).page).toBe(1);
  });

  it('returns zeroed range for empty, negative, or non-finite total in computeMpPageSlice', () => {
    const expected = {
      page: 1,
      pageSize: 10,
      totalPages: 1,
      startIndex: 0,
      endIndexExclusive: 0,
      rangeStart: 0,
      rangeEnd: 0,
    };
    expect(computeMpPageSlice({ total: 0, page: 3, pageSize: 10 })).toEqual(expected);
    expect(computeMpPageSlice({ total: -10, page: 1, pageSize: 10 })).toEqual(expected);
    expect(computeMpPageSlice({ total: Number.POSITIVE_INFINITY, page: 2, pageSize: 10 })).toEqual(expected);
  });

  it('falls back to pageSize 10 on invalid pageSize and floors fractional inputs in computeMpPageSlice', () => {
    expect(computeMpPageSlice({ total: 25.9, page: 2.7, pageSize: 0 })).toEqual({
      page: 2,
      pageSize: 10,
      totalPages: 3,
      startIndex: 10,
      endIndexExclusive: 20,
      rangeStart: 11,
      rangeEnd: 20,
    });
    expect(computeMpPageSlice({ total: 25, page: 1, pageSize: Number.NaN }).pageSize).toBe(10);
    expect(computeMpPageSlice({ total: 25, page: 1, pageSize: -4 }).pageSize).toBe(10);
  });

  it('neutralizes OWASP ASCII formula leads with single-quote prefix and RFC 4180 quotes in escapeMpCsvCell', () => {
    expect(escapeMpCsvCell('=SUM(A1:A2)')).toBe('"\'=SUM(A1:A2)"');
    expect(escapeMpCsvCell('+1+1')).toBe('"\'+1+1"');
    expect(escapeMpCsvCell('-cmd')).toBe('"\'-cmd"');
    expect(escapeMpCsvCell('@user')).toBe('"\'@user"');
    expect(escapeMpCsvCell('\tlead')).toBe('"\'\tlead"');
    expect(escapeMpCsvCell('\rlead')).toBe('"\'\rlead"');
    expect(escapeMpCsvCell('\nlead')).toBe('"\'\nlead"');
  });

  it('neutralizes full-width formula leads and escapes RFC 4180 quotes, commas, and newlines in escapeMpCsvCell', () => {
    expect(escapeMpCsvCell('＝1+1')).toBe('"\'＝1+1"');
    expect(escapeMpCsvCell('＋cmd')).toBe('"\'＋cmd"');
    expect(escapeMpCsvCell('－1')).toBe('"\'－1"');
    expect(escapeMpCsvCell('＠foo')).toBe('"\'＠foo"');
    expect(escapeMpCsvCell('hello, "world"\nline2')).toBe('"hello, ""world""\nline2"');
  });

  it('handles nullish/primitive cells and neutralizeFormulas: false in escapeMpCsvCell', () => {
    expect(escapeMpCsvCell(null)).toBe('');
    expect(escapeMpCsvCell(undefined)).toBe('');
    expect(escapeMpCsvCell(42)).toBe('42');
    expect(escapeMpCsvCell(true)).toBe('true');
    expect(escapeMpCsvCell('=1+1', { neutralizeFormulas: false })).toBe('=1+1');
    expect(escapeMpCsvCell('=1,"2"', { neutralizeFormulas: false })).toBe('"=1,""2"""');
  });

  it('serializes mixed CSV rows cleanly in serializeMpCsvRow', () => {
    expect(serializeMpCsvRow(['name', '=HYPERLINK("x")', 'a,b', null, 7])).toBe(
      'name,"\'=HYPERLINK(""x"")","a,b",,7'
    );
    expect(
      serializeMpCsvRow(['=1+1', 'plain'], { neutralizeFormulas: false })
    ).toBe('=1+1,plain');
  });

  it('clamps finite values and calculates ratio and rounded percent in clampMpRatio', () => {
    expect(clampMpRatio({ value: 25, min: 0, max: 50 })).toEqual({
      value: 25,
      ratio: 0.5,
      percent: 50,
    });
    expect(clampMpRatio({ value: -10, min: 0, max: 100 })).toEqual({
      value: 0,
      ratio: 0,
      percent: 0,
    });
    expect(clampMpRatio({ value: 150, min: 0, max: 100 })).toEqual({
      value: 100,
      ratio: 1,
      percent: 100,
    });
    expect(clampMpRatio({ value: 1, min: 0, max: 3 }).percent).toBe(33);
  });

  it('guards NaN, Infinity, and inverted/equal bounds in clampMpRatio', () => {
    expect(clampMpRatio({ value: Number.NaN, min: 10, max: 50 })).toEqual({
      value: 10,
      ratio: 0,
      percent: 0,
    });
    expect(clampMpRatio({ value: Number.POSITIVE_INFINITY, min: 0, max: 10 })).toEqual({
      value: 0,
      ratio: 0,
      percent: 0,
    });
    expect(clampMpRatio({ value: 20, min: 10, max: 10 })).toEqual({
      value: 11,
      ratio: 1,
      percent: 100,
    });
    expect(clampMpRatio({ value: 20, min: 10, max: 2 })).toEqual({
      value: 11,
      ratio: 1,
      percent: 100,
    });
  });

  it('classifies optimum, suboptimum, and even-less-good for center and low optimum in computeMpMeterStatus', () => {
    expect(computeMpMeterStatus({ value: 50, low: 20, high: 80, optimum: 50 })).toBe('optimum');
    expect(computeMpMeterStatus({ value: 10, low: 20, high: 80, optimum: 50 })).toBe('suboptimum');
    expect(computeMpMeterStatus({ value: 90, low: 20, high: 80, optimum: 50 })).toBe('suboptimum');
    expect(computeMpMeterStatus({ value: 10, low: 20, high: 80, optimum: 10 })).toBe('optimum');
    expect(computeMpMeterStatus({ value: 50, low: 20, high: 80, optimum: 10 })).toBe('suboptimum');
    expect(computeMpMeterStatus({ value: 90, low: 20, high: 80, optimum: 10 })).toBe('even-less-good');
  });

  it('classifies high optimum and clamps out-of-range thresholds in computeMpMeterStatus', () => {
    expect(computeMpMeterStatus({ value: 90, low: 20, high: 80, optimum: 95 })).toBe('optimum');
    expect(computeMpMeterStatus({ value: 50, low: 20, high: 80, optimum: 95 })).toBe('suboptimum');
    expect(computeMpMeterStatus({ value: 10, low: 20, high: 80, optimum: 95 })).toBe('even-less-good');
    expect(computeMpMeterStatus({ value: 90, min: 0, max: 100, low: 60, high: 40, optimum: 200 })).toBe('optimum');
    expect(computeMpMeterStatus({ value: 10, min: 0, max: 100, low: 60, high: 40, optimum: 200 })).toBe('even-less-good');
  });

  it('formats compact millisecond durations with default maxUnits=2 in formatMpDurationMs', () => {
    expect(formatMpDurationMs(0)).toBe('0ms');
    expect(formatMpDurationMs(45)).toBe('45ms');
    expect(formatMpDurationMs(1_500)).toBe('1s 500ms');
    expect(formatMpDurationMs(90_500)).toBe('1m 30s');
    expect(formatMpDurationMs(3_661_000)).toBe('1h 1m');
    expect(formatMpDurationMs(90_061_000)).toBe('1d 1h');
  });

  it('supports verbose mode and custom maxUnits in formatMpDurationMs', () => {
    expect(formatMpDurationMs(0, { compact: false })).toBe('0 ms');
    expect(formatMpDurationMs(90_500, { compact: false })).toBe('1 min 30 sec');
    expect(formatMpDurationMs(90_500, { maxUnits: 3 })).toBe('1m 30s 500ms');
    expect(formatMpDurationMs(90_500, { compact: false, maxUnits: 3 })).toBe('1 min 30 sec 500 ms');
    expect(formatMpDurationMs(90_061_000, { compact: false, maxUnits: 4 })).toBe('1 day 1 hr 1 min 1 sec');
  });

  it('guards non-finite and invalid maxUnits values in formatMpDurationMs', () => {
    expect(formatMpDurationMs(Number.NaN)).toBe('0ms');
    expect(formatMpDurationMs(Number.POSITIVE_INFINITY)).toBe('0ms');
    expect(formatMpDurationMs(Number.NEGATIVE_INFINITY)).toBe('0ms');
    expect(formatMpDurationMs(90_500, { maxUnits: 0 })).toBe('1m 30s');
    expect(formatMpDurationMs(90_500, { maxUnits: -2 })).toBe('1m 30s');
    expect(formatMpDurationMs(90_500, { maxUnits: Number.NaN })).toBe('1m 30s');
  });

  it('uses absolute floored magnitude for negative and fractional values in formatMpDurationMs', () => {
    expect(formatMpDurationMs(-90_500.9)).toBe('1m 30s');
    expect(formatMpDurationMs(-0.4)).toBe('0ms');
    expect(formatMpDurationMs(1_999.9)).toBe('1s 999ms');
  });

  it('parses valid SemVer 2.0.0 strings with optional v-prefix, prerelease, and build in parseMpSemver2', () => {
    expect(parseMpSemver2('1.2.3')).toEqual({
      major: 1,
      minor: 2,
      patch: 3,
      core: '1.2.3',
      prerelease: [],
      build: null,
      isPrerelease: false,
    });
    expect(parseMpSemver2('  v2.0.1-alpha.1+build.42  ')).toEqual({
      major: 2,
      minor: 0,
      patch: 1,
      core: '2.0.1',
      prerelease: ['alpha', '1'],
      build: 'build.42',
      isPrerelease: true,
    });
  });

  it('rejects malformed SemVer 2.0.0 strings including trailing -/+ and empty identifiers (MUI-P-343)', () => {
    expect(parseMpSemver2('')).toBeNull();
    expect(parseMpSemver2('1.2')).toBeNull();
    expect(parseMpSemver2('1.2.3.4')).toBeNull();
    expect(parseMpSemver2('1.a.3')).toBeNull();
    expect(parseMpSemver2('1.2.3-')).toBeNull();
    expect(parseMpSemver2('1.2.3+')).toBeNull();
    expect(parseMpSemver2('1.2.3-+build')).toBeNull();
    expect(parseMpSemver2('V0.0.0-rc.1+')).toBeNull();
    expect(parseMpSemver2('1.2.3-alpha..1')).toBeNull();
    expect(parseMpSemver2('1.2.3-alpha.')).toBeNull();
    expect(parseMpSemver2('1.2.3+build..1')).toBeNull();
    expect(parseMpSemver2('1.2.3+build.')).toBeNull();
    expect(parseMpSemver2('1.2.3+.build')).toBeNull();
    expect(compareMpSemver2('1.2.3-', '1.2.3')).toBeNull();
    expect(compareMpSemver2('1.2.3+', '1.2.3')).toBeNull();
  });

  it('compares SemVer 2.0.0 precedence per spec in compareMpSemver2', () => {
    expect(compareMpSemver2('1.0.0', '2.0.0')).toBe(-1);
    expect(compareMpSemver2('2.1.0', '2.0.9')).toBe(1);
    expect(compareMpSemver2('1.0.0-alpha', '1.0.0')).toBe(-1);
    expect(compareMpSemver2('1.0.0-alpha', '1.0.0-alpha.1')).toBe(-1);
    expect(compareMpSemver2('1.0.0-alpha.1', '1.0.0-alpha.beta')).toBe(-1);
    expect(compareMpSemver2('1.0.0-beta', '1.0.0-beta.2')).toBe(-1);
    expect(compareMpSemver2('1.0.0-beta.2', '1.0.0-beta.11')).toBe(-1);
    expect(compareMpSemver2('1.0.0-beta.11', '1.0.0-rc.1')).toBe(-1);
    expect(compareMpSemver2('1.0.0-rc.1', '1.0.0')).toBe(-1);
  });

  it('ignores build metadata and returns null for invalid operands in compareMpSemver2', () => {
    expect(compareMpSemver2('1.0.0+20130313', '1.0.0+exp.sha.5114f85')).toBe(0);
    expect(compareMpSemver2('v1.0.0-alpha.1+a', '1.0.0-alpha.1+b')).toBe(0);
    expect(compareMpSemver2('bad', '1.0.0')).toBeNull();
    expect(compareMpSemver2('1.0.0', 'bad')).toBeNull();
  });

  it('round-trips ASCII, CJK, and emoji UTF-8 strings using RFC 4648 URL-safe alphabet in base64-url', () => {
    expect(encodeMpBase64UrlUtf8('')).toBe('');
    expect(decodeMpBase64UrlUtf8('')).toBe('');
    expect(encodeMpBase64UrlUtf8('f')).toBe('Zg');
    expect(encodeMpBase64UrlUtf8('fo')).toBe('Zm8');
    expect(encodeMpBase64UrlUtf8('foo')).toBe('Zm9v');
    expect(encodeMpBase64UrlUtf8('subjects?_d=1')).toBe('c3ViamVjdHM_X2Q9MQ');
    expect(encodeMpBase64UrlUtf8('subjects?_d=1')).not.toMatch(/[+/=]/);

    const samples = ['hello world', '中文测试', 'Monok 🚀✨', 'a+b/c=d?e&f', 'café'];
    for (const s of samples) {
      const enc = encodeMpBase64UrlUtf8(s);
      expect(enc).not.toMatch(/[+/=]/);
      expect(decodeMpBase64UrlUtf8(enc)).toBe(s);
    }
    expect(decodeMpBase64UrlUtf8('Zm9v==')).toBe('foo');
  });

  it('rejects malformed or non-URL-safe Base64URL inputs in decodeMpBase64UrlUtf8', () => {
    expect(decodeMpBase64UrlUtf8('a')).toBeNull();
    expect(decodeMpBase64UrlUtf8('ab+c')).toBeNull();
    expect(decodeMpBase64UrlUtf8('ab/c')).toBeNull();
    expect(decodeMpBase64UrlUtf8('ab!c')).toBeNull();
    expect(decodeMpBase64UrlUtf8('中文')).toBeNull();
    expect(decodeMpBase64UrlUtf8('__8')).toBeNull();
  });

  it('validates 128-bit minimum entropy and Base64/Base64URL nonces in validateMpCspNonce', () => {
    // 22 unpadded chars -> floor(22 * 3 / 4) = 16 bytes (128 bits)
    expect(validateMpCspNonce('AAAAAAAAAAAAAAAAAAAAAA')).toEqual({
      isValid: true,
      rawByteLength: 16,
      reason: null,
    });
    expect(validateMpCspNonce('  AbCdEfGhIjKlMnOpQrStUv==  ')).toEqual({
      isValid: true,
      rawByteLength: 16,
      reason: null,
    });
    expect(validateMpCspNonce('AbCdEfGh-_+/0123456789AB')).toEqual({
      isValid: true,
      rawByteLength: 18,
      reason: null,
    });
    expect(validateMpCspNonce('shortnonce==')).toEqual({
      isValid: false,
      rawByteLength: 7,
      reason: 'insufficient_entropy',
    });
    expect(validateMpCspNonce('AAAAAAAAAAAAAAAAAAAAAA', 24)).toEqual({
      isValid: false,
      rawByteLength: 16,
      reason: 'insufficient_entropy',
    });
  });

  it('rejects empty, invalid-charset, and bad-length nonces and guards minRawBytes in validateMpCspNonce', () => {
    expect(validateMpCspNonce('')).toEqual({
      isValid: false,
      rawByteLength: 0,
      reason: 'empty',
    });
    expect(validateMpCspNonce('   ')).toEqual({
      isValid: false,
      rawByteLength: 0,
      reason: 'empty',
    });
    expect(validateMpCspNonce(null)).toEqual({
      isValid: false,
      rawByteLength: 0,
      reason: 'empty',
    });
    expect(validateMpCspNonce('not valid with spaces!')).toEqual({
      isValid: false,
      rawByteLength: 0,
      reason: 'invalid_charset',
    });
    // length % 4 === 1 is impossible in Base64
    expect(validateMpCspNonce('AAAAAAAAAAAAAAAAAAAAA')).toEqual({
      isValid: false,
      rawByteLength: 0,
      reason: 'invalid_charset',
    });
    // Invalid minRawBytes falls back to 16
    expect(validateMpCspNonce('AAAAAAAAAAAAAAAAAAAA', Number.NaN)).toEqual({
      isValid: false,
      rawByteLength: 15,
      reason: 'insufficient_entropy',
    });
  });

  it('tracks focus, controlled/uncontrolled value, flags, and clear eligibility in createMpInputGroupModel', () => {
    const changes: string[] = [];
    const clears: number[] = [];
    const model = createMpInputGroupModel({
      defaultValue: 'hello',
      clearable: true,
      hasPrefix: true,
      hasSuffix: false,
      onValueChange: (val) => changes.push(val),
      onClear: () => clears.push(clears.length + 1),
    });

    expect(model.getSnapshot()).toEqual({
      value: 'hello',
      focused: false,
      disabled: false,
      readOnly: false,
      invalid: false,
      filled: true,
      showClear: true,
      hasPrefix: true,
      hasSuffix: false,
    });

    expect(model.focus()).toBe(true);
    expect(model.getSnapshot().focused).toBe(true);
    expect(model.setValue('world')).toBe(true);
    expect(model.getSnapshot().value).toBe('world');
    expect(changes).toEqual(['world']);

    // ReadOnly hides clear and blocks mutations
    expect(model.setFlags({ readOnly: true, invalid: true })).toBe(true);
    expect(model.getSnapshot().showClear).toBe(false);
    expect(model.getSnapshot().invalid).toBe(true);
    expect(model.setValue('nope')).toBe(false);
    expect(model.clear()).toBe(false);

    // Disabled clears focus and blocks focus/mutations
    expect(model.setFlags({ readOnly: false, disabled: true })).toBe(true);
    expect(model.getSnapshot().focused).toBe(false);
    expect(model.focus()).toBe(false);

    expect(model.setFlags({ disabled: false })).toBe(true);
    expect(model.clear()).toBe(true);
    expect(model.getSnapshot().value).toBe('');
    expect(model.getSnapshot().filled).toBe(false);
    expect(model.getSnapshot().showClear).toBe(false);
    expect(clears).toEqual([1]);
    expect(changes).toEqual(['world', '']);

    // Controlled value delegates updates without mutating internal snapshot
    const ctrlChanges: string[] = [];
    const ctrl = createMpInputGroupModel({
      value: 'locked',
      clearable: true,
      onValueChange: (val) => ctrlChanges.push(val),
    });
    expect(ctrl.setValue('next')).toBe(true);
    expect(ctrl.getSnapshot().value).toBe('locked');
    expect(ctrl.clear()).toBe(true);
    expect(ctrl.getSnapshot().value).toBe('locked');
    expect(ctrlChanges).toEqual(['next', '']);
  });

  it('guards delayed phase transitions with monotonic opSeq and deterministic advance in createMpSpinnerModel', () => {
    const spinner = createMpSpinnerModel({ loading: false, delayMs: 250, label: '  Saving  ' });
    expect(spinner.getSnapshot()).toEqual({
      loading: false,
      phase: 'idle',
      visible: false,
      label: 'Saving',
      reducedMotion: false,
      role: undefined,
      ariaLive: undefined,
      opSeq: 0,
      remainingDelayMs: 0,
    });

    const seq1 = spinner.setLoading(true);
    expect(spinner.getSnapshot().phase).toBe('waiting');
    expect(spinner.getSnapshot().visible).toBe(false);
    expect(spinner.getSnapshot().role).toBeUndefined();
    expect(spinner.getSnapshot().remainingDelayMs).toBe(250);

    // Cancel before delay finishes -> stale timer opSeq must be ignored
    const cancelSeq = spinner.setLoading(false);
    expect(cancelSeq).toBeGreaterThan(seq1);
    expect(spinner.fireDelayTimer(seq1)).toBe(false);
    expect(spinner.getSnapshot().phase).toBe('idle');

    // Start new delayed load and advance deterministically
    const seq2 = spinner.setLoading(true);
    expect(spinner.advance(Number.NaN)).toBe(false);
    expect(spinner.advance(-50)).toBe(false);
    expect(spinner.advance(100)).toBe(false);
    expect(spinner.getSnapshot().remainingDelayMs).toBe(150);
    expect(spinner.fireDelayTimer(seq1)).toBe(false);
    expect(spinner.advance(150)).toBe(true);
    expect(spinner.getSnapshot()).toMatchObject({
      loading: true,
      phase: 'visible',
      visible: true,
      role: 'status',
      ariaLive: 'polite',
      opSeq: seq2,
      remainingDelayMs: 0,
    });

    // Zero delay shows immediately; non-finite delay falls back to 0
    spinner.reset();
    spinner.setLoading(true, Number.NaN);
    expect(spinner.getSnapshot().phase).toBe('visible');
    expect(spinner.setLabel('   ')).toBe(true);
    expect(spinner.getSnapshot().label).toBe('Loading');
    expect(spinner.setReducedMotion(true)).toBe(true);
    expect(spinner.getSnapshot().reducedMotion).toBe(true);
  });

  it('enforces WCAG 2.2 >=24px target floor, roving index math, RTL arrows, and disabled guards in createMpButtonGroupModel', () => {
    const seen: number[] = [];
    const group = createMpButtonGroupModel({
      itemCount: 3,
      minTargetPx: 16,
      onActiveIndexChange: (index) => seen.push(index),
    });

    expect(group.getSnapshot()).toEqual({
      orientation: 'horizontal',
      attached: true,
      disabled: false,
      itemCount: 3,
      activeIndex: 0,
      minTargetPx: 24,
      role: 'group',
    });

    expect(group.moveNext()).toBe(1);
    expect(group.moveNext()).toBe(2);
    expect(group.moveNext()).toBe(0);
    expect(group.movePrev()).toBe(2);
    expect(group.moveFirst()).toBe(0);
    expect(group.moveLast()).toBe(2);
    expect(group.focusItem(99)).toBe(2);
    expect(group.focusItem(-4)).toBe(0);

    // RTL horizontal arrows mirror movement
    expect(group.handleKey('ArrowLeft', 'rtl')).toBe(1);
    expect(group.handleKey('ArrowRight', 'rtl')).toBe(0);

    // Vertical orientation responds to ArrowDown/ArrowUp
    expect(group.setConfig({ orientation: 'vertical', minTargetPx: Number.NaN })).toBe(true);
    expect(group.getSnapshot().minTargetPx).toBe(32);
    expect(group.handleKey('ArrowDown')).toBe(1);
    expect(group.handleKey('ArrowUp')).toBe(0);

    // Disabled blocks navigation
    expect(group.setConfig({ disabled: true })).toBe(true);
    expect(group.moveNext()).toBe(0);
    expect(group.handleKey('End')).toBe(0);

    // Item count shrinkage clamps activeIndex
    expect(group.setConfig({ disabled: false })).toBe(true);
    group.focusItem(2);
    expect(group.setConfig({ itemCount: 2 })).toBe(true);
    expect(group.getSnapshot().activeIndex).toBe(1);

    expect(seen).toEqual([1, 2, 0, 2, 0, 2, 0, 1, 0, 1, 0, 2]);
  });

  it('validates RFC 9110 header names/values and enforces Cache-Control & Content-Disposition edge cases (MUI-H-162) in http-header', () => {
    expect(isValidMpHttpHeaderName('X-Request-Id')).toBe(true);
    expect(isValidMpHttpHeaderName('Cache-Control')).toBe(true);
    expect(isValidMpHttpHeaderName('')).toBe(false);
    expect(isValidMpHttpHeaderName('Bad Name')).toBe(false);
    expect(isValidMpHttpHeaderName('Bad:Name')).toBe(false);

    expect(isValidMpHttpHeaderValue('public, max-age=3600')).toBe(true);
    expect(isValidMpHttpHeaderValue('a\tb')).toBe(true);
    expect(isValidMpHttpHeaderValue('bad\r\nX-Injected: 1')).toBe(false);
    expect(isValidMpHttpHeaderValue('bad\0null')).toBe(false);
    expect(isValidMpHttpHeaderValue('bad\x7fdel')).toBe(false);
    expect(isValidMpHttpHeaderValue('bad\x0bvt')).toBe(false);

    expect(parseMpCacheControlMaxAge('public, max-age=3600')).toBe(3600);
    expect(parseMpCacheControlMaxAge('max-age=0')).toBe(0);
    // Edge case (MUI-H-162): no-store MUST win even when max-age precedes it
    expect(parseMpCacheControlMaxAge('max-age=3600, no-store')).toBeNull();
    expect(parseMpCacheControlMaxAge('public, max-age=60, private, NO-STORE')).toBeNull();
    expect(parseMpCacheControlMaxAge('max-age=abc')).toBeNull();
    expect(parseMpCacheControlMaxAge('max-age=-10')).toBeNull();
    expect(parseMpCacheControlMaxAge('max-age=60\r\nX-Bad: 1')).toBeNull();

    // Content-Disposition extraction & security guards
    expect(parseMpContentDispositionFilename('attachment; filename="report.pdf"')).toBe('report.pdf');
    expect(parseMpContentDispositionFilename('attachment; filename=notes.txt')).toBe('notes.txt');
    expect(
      parseMpContentDispositionFilename("attachment; filename*=UTF-8''hello%20world%20%E4%B8%AD.pdf")
    ).toBe('hello world 中.pdf');
    // Edge case (MUI-H-162): malformed %ZZ percent-encoding MUST return null (no silent fallback)
    expect(
      parseMpContentDispositionFilename("attachment; filename*=UTF-8''bad%ZZname.pdf; filename=\"fallback.pdf\"")
    ).toBeNull();
    expect(parseMpContentDispositionFilename("attachment; filename*=UTF-8''")).toBeNull();
    // Decoded CRLF / null injection rejected
    expect(parseMpContentDispositionFilename("attachment; filename*=UTF-8''a%0d%0ab.txt")).toBeNull();
    // Directory traversal stripped
    expect(parseMpContentDispositionFilename('attachment; filename="../../etc/passwd"')).toBe('passwd');
    expect(parseMpContentDispositionFilename('attachment; filename=".."')).toBeNull();
    expect(parseMpContentDispositionFilename('attachment; filename="."')).toBeNull();
  });

  it('does not mutate or emit on reset() in controlled mode (MUI-H-168) in button-group', () => {
    const snapshots: number[] = [];
    const group = createMpButtonGroupModel({
      itemCount: 3,
      activeIndex: 2,
      defaultActiveIndex: 0,
    });
    group.subscribe((snap) => snapshots.push(snap.activeIndex));
    expect(group.getSnapshot().activeIndex).toBe(2);
    expect(group.reset()).toBe(false);
    expect(group.getSnapshot().activeIndex).toBe(2);
    expect(snapshots).toEqual([]);
  });

  it('parses RFC 9110 ETags and performs weak If-None-Match matching in etag', () => {
    expect(parseMpETag('"abc123"')).toEqual({ opaqueTag: 'abc123', isWeak: false });
    expect(parseMpETag('  W/"abc123"  ')).toEqual({ opaqueTag: 'abc123', isWeak: true });
    expect(parseMpETag('""')).toEqual({ opaqueTag: '', isWeak: false });
    expect(parseMpETag('abc123')).toBeNull();
    expect(parseMpETag('w/"abc123"')).toBeNull();
    expect(parseMpETag('"bad\\slash"')).toBeNull();
    expect(parseMpETag('"bad space"')).toBeNull();
    expect(parseMpETag('"bad\x7f"')).toBeNull();
    expect(parseMpETag('')).toBeNull();

    expect(matchesMpETagWeak('"v1"', 'W/"v1"')).toBe(true);
    expect(matchesMpETagWeak('W/"v1"', 'W/"v1"')).toBe(true);
    expect(matchesMpETagWeak('"v1"', '"v2"')).toBe(false);
    expect(matchesMpETagWeak('invalid', '"v1"')).toBe(false);

    expect(matchesMpIfNoneMatch('*', '"anything"')).toBe(true);
    expect(matchesMpIfNoneMatch('"v1", W/"v2", "v3"', '"v2"')).toBe(true);
    expect(matchesMpIfNoneMatch('"v1", "v3"', '"v2"')).toBe(false);
    expect(matchesMpIfNoneMatch('"v1"', 'bad-etag')).toBe(false);
  });

  it('parses RFC 9110 MIME types, marks active-content unsafe inline, and matches wildcard patterns in mime-type', () => {
    expect(parseMpMimeType('application/json; charset="UTF-8"')).toEqual({
      type: 'application',
      subtype: 'json',
      essence: 'application/json',
      charset: 'utf-8',
      isSafeInline: true,
    });
    expect(parseMpMimeType('IMAGE/PNG')).toEqual({
      type: 'image',
      subtype: 'png',
      essence: 'image/png',
      charset: null,
      isSafeInline: true,
    });
    expect(parseMpMimeType('image/svg+xml')?.isSafeInline).toBe(false);
    expect(parseMpMimeType('text/html; charset=utf-8')?.isSafeInline).toBe(false);
    expect(parseMpMimeType('application/javascript')?.isSafeInline).toBe(false);
    expect(parseMpMimeType('application/xhtml+xml')?.isSafeInline).toBe(false);
    expect(parseMpMimeType('invalid')).toBeNull();
    expect(parseMpMimeType('a/b/c')).toBeNull();
    expect(parseMpMimeType(null)).toBeNull();
    expect(parseMpMimeType(undefined)).toBeNull();

    expect(matchesMpMimePattern('image/png', '*/*')).toBe(true);
    expect(matchesMpMimePattern('image/png', 'image/*')).toBe(true);
    expect(matchesMpMimePattern('image/png', 'text/*')).toBe(false);
    expect(matchesMpMimePattern('application/json; charset=utf-8', 'APPLICATION/JSON')).toBe(true);
    expect(matchesMpMimePattern('bad-mime', '*/*')).toBe(false);
    expect(matchesMpMimePattern('image/png', '')).toBe(false);
    // MUI-H-174 edge fixes: legacy ECMAScript, charset control chars, parameterized wildcards
    expect(parseMpMimeType('text/ecmascript')?.isSafeInline).toBe(false);
    expect(parseMpMimeType('application/ecmascript')?.isSafeInline).toBe(false);
    expect(parseMpMimeType('text/plain; charset="utf-8\r\nX-Inject: 1"')?.charset).toBeNull();
    expect(matchesMpMimePattern('image/png', 'image/*; q=0.8')).toBe(true);
  });

  it('parses RFC 9110 Accept-Language headers with q=0 exclusions before wildcard in accept-language', () => {
    expect(parseMpAcceptLanguage('en-US, fr;q=0.8, de;q=0')).toEqual([
      { tag: 'en-us', quality: 1 },
      { tag: 'fr', quality: 0.8 },
      { tag: 'de', quality: 0 },
    ]);
    expect(parseMpAcceptLanguage('en;q=1.5, ja;q=0.5')).toEqual([{ tag: 'ja', quality: 0.5 }]);
    expect(parseMpAcceptLanguage(null)).toEqual([]);

    expect(negotiateMpLanguage('fr-CA, en;q=0.8', ['en', 'fr', 'de'])).toBe('fr');
    // q=0 exclusion blocks candidate before wildcard `*`
    expect(negotiateMpLanguage('*, de;q=0', ['de', 'ja'])).toBe('ja');
    expect(negotiateMpLanguage('*, en;q=0', ['en', 'en-US'], 'zh-CN')).toBe('zh-CN');
    expect(negotiateMpLanguage('en-US;q=1, en;q=0', ['en', 'en-US'])).toBe('en-US');
    expect(negotiateMpLanguage('*, *;q=0', ['en'], 'en')).toBe('en');
  });

  it('normalizes default ports and blocks prefix spoofing in safe-origin', () => {
    expect(parseMpSafeOrigin('HTTPS://Example.COM:443')).toEqual({
      scheme: 'https',
      host: 'example.com',
      port: null,
      canonical: 'https://example.com',
    });
    expect(parseMpSafeOrigin('http://localhost:80')).toEqual({
      scheme: 'http',
      host: 'localhost',
      port: null,
      canonical: 'http://localhost',
    });
    expect(parseMpSafeOrigin('https://api.example.com:8443')?.canonical).toBe(
      'https://api.example.com:8443'
    );
    expect(parseMpSafeOrigin('null')).toBeNull();
    expect(parseMpSafeOrigin('https://user:pass@example.com')).toBeNull();
    expect(parseMpSafeOrigin('https://example.com/path')).toBeNull();
    expect(parseMpSafeOrigin('https://example.com?a=1')).toBeNull();
    expect(parseMpSafeOrigin('https://example.com#hash')).toBeNull();
    expect(parseMpSafeOrigin('ftp://example.com')).toBeNull();
    expect(parseMpSafeOrigin('https://example.com:99999')).toBeNull();

    const allowlist = ['https://example.com:443', 'http://localhost:3000'];
    expect(isMpAllowedOrigin('https://example.com', allowlist)).toBe(true);
    expect(isMpAllowedOrigin('http://example.com', allowlist)).toBe(false);
    expect(isMpAllowedOrigin('https://example.com.evil.test', allowlist)).toBe(false);
    expect(isMpAllowedOrigin('http://localhost:3000', allowlist)).toBe(true);
    expect(isMpAllowedOrigin('http://localhost:3001', allowlist)).toBe(false);
  });

  it('hardens duplicate q=, ancestor q=0 exclusions, and header-order ties in accept-language (MUI-H-180)', () => {
    expect(parseMpAcceptLanguage('fr;q=0.9;q=0.1, en;q=0.5')).toEqual([
      { tag: 'en', quality: 0.5 },
    ]);
    expect(negotiateMpLanguage('*, zh-Hant;q=0', ['zh-Hant-TW', 'fr'])).toBe('fr');
    expect(negotiateMpLanguage('*, zh-Hant;q=0, zh-Hant-TW;q=0.8', ['zh-Hant-TW'])).toBe(
      'zh-Hant-TW'
    );
    expect(negotiateMpLanguage('en-US;q=0.7, fr-FR;q=0.7', ['fr-FR', 'en-US'])).toBe('en-US');
  });

  it('parses and audits W3C CSP Level 3 policies with first-wins duplicates in csp-policy', () => {
    const strict = "default-src 'self'; script-src 'self' 'nonce-abc'; object-src 'none'";
    expect(parseMpCspPolicy(strict)).toEqual([
      { name: 'default-src', values: ["'self'"] },
      { name: 'script-src', values: ["'self'", "'nonce-abc'"] },
      { name: 'object-src', values: ["'none'"] },
    ]);
    expect(auditMpCspPolicy(strict).isStrictSafe).toBe(true);
    expect(auditMpCspPolicy(strict).findings).toEqual([]);

    // First-wins duplicate directive handling
    const dup = "default-src 'self'; script-src 'none'; script-src 'unsafe-inline'";
    expect(parseMpCspPolicy(dup)).toEqual([
      { name: 'default-src', values: ["'self'"] },
      { name: 'script-src', values: ["'none'"] },
    ]);
    const dupAudit = auditMpCspPolicy(dup);
    expect(dupAudit.isStrictSafe).toBe(false);
    expect(dupAudit.findings).toEqual([{ code: 'duplicate-directive', directive: 'script-src' }]);

    // Flags unsafe-inline, unsafe-eval, wildcard *, data:, and missing default-src
    const unsafe = "script-src 'unsafe-inline' 'unsafe-eval' * data:";
    const unsafeCodes = auditMpCspPolicy(unsafe).findings.map((f) => f.code);
    expect(unsafeCodes).toContain('missing-default-src');
    expect(unsafeCodes).toContain('unsafe-inline-script');
    expect(unsafeCodes).toContain('unsafe-eval-script');
    expect(unsafeCodes).toContain('wildcard-script');
    expect(unsafeCodes).toContain('data-script');

    // Rejects CRLF/NUL/DEL header injection
    expect(parseMpCspPolicy("default-src 'self'\r\nX-Inject: 1")).toEqual([]);
    expect(auditMpCspPolicy("default-src 'self'\x00").isStrictSafe).toBe(false);
  });

  it('parses RFC 9110 byte ranges and rejects inverted/overflow/non-bytes inputs in range-header', () => {
    expect(parseMpByteRangeHeader('bytes=0-99', 1000)).toEqual({
      start: 0,
      end: 99,
      length: 100,
      contentRange: 'bytes 0-99/1000',
    });
    expect(parseMpByteRangeHeader('bytes=500-', 1000)).toEqual({
      start: 500,
      end: 999,
      length: 500,
      contentRange: 'bytes 500-999/1000',
    });
    expect(parseMpByteRangeHeader('bytes=-200', 1000)).toEqual({
      start: 800,
      end: 999,
      length: 200,
      contentRange: 'bytes 800-999/1000',
    });
    // End clamps to totalLength - 1; suffix larger than totalLength clamps start to 0
    expect(parseMpByteRangeHeader('bytes=900-5000', 1000)).toEqual({
      start: 900,
      end: 999,
      length: 100,
      contentRange: 'bytes 900-999/1000',
    });
    expect(parseMpByteRangeHeader('bytes=-5000', 1000)).toEqual({
      start: 0,
      end: 999,
      length: 1000,
      contentRange: 'bytes 0-999/1000',
    });

    // Rejections
    expect(parseMpByteRangeHeader('items=0-10', 1000)).toBeNull();
    expect(parseMpByteRangeHeader('bytes=200-100', 1000)).toBeNull();
    expect(parseMpByteRangeHeader('bytes=1000-1200', 1000)).toBeNull();
    expect(parseMpByteRangeHeader('bytes=-', 1000)).toBeNull();
    expect(parseMpByteRangeHeader('bytes=-0', 1000)).toBeNull();
    expect(parseMpByteRangeHeader('bytes=0-99', 0)).toBeNull();
    expect(parseMpByteRangeHeader('bytes=0-99999999999999999999', 1000)).toBeNull();
    expect(parseMpByteRangeHeader('bytes=0-1, 2-3', 1000)).toBeNull();
    expect(parseMpByteRangeHeader(null, 1000)).toBeNull();
  });

  it('hardens C0 control rejection and script-src-elem/attr auditing in csp-policy & range-header (MUI-H-186)', () => {
    // Reject C0 controls beyond CRLF/NUL/DEL
    expect(parseMpCspPolicy("default-src 'self'\x0b")).toEqual([]);
    expect(auditMpCspPolicy("default-src 'self'\x0c").isStrictSafe).toBe(false);
    expect(parseMpByteRangeHeader('bytes=0-10\r\n', 1000)).toBeNull();
    expect(parseMpByteRangeHeader('\x00bytes=0-10', 1000)).toBeNull();

    // Detect script-src-elem & script-src-attr bypasses
    const elemBypass = "default-src 'none'; script-src 'none'; script-src-elem 'unsafe-inline'";
    expect(auditMpCspPolicy(elemBypass).isStrictSafe).toBe(false);
    expect(auditMpCspPolicy(elemBypass).findings).toEqual([
      { code: 'unsafe-inline-script', directive: 'script-src-elem' },
    ]);
    const attrBypass = "default-src 'none'; script-src-attr 'unsafe-eval'";
    expect(auditMpCspPolicy(attrBypass).findings).toEqual([
      { code: 'unsafe-eval-script', directive: 'script-src-attr' },
    ]);
  });

  it('parses RFC 8288 Link headers with quote awareness and scheme/control guards in link-header', () => {
    const header =
      '<https://api.example.com/items?page=2>; rel="next preload"; title="Next, page", ' +
      '<https://api.example.com/items?page=1>; rel="prev"; title="Back \\"1\\"", ' +
      '<https://api.example.com/items?page=1>; rel="first", ' +
      '<https://api.example.com/items?page=9>; rel="last"';

    expect(parseMpLinkHeader(header)).toEqual([
      { url: 'https://api.example.com/items?page=2', rel: 'next', title: 'Next, page' },
      { url: 'https://api.example.com/items?page=2', rel: 'preload', title: 'Next, page' },
      { url: 'https://api.example.com/items?page=1', rel: 'prev', title: 'Back "1"' },
      { url: 'https://api.example.com/items?page=1', rel: 'first', title: null },
      { url: 'https://api.example.com/items?page=9', rel: 'last', title: null },
    ]);

    expect(getMpPaginationLinks(header)).toEqual({
      next: 'https://api.example.com/items?page=2',
      prev: 'https://api.example.com/items?page=1',
      first: 'https://api.example.com/items?page=1',
      last: 'https://api.example.com/items?page=9',
    });

    // Reject dangerous schemes including tab/space obfuscation & keep first rel on duplicates
    expect(parseMpLinkHeader('<javascript:alert(1)>; rel="next"')).toEqual([]);
    expect(parseMpLinkHeader('<java\tscript:alert(1)>; rel="next"')).toEqual([]);
    expect(parseMpLinkHeader('<data:text/html,hi>; rel="next"')).toEqual([]);
    expect(parseMpLinkHeader('<vbscript:msgbox(1)>; rel="next"')).toEqual([]);
    expect(parseMpLinkHeader('<https://example.com/a>; rel="next"; rel="evil"')).toEqual([
      { url: 'https://example.com/a', rel: 'next', title: null },
    ]);
    // Reject CRLF/NUL/DEL/unclosed quotes
    expect(parseMpLinkHeader('<https://example.com>; rel="next"\r\nX-Inject: 1')).toEqual([]);
    expect(parseMpLinkHeader('<https://example.com>; rel="next"\x00')).toEqual([]);
    expect(parseMpLinkHeader('<https://example.com>; rel="unterminated')).toEqual([]);
  });

  it('negotiates RFC 9110 Accept-Encoding with q=0 exclusions, duplicate q= rejection, and tieBreak clarity', () => {
    expect(parseMpAcceptEncoding('br;q=1.0, gzip;q=0.8, *;q=0')).toEqual([
      { coding: 'br', quality: 1 },
      { coding: 'gzip', quality: 0.8 },
      { coding: '*', quality: 0 },
    ]);
    // Duplicate q= parameter is rejected
    expect(parseMpAcceptEncoding('gzip;q=0.9;q=0.1, br;q=0.5')).toEqual([
      { coding: 'br', quality: 0.5 },
    ]);
    // Explicit q=0 overrides wildcard * and duplicate positive entries conservatively
    expect(negotiateMpContentEncoding('*, br;q=0', ['br', 'gzip'])).toBe('gzip');
    expect(negotiateMpContentEncoding('gzip;q=0, gzip;q=1, br;q=0.5', ['gzip', 'br'])).toBe('br');
    // Server order (default) vs client order tie-breaking
    expect(negotiateMpContentEncoding('gzip, br', ['br', 'gzip'])).toBe('br');
    expect(negotiateMpContentEncoding('gzip, br', ['br', 'gzip'], { tieBreak: 'client' })).toBe(
      'gzip'
    );
    // Empty header only returns identity if supported includes identity
    expect(negotiateMpContentEncoding('', ['br', 'gzip'])).toBeNull();
    expect(negotiateMpContentEncoding('', ['br', 'gzip', 'identity'])).toBe('identity');
    // Reject CRLF/NUL/DEL/C0 controls
    expect(negotiateMpContentEncoding('gzip\r\nX-Inject: 1', ['gzip'])).toBeNull();
    expect(negotiateMpContentEncoding('gzip\x00', ['gzip'])).toBeNull();
  });

  it('hardens angle-bracket delimiters, quoted-pair escapes, and malformed-only encoding headers (MUI-H-192)', () => {
    // RFC 8288 allows , and ; inside <...> URI references
    expect(parseMpLinkHeader('<https://api.example.com/a,b;c=1>; rel="next"')).toEqual([
      { url: 'https://api.example.com/a,b;c=1', rel: 'next', title: null },
    ]);
    // Nested angle brackets inside URI rejected
    expect(parseMpLinkHeader('<https://a><https://b>; rel="next"')).toEqual([]);
    // Non-empty malformed-only Accept-Encoding must NOT silently fall back to identity
    expect(negotiateMpContentEncoding('identity;q=0;q=0', ['br', 'gzip', 'identity'])).toBeNull();
    expect(negotiateMpContentEncoding('gzip;q=999', ['br', 'gzip', 'identity'])).toBeNull();
  });

  it('splits XSS-safe highlight segments with interval merging, zero RegExp injection, and Unicode safety', () => {
    expect(splitMpHighlightSegments('', 'foo')).toEqual([]);
    expect(splitMpHighlightSegments('Hello world', '   ')).toEqual([
      { text: 'Hello world', matched: false },
    ]);
    // RegExp metacharacters treated literally
    expect(splitMpHighlightSegments('price is $10.00 (USD)', '$10.00')).toEqual([
      { text: 'price is ', matched: false },
      { text: '$10.00', matched: true },
      { text: ' (USD)', matched: false },
    ]);
    // Overlapping / adjacent terms merged deterministically
    expect(splitMpHighlightSegments('monok-ui kit', ['monok', 'ok-ui'])).toEqual([
      { text: 'monok-ui', matched: true },
      { text: ' kit', matched: false },
    ]);
    // Whole-word & case-sensitive options
    expect(splitMpHighlightSegments('cat catalog Cat', 'cat', { wholeWord: true })).toEqual([
      { text: 'cat', matched: true },
      { text: ' catalog ', matched: false },
      { text: 'Cat', matched: true },
    ]);
    expect(splitMpHighlightSegments('Cat cat', 'cat', { caseSensitive: true })).toEqual([
      { text: 'Cat ', matched: false },
      { text: 'cat', matched: true },
    ]);
    // Expanding Unicode lowercase (İ -> i\u0307) must NOT drift slice offsets
    expect(splitMpHighlightSegments('İSTANBUL monok', 'monok')).toEqual([
      { text: 'İSTANBUL ', matched: false },
      { text: 'monok', matched: true },
    ]);
    // Surrogate-pair word boundary check
    expect(splitMpHighlightSegments('🚀cat🚀', 'cat', { wholeWord: true })).toEqual([
      { text: '🚀', matched: false },
      { text: 'cat', matched: true },
      { text: '🚀', matched: false },
    ]);
  });

  it('strictly parses RFC 6797 HSTS headers and preload eligibility in hsts-header', () => {
    expect(parseMpHstsHeader('max-age=31536000; includeSubDomains; preload')).toEqual({
      maxAge: 31536000,
      includeSubDomains: true,
      preload: true,
      preloadEligible: true,
    });
    expect(isMpHstsPreloadEligible('max-age="63072000"; includeSubDomains; preload')).toBe(true);
    expect(isMpHstsPreloadEligible('max-age=31535999; includeSubDomains; preload')).toBe(false);
    expect(isMpHstsPreloadEligible('max-age=31536000; includeSubDomains')).toBe(false);

    // Quote-aware semicolon splitting prevents spoofed includeSubDomains
    expect(parseMpHstsHeader('max-age=31536000; ext="a;includeSubDomains"; preload')).toEqual({
      maxAge: 31536000,
      includeSubDomains: false,
      preload: true,
      preloadEligible: false,
    });
    // HTAB allowed per RFC 9110 §5.5
    expect(parseMpHstsHeader('max-age=31536000;\tincludeSubDomains')).toEqual({
      maxAge: 31536000,
      includeSubDomains: true,
      preload: false,
      preloadEligible: false,
    });

    // Strict rejections
    expect(parseMpHstsHeader('includeSubDomains; preload')).toBeNull();
    expect(parseMpHstsHeader('max-age=100; max-age=200')).toBeNull();
    expect(parseMpHstsHeader('max-age=100; includeSubDomains=true')).toBeNull();
    expect(parseMpHstsHeader('max-age=100; preload=1')).toBeNull();
    expect(parseMpHstsHeader('max-age=100; bad token')).toBeNull();
    expect(parseMpHstsHeader('max-age=100\r\nX-Inject: 1')).toBeNull();
    expect(parseMpHstsHeader('max-age=100\x00')).toBeNull();
    expect(parseMpHstsHeader('max-age=99999999999999999999')).toBeNull();
    expect(parseMpHstsHeader('max-age=100; ext="unterminated')).toBeNull();
  });
});
