import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  MONOK_ACCEPT_LANGUAGE_BADGE_TAG,
  MONOK_ACCORDION_TAG,
  MONOK_ACTION_BAR_TAG,
  MONOK_ALERT_DIALOG_TAG,
  MONOK_ANGLE_SLIDER_TAG,
  MONOK_AVATAR_GROUP_TAG,
  MONOK_BADGE_TAG,
  MONOK_BREADCRUMBS_TAG,
  MONOK_BUTTON_GROUP_TAG,
  MONOK_BUTTON_TAG,
  MONOK_CALLOUT_TAG,
  MONOK_CAROUSEL_TAG,
  MONOK_CHECKBOX_TAG,
  MONOK_CODE_BLOCK_TAG,
  MONOK_COLOR_AREA_TAG,
  MONOK_COLOR_SWATCH_PICKER_TAG,
  MONOK_COPY_BUTTON_TAG,
  MONOK_COPY_FEEDBACK_TAG,
  MONOK_COUNTDOWN_BUTTON_TAG,
  MONOK_COUNTDOWN_TAG,
  MONOK_CSP_AUDIT_BADGE_TAG,
  MONOK_CSP_NONCE_BADGE_TAG,
  MONOK_CSV_PREVIEW_TAG,
  MONOK_DIALOG_TAG,
  MONOK_DURATION_BADGE_TAG,
  MONOK_ENCODED_TOKEN_PILL_TAG,
  MONOK_ETAG_STATUS_PILL_TAG,
  MONOK_EXTERNAL_LINK_TAG,
  MONOK_DISCLOSURE_GROUP_TAG,
  MONOK_EDITABLE_TAG,
  MONOK_EMPTY_STATE_TAG,
  MONOK_ENCODING_BADGE_TAG,
  MONOK_ERROR_SUMMARY_TAG,
  MONOK_FIELDSET_TAG,
  MONOK_FILE_SIZE_TAG,
  MONOK_GRID_LIST_TAG,
  MONOK_HISTORY_CONTROLS_TAG,
  MONOK_HTTP_CACHE_BADGE_TAG,
  MONOK_INLINE_CONFIRM_TAG,
  MONOK_INPUT_GROUP_TAG,
  MONOK_JSON_PATH_PILL_TAG,
  MONOK_JSON_TREE_TAG,
  MONOK_KBD_SHORTCUT_TAG,
  MONOK_LINK_REL_BADGE_TAG,
  MONOK_LIVE_REGION_TAG,
  MONOK_MARQUEE_TAG,
  MONOK_MASKED_VALUE_TAG,
  MONOK_METER_TAG,
  MONOK_METRIC_TILE_TAG,
  MONOK_MIME_TYPE_BADGE_TAG,
  MONOK_NAVIGATION_RAIL_TAG,
  MONOK_NOTICE_BAR_TAG,
  MONOK_NUMBER_INPUT_TAG,
  MONOK_ORIGIN_TRUST_BADGE_TAG,
  MONOK_PAGE_SLICE_TAG,
  MONOK_PASSWORD_INPUT_TAG,
  MONOK_PASSWORD_STRENGTH_TAG,
  MONOK_PROGRESS_TAG,
  MONOK_QUEUE_STATUS_TAG,
  MONOK_QUOTA_RATIO_TAG,
  MONOK_RANGE_HEADER_BADGE_TAG,
  MONOK_RANGE_SLIDER_TAG,
  MONOK_RATING_TAG,
  MONOK_READ_MORE_TAG,
  MONOK_REORDER_LIST_TAG,
  MONOK_SCROLL_AREA_TAG,
  MONOK_SCROLL_SPY_TAG,
  MONOK_SEARCH_FIELD_TAG,
  MONOK_SEGMENT_GROUP_TAG,
  MONOK_SHORTCUT_CHORD_TAG,
  MONOK_SHORTCUT_RECORDER_TAG,
  MONOK_SLIDER_TAG,
  MONOK_SLUG_PREVIEW_TAG,
  MONOK_SPINNER_TAG,
  MONOK_SPLIT_BUTTON_TAG,
  MONOK_STEPPER_NAV_TAG,
  MONOK_STEPS_BAR_TAG,
  MONOK_STEPS_PROGRESS_TAG,
  MONOK_STICKY_HEADER_TAG,
  MONOK_STOPWATCH_TAG,
  MONOK_SWITCH_TAG,
  MONOK_TABS_TAG,
  MONOK_TAG_INPUT_TAG,
  MONOK_TAG_TAG,
  MONOK_TIME_FIELD_TAG,
  MONOK_TIMELINE_TAG,
  MONOK_TOOLBAR_TAG,
  MONOK_TOOLTIP_TAG,
  MONOK_VERSION_BADGE_TAG,
  MONOK_WIZARD_TAG,
  registerMonokAcceptLanguageBadge,
  registerMonokAccordion,
  registerMonokActionBar,
  registerMonokAlertDialog,
  registerMonokAngleSlider,
  registerMonokAvatarGroup,
  registerMonokBadge,
  registerMonokBreadcrumbs,
  registerMonokButton,
  registerMonokButtonGroup,
  registerMonokCallout,
  registerMonokCarousel,
  registerMonokCheckbox,
  registerMonokCodeBlock,
  registerMonokColorArea,
  registerMonokColorSwatchPicker,
  registerMonokCopyButton,
  registerMonokCopyFeedback,
  registerMonokCountdown,
  registerMonokCountdownButton,
  registerMonokDialog,
  registerMonokDisclosureGroup,
  registerMonokEditable,
  registerMonokEmptyState,
  registerMonokErrorSummary,
  clampMonokRatio,
  compareMonokSemver2,
  computeMonokMeterStatus,
  computeMonokPageSlice,
  decodeMonokBase64UrlUtf8,
  encodeMonokBase64UrlUtf8,
  escapeMonokCsvCell,
  escapeMonokJsonPointerToken,
  formatMonokDurationMs,
  formatMonokFileSize,
  formatMonokJsonPointer,
  formatMonokMaskedValue,
  formatMonokPageSlice,
  formatMonokQueueStatus,
  formatMonokSemver2,
  formatMonokShortcutChord,
  formatMonokSlugPreview,
  hasMonokCacheControlNoStore,
  isBlockedMonokHref,
  isExternalMonokUrl,
  isValidMonokHttpHeaderName,
  isValidMonokHttpHeaderValue,
  matchesMonokETagWeak,
  matchesMonokIfNoneMatch,
  matchesMonokMimePattern,
  parseMonokCacheControlMaxAge,
  parseMonokContentDispositionFilename,
  parseMonokETag,
  parseMonokMimeType,
  splitMonokIfNoneMatchList,
  maskMonokEmail,
  maskMonokLast4,
  maskMonokSecret,
  needsMonokCsvFormulaNeutralization,
  parseMonokJsonPointer,
  parseMonokSemver2,
  registerMonokCsvPreview,
  registerMonokCspNonceBadge,
  registerMonokDurationBadge,
  registerMonokEncodedTokenPill,
  registerMonokETagStatusPill,
  registerMonokExternalLink,
  registerMonokFieldset,
  registerMonokFileSize,
  registerMonokGridList,
  registerMonokHistoryControls,
  registerMonokHttpCacheBadge,
  registerMonokInlineConfirm,
  registerMonokInputGroup,
  registerMonokJsonPathPill,
  registerMonokJsonTree,
  registerMonokKbdShortcut,
  registerMonokLiveRegion,
  registerMonokMarquee,
  registerMonokMaskedValue,
  registerMonokMeter,
  registerMonokMetricTile,
  registerMonokMimeTypeBadge,
  registerMonokNavigationRail,
  registerMonokNoticeBar,
  registerMonokNumberInput,
  registerMonokPageSlice,
  registerMonokPasswordInput,
  registerMonokPasswordStrength,
  registerMonokProgress,
  registerMonokQueueStatus,
  registerMonokQuotaRatio,
  registerMonokRangeSlider,
  registerMonokRating,
  registerMonokReadMore,
  registerMonokReorderList,
  registerMonokScrollArea,
  registerMonokScrollSpy,
  registerMonokSearchField,
  registerMonokSegmentGroup,
  registerMonokShortcutChord,
  registerMonokShortcutRecorder,
  registerMonokSlider,
  registerMonokSlugPreview,
  registerMonokSpinner,
  registerMonokSplitButton,
  registerMonokStepperNav,
  registerMonokStepsBar,
  registerMonokStepsProgress,
  registerMonokStickyHeader,
  registerMonokStopwatch,
  registerMonokSwitch,
  registerMonokTabs,
  registerMonokTag,
  registerMonokTagInput,
  registerMonokTimeField,
  registerMonokTimeline,
  registerMonokToolbar,
  registerMonokTooltip,
  registerMonokVersionBadge,
  registerMonokWizard,
  resolveMonokExternalLinkRel,
  sanitizeMonokFilename,
  serializeMonokCsvRow,
  serializeMonokCsvTable,
  slugifyMonok,
  unescapeMonokJsonPointerToken,
  validateMonokCspNonce,
  type MonokAccordionElement,
  type MonokActionBarActionDetail,
  type MonokActionBarClearDetail,
  type MonokActionBarElement,
  type MonokAlertDialogElement,
  type MonokAngleSliderChangeDetail,
  type MonokAngleSliderElement,
  type MonokAvatarGroupElement,
  type MonokBreadcrumbsElement,
  type MonokButtonGroupActiveChangeDetail,
  type MonokButtonGroupElement,
  type MonokCalloutCloseDetail,
  type MonokCalloutElement,
  type MonokETagStatusPillElement,
  type MonokHttpCacheBadgeElement,
  type MonokMimeTypeBadgeElement,
  type MonokCarouselChangeDetail,
  type MonokCarouselElement,
  type MonokCheckboxElement,
  type MonokCheckboxState,
  type MonokCodeBlockCopyDetail,
  type MonokCodeBlockElement,
  type MonokColorAreaChangeDetail,
  type MonokColorAreaElement,
  type MonokColorSwatchChangeDetail,
  type MonokColorSwatchPickerElement,
  type MonokCopyButtonElement,
  type MonokCopyFeedbackDetail,
  type MonokCopyFeedbackElement,
  type MonokCopyFeedbackStatusDetail,
  type MonokCountdownButtonElement,
  type MonokCountdownButtonSendDetail,
  type MonokCountdownElement,
  type MonokCspNonceBadgeElement,
  type MonokCsvPreviewElement,
  type MonokDialogElement,
  type MonokDisclosureGroupChangeDetail,
  type MonokDisclosureGroupElement,
  type MonokDurationBadgeElement,
  type MonokEditableCancelDetail,
  type MonokEditableCommitDetail,
  type MonokEditableElement,
  type MonokEmptyStateElement,
  type MonokEncodedTokenPillElement,
  type MonokErrorSummaryElement,
  type MonokExternalLinkElement,
  type MonokFieldsetElement,
  type MonokFileSizeElement,
  type MonokInputGroupClearDetail,
  type MonokInputGroupElement,
  type MonokInputGroupValueChangeDetail,
  type MonokSpinnerElement,
  type MonokSpinnerVisibilityDetail,
  type MonokGridListActivateDetail,
  type MonokGridListElement,
  type MonokGridListSelectionChangeDetail,
  type MonokHistoryActionDetail,
  type MonokHistoryControlsElement,
  type MonokInlineConfirmDetail,
  type MonokJsonPathPillElement,
  type MonokJsonTreeElement,
  type MonokJsonTreeExpandedChangeDetail,
  type MonokMarqueeElement,
  type MonokMarqueePauseChangeDetail,
  type MonokInlineConfirmElement,
  type MonokKbdShortcutElement,
  type MonokLiveRegionAnnounceDetail,
  type MonokLiveRegionElement,
  type MonokMaskedValueElement,
  type MonokMeterElement,
  type MonokMetricTileElement,
  type MonokNavigationRailChangeDetail,
  type MonokNavigationRailElement,
  type MonokNoticeBarElement,
  type MonokNumberInputElement,
  type MonokPageSliceElement,
  type MonokPasswordInputElement,
  type MonokPasswordStrengthElement,
  type MonokPasswordVisibilityDetail,
  type MonokProgressElement,
  type MonokQueueStatusElement,
  type MonokQuotaRatioElement,
  type MonokRangeSliderChangeDetail,
  type MonokRangeSliderElement,
  type MonokRatingElement,
  type MonokReadMoreElement,
  auditMonokCspPolicy,
  getMonokPaginationLinks,
  negotiateMonokContentEncoding,
  parseMonokAcceptEncoding,
  parseMonokByteRangeHeader,
  parseMonokCspPolicy,
  parseMonokLinkHeader,
  registerMonokCspAuditBadge,
  registerMonokEncodingBadge,
  registerMonokLinkRelBadge,
  registerMonokOriginTrustBadge,
  registerMonokRangeHeaderBadge,
  parseMonokAcceptLanguage,
  negotiateMonokLanguage,
  parseMonokSafeOrigin,
  isMonokAllowedOrigin,
  type MonokAcceptLanguageBadgeElement,
  type MonokCspAuditBadgeElement,
  type MonokEncodingBadgeElement,
  type MonokLinkRelBadgeElement,
  type MonokOriginTrustBadgeElement,
  type MonokRangeHeaderBadgeElement,
  type MonokReadMoreToggleDetail,
  type MonokReorderDetail,
  type MonokReorderListElement,
  type MonokScrollAreaElement,
  type MonokScrollSpyActiveChangeDetail,
  type MonokShortcutChordElement,
  type MonokScrollSpyElement,
  type MonokSearchClearDetail,
  type MonokSearchFieldElement,
  type MonokSearchSubmitDetail,
  type MonokSegmentGroupElement,
  type MonokSegmentGroupValueChangeDetail,
  type MonokShortcutChangeDetail,
  type MonokShortcutConflictDetail,
  type MonokShortcutRecorderElement,
  type MonokSliderElement,
  type MonokSlugPreviewElement,
  type MonokSplitButtonElement,
  type MonokSplitButtonOpenChangeDetail,
  type MonokSplitButtonPrimaryActionDetail,
  type MonokStepperNavChangeDetail,
  type MonokStepperNavElement,
  type MonokStepsBarElement,
  type MonokStepsProgressElement,
  type MonokStepsProgressStepChangeDetail,
  type MonokStickyHeaderElevatedDetail,
  type MonokStickyHeaderElement,
  type MonokStopwatchChangeDetail,
  type MonokStopwatchElement,
  type MonokStopwatchLap,
  type MonokSwitchElement,
  type MonokTabsElement,
  type MonokTagElement,
  type MonokTagInputChangeDetail,
  type MonokTagInputElement,
  type MonokTimeFieldChangeDetail,
  type MonokTimeFieldElement,
  type MonokTimelineElement,
  type MonokToolbarChangeDetail,
  type MonokToolbarElement,
  type MonokTooltipElement,
  type MonokVersionBadgeElement,
  type MonokWizardElement,
  type MonokWizardStepChangeDetail,
} from './index.js';

describe('@monok-ui/wc (non-destructive Light DOM)', () => {
  beforeEach(() => {
    registerMonokButton();
    registerMonokSwitch();
    registerMonokBadge();
    registerMonokCheckbox();
    registerMonokTabs();
    registerMonokAccordion();
    registerMonokDialog();
    registerMonokSlider();
    registerMonokTooltip();
    registerMonokRating();
    registerMonokProgress();
    registerMonokCountdown();
    registerMonokNumberInput();
    registerMonokAlertDialog();
    registerMonokCopyButton();
    registerMonokTag();
    registerMonokNoticeBar();
    registerMonokAvatarGroup();
    registerMonokCarousel();
    registerMonokTimeline();
    registerMonokCodeBlock();
    registerMonokPasswordInput();
    registerMonokEditable();
    registerMonokEmptyState();
    registerMonokLiveRegion();
    registerMonokScrollArea();
    registerMonokErrorSummary();
    registerMonokKbdShortcut();
    registerMonokWizard();
    registerMonokMetricTile();
    registerMonokStepsBar();
    registerMonokHistoryControls();
    registerMonokMeter();
    registerMonokToolbar();
    registerMonokBreadcrumbs();
    registerMonokTagInput();
    registerMonokFieldset();
    registerMonokReorderList();
    registerMonokReadMore();
    registerMonokPasswordStrength();
    registerMonokCallout();
    registerMonokTimeField();
    registerMonokSearchField();
    registerMonokColorSwatchPicker();
    registerMonokNavigationRail();
    registerMonokRangeSlider();
    registerMonokAngleSlider();
    registerMonokGridList();
    registerMonokStopwatch();
    registerMonokShortcutRecorder();
    registerMonokSplitButton();
    registerMonokCountdownButton();
    registerMonokDisclosureGroup();
    registerMonokInlineConfirm();
    document.body.innerHTML = '';
  });

  it('registers elements idempotently', () => {
    expect(customElements.get(MONOK_BUTTON_TAG)).toBeDefined();
    expect(customElements.get(MONOK_SWITCH_TAG)).toBeDefined();
    expect(customElements.get(MONOK_BADGE_TAG)).toBeDefined();
    expect(customElements.get(MONOK_CHECKBOX_TAG)).toBeDefined();
    expect(customElements.get(MONOK_TABS_TAG)).toBeDefined();
    expect(customElements.get(MONOK_ACCORDION_TAG)).toBeDefined();
    expect(customElements.get(MONOK_DIALOG_TAG)).toBeDefined();
    expect(customElements.get(MONOK_SLIDER_TAG)).toBeDefined();
    expect(customElements.get(MONOK_TOOLTIP_TAG)).toBeDefined();
    expect(customElements.get(MONOK_RATING_TAG)).toBeDefined();
    expect(customElements.get(MONOK_PROGRESS_TAG)).toBeDefined();
    expect(customElements.get(MONOK_COUNTDOWN_TAG)).toBeDefined();
    expect(customElements.get(MONOK_NUMBER_INPUT_TAG)).toBeDefined();
    expect(customElements.get(MONOK_ALERT_DIALOG_TAG)).toBeDefined();
    expect(customElements.get(MONOK_COPY_BUTTON_TAG)).toBeDefined();
    expect(customElements.get(MONOK_TAG_TAG)).toBeDefined();
    expect(customElements.get(MONOK_NOTICE_BAR_TAG)).toBeDefined();
    expect(customElements.get(MONOK_AVATAR_GROUP_TAG)).toBeDefined();
    expect(customElements.get(MONOK_CAROUSEL_TAG)).toBeDefined();
    expect(customElements.get(MONOK_STEPS_BAR_TAG)).toBeDefined();
    expect(customElements.get(MONOK_HISTORY_CONTROLS_TAG)).toBeDefined();
    expect(customElements.get(MONOK_METER_TAG)).toBeDefined();
    expect(customElements.get(MONOK_TOOLBAR_TAG)).toBeDefined();
    expect(customElements.get(MONOK_BREADCRUMBS_TAG)).toBeDefined();
    expect(customElements.get(MONOK_TAG_INPUT_TAG)).toBeDefined();
    expect(customElements.get(MONOK_TIMELINE_TAG)).toBeDefined();
    expect(customElements.get(MONOK_CODE_BLOCK_TAG)).toBeDefined();
    expect(customElements.get(MONOK_PASSWORD_INPUT_TAG)).toBeDefined();
    expect(customElements.get(MONOK_EDITABLE_TAG)).toBeDefined();
    expect(customElements.get(MONOK_EMPTY_STATE_TAG)).toBeDefined();
    expect(customElements.get(MONOK_LIVE_REGION_TAG)).toBeDefined();
    expect(customElements.get(MONOK_SCROLL_AREA_TAG)).toBeDefined();
    expect(customElements.get(MONOK_ERROR_SUMMARY_TAG)).toBeDefined();
    expect(customElements.get(MONOK_KBD_SHORTCUT_TAG)).toBeDefined();
    expect(customElements.get(MONOK_WIZARD_TAG)).toBeDefined();
    expect(customElements.get(MONOK_METRIC_TILE_TAG)).toBeDefined();
    expect(registerMonokButton()).toBe(false);
    expect(registerMonokSwitch()).toBe(false);
    expect(registerMonokBadge()).toBe(false);
    expect(registerMonokCheckbox()).toBe(false);
    expect(registerMonokTabs()).toBe(false);
    expect(registerMonokAccordion()).toBe(false);
    expect(registerMonokDialog()).toBe(false);
    expect(registerMonokSlider()).toBe(false);
    expect(registerMonokTooltip()).toBe(false);
    expect(registerMonokRating()).toBe(false);
    expect(registerMonokProgress()).toBe(false);
    expect(registerMonokCountdown()).toBe(false);
    expect(registerMonokNumberInput()).toBe(false);
    expect(registerMonokAlertDialog()).toBe(false);
    expect(registerMonokCopyButton()).toBe(false);
    expect(registerMonokTag()).toBe(false);
    expect(registerMonokNoticeBar()).toBe(false);
    expect(registerMonokAvatarGroup()).toBe(false);
    expect(registerMonokCarousel()).toBe(false);
    expect(registerMonokTimeline()).toBe(false);
    expect(registerMonokCodeBlock()).toBe(false);
    expect(registerMonokPasswordInput()).toBe(false);
    expect(registerMonokEditable()).toBe(false);
    expect(registerMonokEmptyState()).toBe(false);
    expect(registerMonokLiveRegion()).toBe(false);
    expect(registerMonokScrollArea()).toBe(false);
    expect(registerMonokErrorSummary()).toBe(false);
    expect(registerMonokKbdShortcut()).toBe(false);
    expect(registerMonokWizard()).toBe(false);
    expect(registerMonokMetricTile()).toBe(false);
    expect(registerMonokStepsBar()).toBe(false);
    expect(registerMonokHistoryControls()).toBe(false);
    expect(registerMonokMeter()).toBe(false);
    expect(registerMonokToolbar()).toBe(false);
  });

  it('preserves child DOM node identity inside mk-wc-button and dispatches mk-press', () => {
    const host = document.createElement(MONOK_BUTTON_TAG);
    const nativeBtn = document.createElement('button');
    const iconSpan = document.createElement('span');
    iconSpan.textContent = '★';
    const labelText = document.createTextNode('Save');
    nativeBtn.append(iconSpan, labelText);
    host.appendChild(nativeBtn);

    document.body.appendChild(host);

    // Non-destructive ownership invariant: exact same child nodes remain in place
    expect(host.firstChild).toBe(nativeBtn);
    expect(nativeBtn.childNodes[0]).toBe(iconSpan);
    expect(nativeBtn.childNodes[1]).toBe(labelText);
    expect(nativeBtn.getAttribute('data-scope')).toBe('button');
    expect(nativeBtn.getAttribute('data-pressed')).toBe('false');

    let presses = 0;
    host.addEventListener('mk-press', () => {
      presses += 1;
    });

    nativeBtn.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    expect(nativeBtn.getAttribute('data-pressed')).toBe('true');

    nativeBtn.click();
    expect(nativeBtn.getAttribute('data-pressed')).toBe('false');
    expect(presses).toBe(1);

    // Disabled guard blocks mk-press
    host.setAttribute('disabled', '');
    nativeBtn.click();
    expect(nativeBtn.getAttribute('data-disabled')).toBe('true');
    expect(presses).toBe(1);
  });

  it('enhances standalone mk-wc-button when no child <button> is present', () => {
    const host = document.createElement(MONOK_BUTTON_TAG);
    const label = document.createTextNode('Launch');
    host.appendChild(label);
    document.body.appendChild(host);

    expect(host.firstChild).toBe(label);
    expect(host.getAttribute('role')).toBe('button');
    expect(host.getAttribute('tabindex')).toBe('0');

    let presses = 0;
    host.addEventListener('mk-press', () => {
      presses += 1;
    });
    host.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(host.getAttribute('data-pressed')).toBe('true');
    host.dispatchEvent(new KeyboardEvent('keyup', { key: 'Enter', bubbles: true }));
    expect(host.getAttribute('data-pressed')).toBe('false');
    expect(presses).toBe(1);
  });

  it('handles uncontrolled keyboard toggle and aria-checked sync on mk-wc-switch', () => {
    const sw = document.createElement(MONOK_SWITCH_TAG) as MonokSwitchElement;
    const thumb = document.createElement('span');
    sw.appendChild(thumb);
    document.body.appendChild(sw);

    expect(sw.firstChild).toBe(thumb);
    expect(sw.getAttribute('role')).toBe('switch');
    expect(sw.getAttribute('aria-checked')).toBe('false');
    expect(sw.getAttribute('data-state')).toBe('unchecked');

    const observed: boolean[] = [];
    sw.addEventListener('mk-change', (ev) => {
      observed.push((ev as CustomEvent<{ checked: boolean }>).detail.checked);
    });

    sw.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
    expect(sw.checked).toBe(true);
    expect(sw.getAttribute('aria-checked')).toBe('true');
    expect(sw.getAttribute('data-state')).toBe('checked');

    sw.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(sw.checked).toBe(false);
    expect(sw.getAttribute('aria-checked')).toBe('false');
    expect(observed).toEqual([true, false]);
  });

  it('respects controlled checked prop and disabled guard on mk-wc-switch', () => {
    const sw = document.createElement(MONOK_SWITCH_TAG) as MonokSwitchElement;
    sw.setAttribute('checked', 'true');
    document.body.appendChild(sw);

    const observed: boolean[] = [];
    sw.addEventListener('mk-change', (ev) => {
      observed.push((ev as CustomEvent<{ checked: boolean }>).detail.checked);
    });

    // Controlled mode emits intent but does not self-mutate until host updates attribute
    sw.click();
    expect(observed).toEqual([false]);
    expect(sw.checked).toBe(true);
    expect(sw.getAttribute('aria-checked')).toBe('true');

    // Host commits updated controlled value
    sw.setAttribute('checked', 'false');
    expect(sw.checked).toBe(false);
    expect(sw.getAttribute('aria-checked')).toBe('false');

    // Disabled blocks toggles
    sw.setAttribute('disabled', '');
    sw.click();
    expect(observed).toEqual([false]);
    expect(sw.getAttribute('tabindex')).toBe('-1');
  });

  it('syncs tone to data-tone on mk-wc-badge without touching children', () => {
    const badge = document.createElement(MONOK_BADGE_TAG);
    const inner = document.createElement('strong');
    inner.textContent = 'Beta';
    badge.appendChild(inner);
    badge.setAttribute('tone', 'accent');
    document.body.appendChild(badge);

    expect(badge.firstChild).toBe(inner);
    expect(badge.getAttribute('data-scope')).toBe('badge');
    expect(badge.getAttribute('data-tone')).toBe('accent');

    badge.setAttribute('tone', 'success');
    expect(badge.getAttribute('data-tone')).toBe('success');
  });

  it('supports tri-state uncontrolled & controlled modes on mk-wc-checkbox without mutating children', () => {
    const cb = document.createElement(MONOK_CHECKBOX_TAG) as MonokCheckboxElement;
    cb.setAttribute('indeterminate', '');
    const indicator = document.createElement('span');
    indicator.setAttribute('data-part', 'indicator');
    indicator.textContent = '−';
    cb.appendChild(indicator);
    document.body.appendChild(cb);

    expect(cb.firstChild).toBe(indicator);
    expect(cb.getAttribute('role')).toBe('checkbox');
    expect(cb.getAttribute('aria-checked')).toBe('mixed');
    expect(cb.getAttribute('data-state')).toBe('indeterminate');
    expect(indicator.getAttribute('data-state')).toBe('indeterminate');

    const changes: MonokCheckboxState[] = [];
    cb.addEventListener('mk-change', (ev) => {
      changes.push((ev as CustomEvent<{ checked: MonokCheckboxState }>).detail.checked);
    });

    // Indeterminate -> checked -> unchecked
    cb.click();
    expect(cb.checked).toBe(true);
    expect(cb.getAttribute('aria-checked')).toBe('true');
    expect(cb.getAttribute('data-state')).toBe('checked');
    expect(indicator.getAttribute('data-state')).toBe('checked');

    cb.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
    expect(cb.checked).toBe(false);
    expect(cb.getAttribute('aria-checked')).toBe('false');
    expect(changes).toEqual([true, false]);

    // Controlled mode emits intent without mutating host-owned state
    cb.setAttribute('checked', 'true');
    cb.click();
    expect(cb.checked).toBe(true);
    expect(cb.getAttribute('aria-checked')).toBe('true');
    expect(changes).toEqual([true, false, false]);

    cb.setAttribute('checked', 'false');
    expect(cb.checked).toBe(false);

    // Disabled guard blocks toggle
    cb.setAttribute('disabled', '');
    cb.click();
    expect(cb.getAttribute('tabindex')).toBe('-1');
    expect(changes).toEqual([true, false, false]);
  });

  it('enhances mk-wc-tabs with roving focus, orientation, manual mode, and preserved nodes', () => {
    const tabs = document.createElement(MONOK_TABS_TAG) as MonokTabsElement;
    tabs.setAttribute('default-value', 'a');

    const list = document.createElement('div');
    list.setAttribute('data-part', 'list');

    const tabA = document.createElement('button');
    tabA.id = 'tab-a';
    tabA.setAttribute('data-part', 'trigger');
    tabA.setAttribute('data-value', 'a');
    tabA.textContent = 'A';

    const tabB = document.createElement('button');
    tabB.id = 'tab-b';
    tabB.setAttribute('data-part', 'trigger');
    tabB.setAttribute('data-value', 'b');
    tabB.setAttribute('disabled', '');
    tabB.textContent = 'B';

    const tabC = document.createElement('button');
    tabC.id = 'tab-c';
    tabC.setAttribute('data-part', 'trigger');
    tabC.setAttribute('data-value', 'c');
    tabC.textContent = 'C';

    list.append(tabA, tabB, tabC);

    const panelA = document.createElement('div');
    panelA.id = 'panel-a';
    panelA.setAttribute('data-part', 'panel');
    panelA.setAttribute('data-value', 'a');
    panelA.textContent = 'Panel A';

    const panelC = document.createElement('div');
    panelC.id = 'panel-c';
    panelC.setAttribute('data-part', 'panel');
    panelC.setAttribute('data-value', 'c');
    panelC.textContent = 'Panel C';

    tabs.append(list, panelA, panelC);
    document.body.appendChild(tabs);

    // Child DOM identity preserved + aria wiring only where IDs exist
    expect(tabs.children[0]).toBe(list);
    expect(list.children[0]).toBe(tabA);
    expect(tabA.getAttribute('aria-controls')).toBe('panel-a');
    expect(panelA.getAttribute('aria-labelledby')).toBe('tab-a');
    expect(panelA.hidden).toBe(false);
    expect(panelC.hidden).toBe(true);

    const changes: string[] = [];
    tabs.addEventListener('mk-change', (ev) => {
      changes.push((ev as CustomEvent<{ value: string }>).detail.value);
    });

    // Disabled tab click ignored
    tabB.click();
    expect(tabs.value).toBe('a');
    expect(changes).toEqual([]);

    // ArrowRight skips disabled tab B and activates C in automatic mode
    tabA.focus();
    tabA.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(document.activeElement).toBe(tabC);
    expect(tabs.value).toBe('c');
    expect(panelA.hidden).toBe(true);
    expect(panelC.hidden).toBe(false);
    expect(changes).toEqual(['c']);

    // Vertical + manual mode moves focus without selecting until Enter
    tabs.setAttribute('orientation', 'vertical');
    tabs.setAttribute('activation-mode', 'manual');
    tabC.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));
    expect(document.activeElement).toBe(tabA);
    expect(tabs.value).toBe('c');
    tabA.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(tabs.value).toBe('a');
    expect(changes).toEqual(['c', 'a']);

    // Controlled value blocks self-mutation until host updates attribute
    tabs.setAttribute('value', 'a');
    tabC.click();
    expect(tabs.value).toBe('a');
    expect(panelA.hidden).toBe(false);
    expect(changes).toEqual(['c', 'a', 'c']);
    tabs.setAttribute('value', 'c');
    expect(panelC.hidden).toBe(false);
  });

  it('enhances mk-wc-accordion with single/multiple, collapsible guard, and keyboard nav', () => {
    const acc = document.createElement(MONOK_ACCORDION_TAG) as MonokAccordionElement;
    acc.setAttribute('default-value', 'one');
    acc.setAttribute('collapsible', 'false');

    const makeItem = (value: string, disabled = false) => {
      const item = document.createElement('div');
      item.setAttribute('data-part', 'item');
      item.setAttribute('data-value', value);
      if (disabled) item.setAttribute('disabled', '');

      const trigger = document.createElement('button');
      trigger.id = `acc-t-${value}`;
      trigger.setAttribute('data-part', 'trigger');
      trigger.textContent = value;

      const content = document.createElement('div');
      content.id = `acc-c-${value}`;
      content.setAttribute('data-part', 'content');
      content.textContent = `Body ${value}`;

      item.append(trigger, content);
      return { item, trigger, content };
    };

    const one = makeItem('one');
    const two = makeItem('two', true);
    const three = makeItem('three');
    acc.append(one.item, two.item, three.item);
    document.body.appendChild(acc);

    expect(acc.children[0]).toBe(one.item);
    expect(one.trigger.getAttribute('aria-expanded')).toBe('true');
    expect(one.trigger.getAttribute('aria-controls')).toBe('acc-c-one');
    expect(one.content.hidden).toBe(false);
    expect(three.content.hidden).toBe(true);

    const changes: string[][] = [];
    acc.addEventListener('mk-change', (ev) => {
      changes.push((ev as CustomEvent<{ value: string[] }>).detail.value);
    });

    // collapsible=false prevents closing the only open item
    one.trigger.click();
    expect(acc.value).toEqual(['one']);
    expect(changes).toEqual([]);

    // Disabled item ignored
    two.trigger.click();
    expect(acc.value).toEqual(['one']);

    // ArrowDown skips disabled item and focuses three
    one.trigger.focus();
    one.trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    expect(document.activeElement).toBe(three.trigger);

    // Clicking three replaces one in single mode
    three.trigger.click();
    expect(acc.value).toEqual(['three']);
    expect(one.content.hidden).toBe(true);
    expect(three.content.hidden).toBe(false);

    // Multiple mode opens both items
    acc.setAttribute('multiple', '');
    one.trigger.click();
    expect(acc.value).toEqual(['three', 'one']);
    expect(one.content.hidden).toBe(false);
    expect(three.content.hidden).toBe(false);

    // Controlled mode emits intent without self-mutation
    acc.setAttribute('value', 'one');
    three.trigger.click();
    expect(acc.value).toEqual(['one']);
    expect(changes[changes.length - 1]).toEqual(['one', 'three']);
  });

  it('handles open attr, backdrop click, Escape close, and focus restore on mk-wc-dialog', () => {
    const opener = document.createElement('button');
    opener.textContent = 'Open';
    document.body.appendChild(opener);
    opener.focus();

    const dialog = document.createElement(MONOK_DIALOG_TAG) as MonokDialogElement;
    const backdrop = document.createElement('div');
    backdrop.setAttribute('data-part', 'backdrop');
    const content = document.createElement('div');
    content.setAttribute('data-part', 'content');
    const closeBtn = document.createElement('button');
    closeBtn.setAttribute('data-part', 'close-trigger');
    closeBtn.textContent = 'Close';
    content.appendChild(closeBtn);
    backdrop.appendChild(content);
    dialog.appendChild(backdrop);
    document.body.appendChild(dialog);

    // Non-destructive child ownership and closed initial state
    expect(dialog.firstChild).toBe(backdrop);
    expect(backdrop.firstChild).toBe(content);
    expect(backdrop.hidden).toBe(true);
    expect(content.getAttribute('role')).toBe('dialog');
    expect(content.getAttribute('aria-modal')).toBe('true');

    const events: Array<{ open: boolean; reason?: string }> = [];
    dialog.addEventListener('mk-open-change', (ev) => {
      events.push((ev as CustomEvent<{ open: boolean; reason?: string }>).detail);
    });

    // Open moves focus into content
    dialog.showModal();
    expect(dialog.open).toBe(true);
    expect(backdrop.hidden).toBe(false);
    expect(document.activeElement).toBe(content);

    // Escape closes and restores focus to opener
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(dialog.open).toBe(false);
    expect(backdrop.hidden).toBe(true);
    expect(document.activeElement).toBe(opener);

    // Backdrop click closes when close-on-backdrop is enabled, blocked when false
    dialog.setAttribute('close-on-backdrop', 'false');
    dialog.setAttribute('open', '');
    backdrop.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(dialog.open).toBe(true);

    dialog.setAttribute('close-on-backdrop', 'true');
    backdrop.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(dialog.open).toBe(false);
    expect(document.activeElement).toBe(opener);

    // Close trigger closes cleanly
    dialog.setAttribute('open', '');
    closeBtn.click();
    expect(dialog.open).toBe(false);
    expect(events.map((e) => e.reason)).toEqual([
      'programmatic',
      'escape',
      undefined,
      'backdrop',
      undefined,
      'trigger',
    ]);
  });

  it('supports keyboard navigation, snapping, and ARIA sync on mk-wc-slider', () => {
    const slider = document.createElement(MONOK_SLIDER_TAG) as MonokSliderElement;
    slider.setAttribute('min', '0');
    slider.setAttribute('max', '100');
    slider.setAttribute('step', '5');
    slider.setAttribute('default-value', '50');
    slider.setAttribute('label', 'Volume');

    const track = document.createElement('div');
    track.setAttribute('data-part', 'track');
    const range = document.createElement('div');
    range.setAttribute('data-part', 'range');
    const thumb = document.createElement('span');
    thumb.setAttribute('data-part', 'thumb');
    track.append(range, thumb);
    slider.appendChild(track);
    document.body.appendChild(slider);

    expect(slider.firstChild).toBe(track);
    expect(thumb.getAttribute('role')).toBe('slider');
    expect(thumb.getAttribute('aria-valuemin')).toBe('0');
    expect(thumb.getAttribute('aria-valuemax')).toBe('100');
    expect(thumb.getAttribute('aria-valuenow')).toBe('50');
    expect(thumb.getAttribute('aria-label')).toBe('Volume');
    expect(range.style.width).toBe('50%');
    expect(thumb.style.left).toBe('50%');

    const values: number[] = [];
    slider.addEventListener('mk-change', (ev) => {
      values.push((ev as CustomEvent<{ value: number }>).detail.value);
    });

    thumb.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    thumb.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));
    thumb.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
    thumb.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    thumb.dispatchEvent(new KeyboardEvent('keydown', { key: 'PageUp', bubbles: true }));
    thumb.dispatchEvent(new KeyboardEvent('keydown', { key: 'PageDown', bubbles: true }));
    thumb.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
    thumb.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true }));

    expect(values).toEqual([55, 60, 55, 50, 100, 50, 100, 0]);
    expect(thumb.getAttribute('aria-valuenow')).toBe('0');

    // Controlled mode emits intent without mutating attribute
    slider.setAttribute('value', '20');
    thumb.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(slider.value).toBe(20);
    expect(values[values.length - 1]).toBe(25);
  });

  it('links aria-describedby and toggles on hover, focus, blur, and Escape for mk-wc-tooltip', () => {
    const tooltip = document.createElement(MONOK_TOOLTIP_TAG) as MonokTooltipElement;
    const trigger = document.createElement('button');
    trigger.setAttribute('data-part', 'trigger');
    trigger.setAttribute('aria-describedby', 'existing-hint');
    trigger.textContent = '?';
    const content = document.createElement('div');
    content.setAttribute('data-part', 'content');
    content.textContent = 'Helpful detail';
    tooltip.append(trigger, content);
    document.body.appendChild(tooltip);

    expect(tooltip.firstChild).toBe(trigger);
    expect(content.getAttribute('role')).toBe('tooltip');
    expect(content.id).toBeTruthy();
    expect(content.hidden).toBe(true);
    expect(trigger.getAttribute('aria-describedby')).toBe('existing-hint');

    // Hover opens and appends tooltip id while preserving existing aria-describedby
    tooltip.dispatchEvent(new Event('mouseenter'));
    expect(tooltip.open).toBe(true);
    expect(content.hidden).toBe(false);
    expect(trigger.getAttribute('aria-describedby')).toBe(`existing-hint ${content.id}`);

    // Escape closes and strips only tooltip id
    tooltip.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(tooltip.open).toBe(false);
    expect(content.hidden).toBe(true);
    expect(trigger.getAttribute('aria-describedby')).toBe('existing-hint');

    // Focus opens, blur outside closes
    trigger.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    expect(tooltip.open).toBe(true);
    trigger.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: document.body }));
    expect(tooltip.open).toBe(false);

    // Disabled blocks opening
    tooltip.setAttribute('disabled', '');
    tooltip.dispatchEvent(new Event('mouseenter'));
    expect(tooltip.open).toBe(false);
  });

  it('supports star click, arrow keys, max, and readOnly guard on mk-wc-rating', () => {
    const rating = document.createElement(MONOK_RATING_TAG) as MonokRatingElement;
    rating.setAttribute('max', '4');
    rating.setAttribute('default-value', '2');

    const stars: HTMLButtonElement[] = [];
    for (let i = 1; i <= 4; i++) {
      const btn = document.createElement('button');
      btn.setAttribute('data-part', 'star');
      btn.setAttribute('data-value', String(i));
      btn.textContent = '★';
      rating.appendChild(btn);
      stars.push(btn);
    }
    document.body.appendChild(rating);

    expect(rating.getAttribute('role')).toBe('radiogroup');
    expect(rating.firstChild).toBe(stars[0]);
    expect(stars[1]!.getAttribute('aria-checked')).toBe('true');
    expect(stars[1]!.getAttribute('data-filled')).toBe('true');
    expect(stars[2]!.getAttribute('data-filled')).toBe('false');
    expect(stars[0]!.getAttribute('aria-setsize')).toBe('4');

    const changes: number[] = [];
    rating.addEventListener('mk-change', (ev) => {
      changes.push((ev as CustomEvent<{ value: number }>).detail.value);
    });

    // Click selects star 3
    stars[2]!.click();
    expect(rating.value).toBe(3);
    expect(stars[2]!.getAttribute('aria-checked')).toBe('true');

    // ArrowRight moves to 4, clamped at max=4
    stars[2]!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(rating.value).toBe(4);
    expect(document.activeElement).toBe(stars[3]);
    stars[3]!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(rating.value).toBe(4);

    // Home jumps to 1, End jumps to 4
    stars[3]!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
    expect(rating.value).toBe(1);
    stars[0]!.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
    expect(rating.value).toBe(4);
    expect(changes).toEqual([3, 4, 1, 4]);

    // readOnly blocks clicks and key changes
    rating.setAttribute('readonly', '');
    expect(rating.getAttribute('aria-readonly')).toBe('true');
    stars[0]!.click();
    stars[0]!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
    expect(rating.value).toBe(4);
    expect(changes).toEqual([3, 4, 1, 4]);
  });

  it('syncs progressbar ARIA, bounds, and indeterminate state on mk-wc-progress', () => {
    const progress = document.createElement(MONOK_PROGRESS_TAG) as MonokProgressElement;
    progress.setAttribute('min', '10');
    progress.setAttribute('max', '60');
    progress.setAttribute('value', '35');
    progress.setAttribute('label', 'Upload progress');

    const track = document.createElement('div');
    track.setAttribute('data-part', 'track');
    const indicator = document.createElement('div');
    indicator.setAttribute('data-part', 'indicator');
    track.appendChild(indicator);
    progress.appendChild(track);
    document.body.appendChild(progress);

    expect(progress.firstChild).toBe(track);
    expect(progress.getAttribute('role')).toBe('progressbar');
    expect(progress.getAttribute('aria-valuemin')).toBe('10');
    expect(progress.getAttribute('aria-valuemax')).toBe('60');
    expect(progress.getAttribute('aria-valuenow')).toBe('35');
    expect(progress.getAttribute('aria-label')).toBe('Upload progress');
    expect(progress.getAttribute('data-state')).toBe('loading');
    expect(indicator.style.width).toBe('50%');

    // Values clamp and reach complete state
    progress.setAttribute('value', '999');
    expect(progress.value).toBe(60);
    expect(progress.getAttribute('aria-valuenow')).toBe('60');
    expect(progress.getAttribute('data-state')).toBe('complete');
    expect(indicator.style.width).toBe('100%');

    // Indeterminate removes aria-valuenow and clears indicator width
    progress.setAttribute('indeterminate', '');
    expect(progress.indeterminate).toBe(true);
    expect(progress.hasAttribute('aria-valuenow')).toBe(false);
    expect(progress.getAttribute('data-state')).toBe('indeterminate');
    expect(indicator.style.width).toBe('');
  });

  it('formats tabular timer output and supports start/pause/reset/step on mk-wc-countdown', () => {
    const countdown = document.createElement(MONOK_COUNTDOWN_TAG) as MonokCountdownElement;
    countdown.setAttribute('duration-ms', '65000');
    countdown.setAttribute('format', 'mm:ss');
    countdown.setAttribute('label', 'Session timer');

    const valueNode = document.createElement('span');
    valueNode.setAttribute('data-part', 'value');
    countdown.appendChild(valueNode);
    document.body.appendChild(countdown);

    expect(countdown.firstChild).toBe(valueNode);
    expect(countdown.getAttribute('role')).toBe('timer');
    expect(countdown.getAttribute('aria-label')).toBe('Session timer');
    expect(valueNode.style.fontVariantNumeric).toBe('tabular-nums');
    expect(valueNode.textContent).toBe('01:05');

    let finishedCount = 0;
    countdown.addEventListener('mk-finish', () => {
      finishedCount += 1;
    });

    // Paused countdown ignores step
    expect(countdown.step(5_000)).toBe(false);
    expect(countdown.remainingMs).toBe(65_000);

    expect(countdown.start()).toBe(true);
    expect(countdown.getAttribute('data-state')).toBe('running');
    expect(countdown.step(10_000)).toBe(true);
    expect(valueNode.textContent).toBe('00:55');

    expect(countdown.pause()).toBe(true);
    expect(countdown.getAttribute('data-state')).toBe('paused');
    expect(countdown.step(5_000)).toBe(false);
    expect(countdown.remainingMs).toBe(55_000);

    expect(countdown.start()).toBe(true);
    expect(countdown.step(60_000)).toBe(true);
    expect(countdown.remainingMs).toBe(0);
    expect(countdown.completed).toBe(true);
    expect(countdown.running).toBe(false);
    expect(valueNode.textContent).toBe('00:00');
    expect(finishedCount).toBe(1);

    countdown.reset(12_000);
    expect(countdown.remainingMs).toBe(12_000);
    expect(countdown.completed).toBe(false);
    expect(valueNode.textContent).toBe('00:12');
    countdown.pause();
  });

  it('supports spinbutton keys, Shift step, clamping, and disabled buttons on mk-wc-number-input', () => {
    const ni = document.createElement(MONOK_NUMBER_INPUT_TAG) as MonokNumberInputElement;
    ni.setAttribute('min', '0');
    ni.setAttribute('max', '20');
    ni.setAttribute('step', '1');
    ni.setAttribute('shift-step', '5');
    ni.setAttribute('default-value', '1');
    ni.setAttribute('label', 'Quantity');

    const decBtn = document.createElement('button');
    decBtn.setAttribute('data-part', 'decrement');
    decBtn.textContent = '-';
    const input = document.createElement('input');
    input.setAttribute('data-part', 'input');
    const incBtn = document.createElement('button');
    incBtn.setAttribute('data-part', 'increment');
    incBtn.textContent = '+';
    ni.append(decBtn, input, incBtn);
    document.body.appendChild(ni);

    expect(ni.children[1]).toBe(input);
    expect(input.getAttribute('role')).toBe('spinbutton');
    expect(input.getAttribute('aria-valuemin')).toBe('0');
    expect(input.getAttribute('aria-valuemax')).toBe('20');
    expect(input.getAttribute('aria-valuenow')).toBe('1');
    expect(input.getAttribute('aria-label')).toBe('Quantity');
    expect(decBtn.disabled).toBe(false);
    expect(incBtn.disabled).toBe(false);

    const changes: number[] = [];
    ni.addEventListener('mk-change', (ev) => {
      changes.push((ev as CustomEvent<{ value: number }>).detail.value);
    });

    // Decrement button hits min=0 and disables itself
    decBtn.click();
    expect(ni.value).toBe(0);
    expect(decBtn.disabled).toBe(true);
    expect(decBtn.getAttribute('aria-disabled')).toBe('true');

    // ArrowUp and Shift+ArrowUp
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));
    expect(ni.value).toBe(1);
    expect(decBtn.disabled).toBe(false);
    input.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowUp', shiftKey: true, bubbles: true })
    );
    expect(ni.value).toBe(6);

    // End jumps to max=20 and disables increment button
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
    expect(ni.value).toBe(20);
    expect(incBtn.disabled).toBe(true);

    // Shift+ArrowDown steps down by 5, Home jumps to min=0
    input.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowDown', shiftKey: true, bubbles: true })
    );
    expect(ni.value).toBe(15);
    expect(incBtn.disabled).toBe(false);
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
    expect(ni.value).toBe(0);

    // IME composing keydown is ignored
    input.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowUp', isComposing: true, bubbles: true })
    );
    expect(ni.value).toBe(0);
    expect(changes).toEqual([0, 1, 6, 20, 15, 0]);
  });

  it('locks backdrop and Escape by default and emits confirm/cancel on mk-wc-alert-dialog', () => {
    const opener = document.createElement('button');
    opener.textContent = 'Delete';
    document.body.appendChild(opener);
    opener.focus();

    const alertDialog = document.createElement(MONOK_ALERT_DIALOG_TAG) as MonokAlertDialogElement;
    const backdrop = document.createElement('div');
    backdrop.setAttribute('data-part', 'backdrop');
    const content = document.createElement('div');
    content.setAttribute('data-part', 'content');
    const cancelBtn = document.createElement('button');
    cancelBtn.setAttribute('data-part', 'cancel-trigger');
    cancelBtn.textContent = 'Cancel';
    const confirmBtn = document.createElement('button');
    confirmBtn.setAttribute('data-part', 'confirm-trigger');
    confirmBtn.textContent = 'Confirm';
    content.append(cancelBtn, confirmBtn);
    backdrop.appendChild(content);
    alertDialog.appendChild(backdrop);
    document.body.appendChild(alertDialog);

    expect(alertDialog.firstChild).toBe(backdrop);
    expect(content.getAttribute('role')).toBe('alertdialog');
    expect(content.getAttribute('aria-modal')).toBe('true');
    expect(backdrop.hidden).toBe(true);
    expect(alertDialog.closeOnBackdrop).toBe(false);
    expect(alertDialog.closeOnEscape).toBe(false);

    const actions: string[] = [];
    alertDialog.addEventListener('confirm', () => actions.push('confirm'));
    alertDialog.addEventListener('cancel', () => actions.push('cancel'));

    // Open focuses cancel-trigger by default
    alertDialog.showModal();
    expect(alertDialog.open).toBe(true);
    expect(backdrop.hidden).toBe(false);
    expect(document.activeElement).toBe(cancelBtn);

    // Locked backdrop click and Escape do NOT close by default
    backdrop.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(alertDialog.open).toBe(true);
    expect(actions).toEqual([]);

    // Confirm emits 'confirm', closes, and restores focus
    confirmBtn.click();
    expect(alertDialog.open).toBe(false);
    expect(document.activeElement).toBe(opener);
    expect(actions).toEqual(['confirm']);

    // Cancel emits 'cancel'
    alertDialog.showModal();
    cancelBtn.click();
    expect(alertDialog.open).toBe(false);
    expect(actions).toEqual(['confirm', 'cancel']);

    // Explicit close-on-escape unlocks Escape and emits cancel
    alertDialog.setAttribute('close-on-escape', '');
    alertDialog.showModal();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(alertDialog.open).toBe(false);
    expect(actions).toEqual(['confirm', 'cancel', 'cancel']);
  });

  it('guards clipboard, manages timed copied state, and emits copy on mk-wc-copy-button', async () => {
    vi.useFakeTimers();
    const originalClipboard = navigator.clipboard;
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });

    try {
      const copyHost = document.createElement(MONOK_COPY_BUTTON_TAG) as MonokCopyButtonElement;
      copyHost.setAttribute('value', 'pnpm add @monok-ui/wc');
      copyHost.setAttribute('timeout-ms', '500');
      copyHost.setAttribute('copied-label', 'Copied!');
      // Disconnected attribute mutation must not throw or stamp DOM state early
      expect(copyHost.hasAttribute('data-state')).toBe(false);

      const btn = document.createElement('button');
      const label = document.createElement('span');
      label.setAttribute('data-part', 'label');
      label.textContent = 'Copy';
      btn.appendChild(label);
      copyHost.appendChild(btn);
      document.body.appendChild(copyHost);

      expect(copyHost.firstChild).toBe(btn);
      expect(btn.firstChild).toBe(label);

      const details: Array<{ value: string; copied: boolean }> = [];
      copyHost.addEventListener('copy', (ev) => {
        details.push((ev as unknown as CustomEvent<{ value: string; copied: boolean }>).detail);
      });

      const ok = await copyHost.copy();
      expect(ok).toBe(true);
      expect(writeText).toHaveBeenCalledWith('pnpm add @monok-ui/wc');
      expect(copyHost.copied).toBe(true);
      expect(copyHost.getAttribute('data-state')).toBe('copied');
      expect(label.textContent).toBe('Copied!');
      expect(details).toEqual([{ value: 'pnpm add @monok-ui/wc', copied: true }]);

      vi.advanceTimersByTime(500);
      expect(copyHost.copied).toBe(false);
      expect(copyHost.getAttribute('data-state')).toBe('idle');
      expect(label.textContent).toBe('Copy');
    } finally {
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: originalClipboard,
      });
      vi.useRealTimers();
    }
  });

  it('emits remove without destroying host-owned nodes on mk-wc-tag', () => {
    const tag = document.createElement(MONOK_TAG_TAG) as MonokTagElement;
    tag.setAttribute('value', 'beta');
    tag.setAttribute('tone', 'accent');
    expect(tag.hasAttribute('data-tone')).toBe(false);

    const text = document.createElement('span');
    text.textContent = 'Beta';
    const removeBtn = document.createElement('button');
    removeBtn.setAttribute('data-part', 'remove');
    removeBtn.textContent = '×';
    tag.append(text, removeBtn);
    document.body.appendChild(tag);

    expect(tag.firstChild).toBe(text);
    expect(tag.getAttribute('data-tone')).toBe('accent');
    expect(removeBtn.hidden).toBe(true);

    const removed: string[] = [];
    tag.addEventListener('remove', (ev) => {
      removed.push((ev as CustomEvent<{ value: string }>).detail.value);
    });

    tag.setAttribute('removable', '');
    expect(removeBtn.hidden).toBe(false);
    removeBtn.click();
    expect(removed).toEqual(['beta']);
    expect(tag.isConnected).toBe(true);

    tag.setAttribute('disabled', '');
    removeBtn.click();
    expect(removed).toEqual(['beta']);
  });

  it('syncs tone/closable state and hides non-destructively on mk-wc-notice-bar', () => {
    const bar = document.createElement(MONOK_NOTICE_BAR_TAG) as MonokNoticeBarElement;
    bar.setAttribute('tone', 'warning');
    bar.setAttribute('closable', '');
    expect(bar.hasAttribute('data-tone')).toBe(false);

    const msg = document.createElement('span');
    msg.textContent = 'Maintenance tonight';
    const closeBtn = document.createElement('button');
    closeBtn.setAttribute('data-part', 'close-trigger');
    closeBtn.textContent = '×';
    bar.append(msg, closeBtn);
    document.body.appendChild(bar);

    expect(bar.firstChild).toBe(msg);
    expect(bar.getAttribute('data-tone')).toBe('warning');
    expect(bar.getAttribute('role')).toBe('alert');
    expect(closeBtn.hidden).toBe(false);

    const tones: string[] = [];
    bar.addEventListener('close', (ev) => {
      tones.push((ev as CustomEvent<{ tone: string }>).detail.tone);
    });

    closeBtn.click();
    expect(bar.dismissed).toBe(true);
    expect(bar.hidden).toBe(true);
    expect(bar.isConnected).toBe(true);
    expect(tones).toEqual(['warning']);

    bar.show();
    expect(bar.dismissed).toBe(false);
    expect(bar.hidden).toBe(false);
  });

  it('truncates non-destructively and updates overflow badge count on mk-wc-avatar-group', () => {
    const group = document.createElement(MONOK_AVATAR_GROUP_TAG) as MonokAvatarGroupElement;
    group.setAttribute('max', '2');
    expect(group.hasAttribute('data-overflow-count')).toBe(false);

    const items = ['AL', 'BM', 'CH', 'DV'].map((initials) => {
      const span = document.createElement('span');
      span.setAttribute('data-part', 'item');
      span.textContent = initials;
      return span;
    });
    group.append(...items);
    document.body.appendChild(group);

    // Exact child DOM identity preserved; excess nodes hidden rather than removed
    expect(group.children[0]).toBe(items[0]);
    expect(group.children[1]).toBe(items[1]);
    expect(group.children[2]).toBe(items[2]);
    expect(group.children[3]).toBe(items[3]);
    expect(items[0]!.hidden).toBe(false);
    expect(items[1]!.hidden).toBe(false);
    expect(items[2]!.hidden).toBe(true);
    expect(items[3]!.hidden).toBe(true);
    expect(group.overflowCount).toBe(2);
    expect(group.getAttribute('data-overflow-count')).toBe('2');

    const overflowBadge = group.querySelector('[data-mk-generated-overflow="true"]');
    expect(overflowBadge?.textContent).toBe('+2');

    // Increasing max reveals hidden nodes and removes generated overflow badge
    group.setAttribute('max', '5');
    expect(items[2]!.hidden).toBe(false);
    expect(items[3]!.hidden).toBe(false);
    expect(group.overflowCount).toBe(0);
    expect(group.querySelector('[data-mk-generated-overflow="true"]')).toBeNull();
  });

  it('guards disconnected attributeChangedCallback on all Wave 14 WC elements', () => {
    const carousel = document.createElement(MONOK_CAROUSEL_TAG) as MonokCarouselElement;
    carousel.setAttribute('index', '1');
    carousel.setAttribute('loop', '');
    expect(carousel.hasAttribute('data-index')).toBe(false);

    const timeline = document.createElement(MONOK_TIMELINE_TAG) as MonokTimelineElement;
    timeline.setAttribute('orientation', 'horizontal');
    timeline.setAttribute('reverse', '');
    expect(timeline.hasAttribute('role')).toBe(false);

    const codeBlock = document.createElement(MONOK_CODE_BLOCK_TAG) as MonokCodeBlockElement;
    codeBlock.setAttribute('wrap', '');
    expect(codeBlock.hasAttribute('data-wrap')).toBe(false);

    const pw = document.createElement(MONOK_PASSWORD_INPUT_TAG) as MonokPasswordInputElement;
    pw.setAttribute('visible', '');
    expect(pw.hasAttribute('data-visible')).toBe(false);
  });

  it('supports prev/next, dots, loop, and RTL-aware keyboard nav on mk-wc-carousel', () => {
    const wrapper = document.createElement('div');
    wrapper.setAttribute('dir', 'ltr');

    const carousel = document.createElement(MONOK_CAROUSEL_TAG) as MonokCarouselElement;
    carousel.setAttribute('index', '0');

    const slides = ['One', 'Two', 'Three'].map((label) => {
      const el = document.createElement('div');
      el.setAttribute('data-part', 'slide');
      el.textContent = label;
      return el;
    });
    const prevBtn = document.createElement('button');
    prevBtn.setAttribute('data-part', 'prev');
    const nextBtn = document.createElement('button');
    nextBtn.setAttribute('data-part', 'next');
    const dots = [0, 1, 2].map(() => {
      const d = document.createElement('button');
      d.setAttribute('data-part', 'dot');
      return d;
    });
    carousel.append(...slides, prevBtn, nextBtn, ...dots);
    wrapper.appendChild(carousel);
    document.body.appendChild(wrapper);

    expect(slides[0]!.hidden).toBe(false);
    expect(slides[1]!.hidden).toBe(true);
    expect(prevBtn.disabled).toBe(true);
    expect(nextBtn.disabled).toBe(false);
    expect(dots[0]!.getAttribute('aria-current')).toBe('true');

    const events: number[] = [];
    carousel.addEventListener('change', (ev) => {
      events.push((ev as CustomEvent<MonokCarouselChangeDetail>).detail.index);
    });

    // Click next & dot
    nextBtn.click();
    expect(carousel.index).toBe(1);
    expect(slides[1]!.hidden).toBe(false);
    expect(prevBtn.disabled).toBe(false);
    dots[2]!.click();
    expect(carousel.index).toBe(2);
    expect(nextBtn.disabled).toBe(true);

    // Enable loop and wrap forward via LTR ArrowRight
    carousel.setAttribute('loop', '');
    expect(nextBtn.disabled).toBe(false);
    carousel.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(carousel.index).toBe(0);

    // Switch ancestor dir="rtl": ArrowLeft advances, ArrowRight goes back
    wrapper.setAttribute('dir', 'rtl');
    carousel.refresh();
    expect(carousel.getAttribute('data-dir')).toBe('rtl');
    carousel.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
    expect(carousel.index).toBe(1);
    carousel.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(carousel.index).toBe(0);

    expect(events).toEqual([1, 2, 0, 1, 0]);
    // Exact slide DOM identity preserved
    expect(carousel.querySelectorAll('[data-part="slide"]')[0]).toBe(slides[0]);
    expect(carousel.querySelectorAll('[data-part="slide"]')[2]).toBe(slides[2]);
  });

  it('wires list/listitem ARIA, data-status, and CSS order reverse without reordering DOM on mk-wc-timeline', () => {
    const timeline = document.createElement(MONOK_TIMELINE_TAG) as MonokTimelineElement;
    timeline.setAttribute('orientation', 'horizontal');

    const a = document.createElement('div');
    a.setAttribute('data-part', 'item');
    a.setAttribute('status', 'complete');
    const b = document.createElement('div');
    b.setAttribute('data-part', 'item');
    b.setAttribute('data-status', 'active');
    const c = document.createElement('div');
    c.setAttribute('data-part', 'item');

    timeline.append(a, b, c);
    document.body.appendChild(timeline);

    expect(timeline.getAttribute('role')).toBe('list');
    expect(timeline.getAttribute('data-orientation')).toBe('horizontal');
    expect(a.getAttribute('role')).toBe('listitem');
    expect(a.getAttribute('data-status')).toBe('complete');
    expect(b.getAttribute('data-status')).toBe('active');
    expect(b.getAttribute('aria-current')).toBe('step');
    expect(c.getAttribute('data-status')).toBe('pending');
    expect(a.style.order).toBe('');

    timeline.setAttribute('reverse', '');
    expect(a.style.order).toBe('2');
    expect(b.style.order).toBe('1');
    expect(c.style.order).toBe('0');
    // DOM order strictly untouched
    expect(timeline.children[0]).toBe(a);
    expect(timeline.children[1]).toBe(b);
    expect(timeline.children[2]).toBe(c);
  });

  it('reads value/code textContent, copies via clipboard or execCommand fallback, and toggles wrap on mk-wc-code-block', async () => {
    vi.useFakeTimers();
    const origClipboard = navigator.clipboard;
    const origExecCommand = document.execCommand;
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });

    try {
      const block = document.createElement(MONOK_CODE_BLOCK_TAG) as MonokCodeBlockElement;
      block.setAttribute('timeout-ms', '500');
      block.setAttribute('copied-label', 'Copied!');
      const code = document.createElement('code');
      code.setAttribute('data-part', 'code');
      code.textContent = 'pnpm test';
      const copyBtn = document.createElement('button');
      copyBtn.setAttribute('data-part', 'copy');
      copyBtn.textContent = 'Copy';
      const wrapBtn = document.createElement('button');
      wrapBtn.setAttribute('data-part', 'wrap-toggle');
      wrapBtn.textContent = 'Wrap';
      block.append(copyBtn, wrapBtn, code);
      document.body.appendChild(block);

      const events: MonokCodeBlockCopyDetail[] = [];
      block.addEventListener('copy', (ev) => {
        events.push((ev as unknown as CustomEvent<MonokCodeBlockCopyDetail>).detail);
      });

      const ok = await block.copy();
      expect(ok).toBe(true);
      expect(writeText).toHaveBeenCalledWith('pnpm test');
      expect(block.copied).toBe(true);
      expect(copyBtn.textContent).toBe('Copied!');
      expect(events).toEqual([{ value: 'pnpm test', copied: true }]);

      vi.advanceTimersByTime(500);
      expect(block.copied).toBe(false);
      expect(copyBtn.textContent).toBe('Copy');

      // Explicit value attribute overrides code textContent & falls back to execCommand
      writeText.mockRejectedValueOnce(new Error('denied'));
      const execMock = vi.fn().mockReturnValue(true);
      Object.defineProperty(document, 'execCommand', {
        configurable: true,
        value: execMock,
      });
      block.setAttribute('value', 'pnpm build');
      const fallbackOk = await block.copy();
      expect(fallbackOk).toBe(true);
      expect(execMock).toHaveBeenCalledWith('copy');
      expect(events[1]).toEqual({ value: 'pnpm build', copied: true });

      // Wrap toggle syncs data-wrap and aria-pressed
      expect(block.getAttribute('data-wrap')).toBe('false');
      wrapBtn.click();
      expect(block.getAttribute('data-wrap')).toBe('true');
      expect(code.getAttribute('data-wrap')).toBe('true');
      expect(wrapBtn.getAttribute('aria-pressed')).toBe('true');
      expect(block.querySelector('[data-part="code"]')).toBe(code);
    } finally {
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: origClipboard,
      });
      Object.defineProperty(document, 'execCommand', {
        configurable: true,
        value: origExecCommand,
      });
      vi.useRealTimers();
    }
  });

  it('links input & toggle, flips password/text, syncs aria-pressed, and guards disabled on mk-wc-password-input', () => {
    const pw = document.createElement(MONOK_PASSWORD_INPUT_TAG) as MonokPasswordInputElement;
    const input = document.createElement('input');
    input.id = 'secret-pw';
    input.type = 'password';
    input.value = 'hunter2';
    input.setAttribute('data-part', 'input');
    const toggle = document.createElement('button');
    toggle.setAttribute('data-part', 'toggle');
    toggle.textContent = 'Show';
    pw.append(input, toggle);
    document.body.appendChild(pw);

    expect(pw.children[0]).toBe(input);
    expect(pw.children[1]).toBe(toggle);
    expect(toggle.getAttribute('aria-controls')).toBe('secret-pw');
    expect(toggle.getAttribute('aria-pressed')).toBe('false');
    expect(pw.getAttribute('data-visible')).toBe('false');
    expect(input.type).toBe('password');

    const seen: boolean[] = [];
    pw.addEventListener('visibilitychange', (ev) => {
      seen.push((ev as CustomEvent<MonokPasswordVisibilityDetail>).detail.visible);
    });

    toggle.click();
    expect(input.type).toBe('text');
    expect(pw.getAttribute('data-visible')).toBe('true');
    expect(toggle.getAttribute('aria-pressed')).toBe('true');
    expect(input.value).toBe('hunter2');

    toggle.click();
    expect(input.type).toBe('password');
    expect(pw.getAttribute('data-visible')).toBe('false');
    expect(toggle.getAttribute('aria-pressed')).toBe('false');
    expect(seen).toEqual([true, false]);

    pw.setAttribute('disabled', '');
    toggle.click();
    expect(pw.visible).toBe(false);
    expect(toggle.disabled).toBe(true);
    expect(input.disabled).toBe(true);
    expect(seen).toEqual([true, false]);
  });

  it('guards disconnected attributeChangedCallback on all Wave 15 WC elements', () => {
    const editable = document.createElement(MONOK_EDITABLE_TAG) as MonokEditableElement;
    editable.setAttribute('default-value', 'Draft');
    editable.setAttribute('disabled', '');
    expect(editable.hasAttribute('data-state')).toBe(false);

    const empty = document.createElement(MONOK_EMPTY_STATE_TAG) as MonokEmptyStateElement;
    empty.setAttribute('layout', 'compact');
    expect(empty.hasAttribute('role')).toBe(false);

    const live = document.createElement(MONOK_LIVE_REGION_TAG) as MonokLiveRegionElement;
    live.setAttribute('politeness', 'assertive');
    expect(live.hasAttribute('aria-live')).toBe(false);

    const scrollArea = document.createElement(MONOK_SCROLL_AREA_TAG) as MonokScrollAreaElement;
    scrollArea.setAttribute('orientation', 'horizontal');
    expect(scrollArea.hasAttribute('data-orientation')).toBe(false);
  });

  it('supports preview-to-input, IME-safe Enter commit, Escape revert, and focus restore on mk-wc-editable', () => {
    const editable = document.createElement(MONOK_EDITABLE_TAG) as MonokEditableElement;
    editable.setAttribute('default-value', 'Initial');
    editable.setAttribute('trim-on-commit', '');

    const preview = document.createElement('button');
    preview.setAttribute('data-part', 'preview');
    const input = document.createElement('input');
    input.setAttribute('data-part', 'input');
    editable.append(preview, input);
    document.body.appendChild(editable);

    expect(editable.children[0]).toBe(preview);
    expect(editable.children[1]).toBe(input);
    expect(preview.hidden).toBe(false);
    expect(input.hidden).toBe(true);
    expect(preview.textContent).toBe('Initial');

    const committed: string[] = [];
    const cancelled: string[] = [];
    editable.addEventListener('commit', (ev) => {
      committed.push((ev as CustomEvent<MonokEditableCommitDetail>).detail.value);
    });
    editable.addEventListener('cancel', (ev) => {
      cancelled.push((ev as CustomEvent<MonokEditableCancelDetail>).detail.previousValue);
    });

    // Click enters edit mode and focuses input
    preview.click();
    expect(editable.editing).toBe(true);
    expect(preview.hidden).toBe(true);
    expect(input.hidden).toBe(false);
    expect(document.activeElement).toBe(input);

    // IME composing Enter/Escape must be ignored
    input.value = '  Renamed  ';
    input.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', isComposing: true, bubbles: true })
    );
    expect(editable.editing).toBe(true);
    input.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', keyCode: 229, bubbles: true })
    );
    expect(editable.editing).toBe(true);

    // Enter commits trimmed value and restores focus to preview
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(editable.editing).toBe(false);
    expect(editable.value).toBe('Renamed');
    expect(preview.textContent).toBe('Renamed');
    expect(document.activeElement).toBe(preview);
    expect(committed).toEqual(['Renamed']);

    // Escape reverts draft and restores focus to preview
    preview.click();
    input.value = 'Discarded';
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(editable.editing).toBe(false);
    expect(editable.value).toBe('Renamed');
    expect(input.value).toBe('Renamed');
    expect(document.activeElement).toBe(preview);
    expect(cancelled).toEqual(['Renamed']);

    // Controlled mode emits commit intent without mutating host value attr
    editable.setAttribute('value', 'Host');
    preview.click();
    input.value = 'Proposed';
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(editable.value).toBe('Host');
    expect(committed).toEqual(['Renamed', 'Proposed']);
  });

  it('sets non-destructive status ARIA and syncs data-layout on mk-wc-empty-state', () => {
    const empty = document.createElement(MONOK_EMPTY_STATE_TAG) as MonokEmptyStateElement;
    empty.setAttribute('layout', 'horizontal');
    const title = document.createElement('h3');
    title.textContent = 'No records';
    empty.appendChild(title);
    document.body.appendChild(empty);

    expect(empty.firstChild).toBe(title);
    expect(empty.getAttribute('role')).toBe('status');
    expect(empty.getAttribute('aria-live')).toBe('polite');
    expect(empty.getAttribute('data-layout')).toBe('horizontal');

    empty.setAttribute('layout', 'compact');
    expect(empty.getAttribute('data-layout')).toBe('compact');
  });

  it('toggles trailing ZWSP on repeated messages and emits announce on mk-wc-live-region', () => {
    const live = document.createElement(MONOK_LIVE_REGION_TAG) as MonokLiveRegionElement;
    live.setAttribute('politeness', 'polite');
    document.body.appendChild(live);

    expect(live.getAttribute('role')).toBe('status');
    expect(live.getAttribute('aria-live')).toBe('polite');

    const details: MonokLiveRegionAnnounceDetail[] = [];
    live.addEventListener('announce', (ev) => {
      details.push((ev as CustomEvent<MonokLiveRegionAnnounceDetail>).detail);
    });

    const first = live.announce('Saved');
    const second = live.announce('Saved');
    const third = live.announce('Saved');
    const different = live.announce('Deleted', 'assertive');

    expect(first).toBe('Saved');
    expect(second).toBe('Saved\u200B');
    expect(third).toBe('Saved');
    expect(different).toBe('Deleted');
    expect(live.textContent).toBe('Deleted');
    expect(live.getAttribute('aria-live')).toBe('assertive');
    expect(details.map((d) => d.toggled)).toEqual([false, true, false, false]);

    live.setAttribute('politeness', 'assertive');
    expect(live.getAttribute('role')).toBe('alert');
    live.clear();
    expect(live.textContent).toBe('');
  });

  it('ensures viewport tabindex and updates --mk-scroll-progress on mk-wc-scroll-area', () => {
    const area = document.createElement(MONOK_SCROLL_AREA_TAG) as MonokScrollAreaElement;
    area.setAttribute('label', 'Release notes');
    const viewport = document.createElement('div');
    viewport.setAttribute('data-part', 'viewport');
    const item = document.createElement('p');
    item.textContent = 'Item';
    viewport.appendChild(item);
    area.appendChild(viewport);

    Object.defineProperty(viewport, 'scrollHeight', { configurable: true, value: 500 });
    Object.defineProperty(viewport, 'clientHeight', { configurable: true, value: 100 });
    let scrollTop = 0;
    Object.defineProperty(viewport, 'scrollTop', {
      configurable: true,
      get: () => scrollTop,
      set: (v: number) => {
        scrollTop = v;
      },
    });

    document.body.appendChild(area);

    expect(area.firstChild).toBe(viewport);
    expect(viewport.firstChild).toBe(item);
    expect(viewport.getAttribute('tabindex')).toBe('0');
    expect(viewport.getAttribute('role')).toBe('region');
    expect(viewport.getAttribute('aria-label')).toBe('Release notes');
    expect(area.getAttribute('data-scrollable')).toBe('true');
    expect(area.style.getPropertyValue('--mk-scroll-progress')).toBe('0');

    scrollTop = 200;
    viewport.dispatchEvent(new Event('scroll'));
    expect(area.style.getPropertyValue('--mk-scroll-progress')).toBe('0.5');

    scrollTop = 400;
    viewport.dispatchEvent(new Event('scroll'));
    expect(area.style.getPropertyValue('--mk-scroll-progress')).toBe('1');
  });

  it('guards disconnected attributeChangedCallback on all Wave 20 WC elements', () => {
    const summary = document.createElement(MONOK_ERROR_SUMMARY_TAG) as MonokErrorSummaryElement;
    summary.setAttribute('label', 'Form errors');
    expect(summary.hasAttribute('role')).toBe(false);
    expect(summary.hasAttribute('tabindex')).toBe(false);

    const kbd = document.createElement(MONOK_KBD_SHORTCUT_TAG) as MonokKbdShortcutElement;
    kbd.setAttribute('hotkey', 'Mod+Shift+K');
    kbd.setAttribute('platform', 'mac');
    expect(kbd.hasAttribute('data-platform')).toBe(false);
    expect(kbd.textContent).toBe('');

    const wizard = document.createElement(MONOK_WIZARD_TAG) as MonokWizardElement;
    wizard.setAttribute('step', '1');
    wizard.setAttribute('linear', '');
    expect(wizard.hasAttribute('data-step')).toBe(false);

    const metric = document.createElement(MONOK_METRIC_TILE_TAG) as MonokMetricTileElement;
    metric.setAttribute('trend', 'up');
    metric.setAttribute('label', 'Revenue');
    expect(metric.hasAttribute('data-trend')).toBe(false);
  });

  it('sets alert ARIA, focusSummary(), and focuses target fields on href click in mk-wc-error-summary', () => {
    const field = document.createElement('input');
    field.id = 'billing-email';
    const scrollIntoView = vi.fn();
    Object.defineProperty(field, 'scrollIntoView', { configurable: true, value: scrollIntoView });
    document.body.appendChild(field);

    const summary = document.createElement(MONOK_ERROR_SUMMARY_TAG) as MonokErrorSummaryElement;
    const list = document.createElement('ul');
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.setAttribute('href', '#billing-email');
    link.setAttribute('data-part', 'link');
    link.textContent = 'Enter a valid billing email';
    item.appendChild(link);
    list.appendChild(item);
    summary.appendChild(list);
    document.body.appendChild(summary);

    // Non-destructive child identity & ARIA defaults
    expect(summary.firstChild).toBe(list);
    expect(summary.getAttribute('data-scope')).toBe('error-summary');
    expect(summary.getAttribute('role')).toBe('alert');
    expect(summary.getAttribute('tabindex')).toBe('-1');

    summary.focusSummary();
    expect(document.activeElement).toBe(summary);

    const clickEvent = new MouseEvent('click', { bubbles: true, cancelable: true });
    link.dispatchEvent(clickEvent);
    expect(clickEvent.defaultPrevented).toBe(true);
    expect(scrollIntoView).toHaveBeenCalledWith({ behavior: 'smooth', block: 'center' });
    expect(document.activeElement).toBe(field);
  });

  it('formats Mod+Shift+K for mac vs other non-destructively in mk-wc-kbd-shortcut', () => {
    const macKbd = document.createElement(MONOK_KBD_SHORTCUT_TAG) as MonokKbdShortcutElement;
    macKbd.setAttribute('hotkey', 'Mod+Shift+K');
    macKbd.setAttribute('platform', 'mac');
    const labelSpan = document.createElement('span');
    labelSpan.setAttribute('data-part', 'label');
    macKbd.appendChild(labelSpan);
    document.body.appendChild(macKbd);

    expect(macKbd.firstChild).toBe(labelSpan);
    expect(labelSpan.textContent).toBe('⇧⌘K');
    expect(macKbd.getAttribute('data-platform')).toBe('mac');
    expect(macKbd.formatted).toBe('⇧⌘K');

    macKbd.setAttribute('platform', 'other');
    expect(labelSpan.textContent).toBe('Ctrl+Shift+K');
    expect(macKbd.formatted).toBe('Ctrl+Shift+K');

    // Empty host writes directly to host textContent
    const bareKbd = document.createElement(MONOK_KBD_SHORTCUT_TAG) as MonokKbdShortcutElement;
    bareKbd.setAttribute('hotkey', 'Mod+K');
    document.body.appendChild(bareKbd);
    expect(bareKbd.textContent).toBe('Ctrl+K');
    bareKbd.setAttribute('platform', 'mac');
    expect(bareKbd.textContent).toBe('⌘K');
  });

  it('syncs step statuses, panels, next/prev controls, and emits stepchange on mk-wc-wizard', () => {
    const wizard = document.createElement(MONOK_WIZARD_TAG) as MonokWizardElement;
    wizard.setAttribute('step', '0');

    const stepIds = ['account', 'billing', 'confirm'];
    const steps = stepIds.map((id) => {
      const btn = document.createElement('button');
      btn.setAttribute('data-part', 'step');
      btn.setAttribute('data-step-id', id);
      btn.textContent = id;
      return btn;
    });
    const panels = stepIds.map((id) => {
      const p = document.createElement('div');
      p.setAttribute('data-part', 'panel');
      p.textContent = `${id} panel`;
      return p;
    });
    const prevBtn = document.createElement('button');
    prevBtn.setAttribute('data-part', 'prev');
    prevBtn.textContent = 'Back';
    const nextBtn = document.createElement('button');
    nextBtn.setAttribute('data-part', 'next');
    nextBtn.textContent = 'Continue';

    wizard.append(...steps, ...panels, prevBtn, nextBtn);
    document.body.appendChild(wizard);

    expect(steps[0]!.getAttribute('data-status')).toBe('active');
    expect(steps[0]!.getAttribute('aria-current')).toBe('step');
    expect(steps[1]!.getAttribute('data-status')).toBe('pending');
    expect(panels[0]!.hidden).toBe(false);
    expect(panels[1]!.hidden).toBe(true);
    expect(prevBtn.disabled).toBe(true);
    expect(nextBtn.disabled).toBe(false);

    const events: MonokWizardStepChangeDetail[] = [];
    wizard.addEventListener('stepchange', (ev) => {
      events.push((ev as CustomEvent<MonokWizardStepChangeDetail>).detail);
    });

    nextBtn.click();
    expect(wizard.step).toBe(1);
    expect(wizard.getAttribute('step')).toBe('1');
    expect(steps[0]!.getAttribute('data-status')).toBe('completed');
    expect(steps[0]!.hasAttribute('aria-current')).toBe(false);
    expect(steps[1]!.getAttribute('data-status')).toBe('active');
    expect(steps[1]!.getAttribute('aria-current')).toBe('step');
    expect(panels[0]!.hidden).toBe(true);
    expect(panels[1]!.hidden).toBe(false);
    expect(prevBtn.disabled).toBe(false);

    nextBtn.click();
    expect(wizard.step).toBe(2);
    expect(nextBtn.disabled).toBe(true);

    prevBtn.click();
    expect(wizard.step).toBe(1);

    // Linear mode blocks clicking ahead but permits stepping backward
    wizard.setAttribute('linear', '');
    steps[2]!.click();
    expect(wizard.step).toBe(1);
    steps[0]!.click();
    expect(wizard.step).toBe(0);

    expect(events).toEqual([
      { step: 1, previousStep: 0, total: 3, stepId: 'billing' },
      { step: 2, previousStep: 1, total: 3, stepId: 'confirm' },
      { step: 1, previousStep: 2, total: 3, stepId: 'billing' },
      { step: 0, previousStep: 1, total: 3, stepId: 'account' },
    ]);
    expect(wizard.querySelectorAll('[data-part="panel"]')[2]).toBe(panels[2]);
  });

  it('syncs data-trend and dynamic aria-label on [data-part="delta"] in mk-wc-metric-tile', () => {
    const tile = document.createElement(MONOK_METRIC_TILE_TAG) as MonokMetricTileElement;
    tile.setAttribute('trend', 'up');
    tile.setAttribute('label', 'Active seats');

    const delta = document.createElement('span');
    delta.setAttribute('data-part', 'delta');
    delta.textContent = '+12.4%';
    tile.appendChild(delta);
    document.body.appendChild(tile);

    expect(tile.firstChild).toBe(delta);
    expect(tile.getAttribute('data-scope')).toBe('metric-tile');
    expect(tile.getAttribute('data-trend')).toBe('up');
    expect(tile.getAttribute('aria-label')).toBe('Active seats');
    expect(delta.getAttribute('data-trend')).toBe('up');
    expect(delta.getAttribute('aria-label')).toBe('Trending up: +12.4%');

    tile.setAttribute('trend', 'down');
    delta.textContent = '-3.1%';
    tile.refresh();
    expect(tile.getAttribute('data-trend')).toBe('down');
    expect(delta.getAttribute('data-trend')).toBe('down');
    expect(delta.getAttribute('aria-label')).toBe('Trending down: -3.1%');

    tile.setAttribute('trend', 'invalid');
    expect(tile.trend).toBe('flat');
    expect(delta.getAttribute('data-trend')).toBe('flat');
    expect(delta.getAttribute('aria-label')).toBe('No change: -3.1%');

    // Hand-authored aria-label on delta is preserved
    delta.setAttribute('aria-label', 'Custom delta label');
    tile.setAttribute('trend', 'up');
    expect(delta.getAttribute('aria-label')).toBe('Custom delta label');
  });

  it('guards disconnected attributeChangedCallback on Wave 22 WC elements', () => {
    const stepsBar = document.createElement(MONOK_STEPS_BAR_TAG) as MonokStepsBarElement;
    stepsBar.setAttribute('current', '2');
    expect(stepsBar.hasAttribute('data-current')).toBe(false);
    expect(stepsBar.hasAttribute('role')).toBe(false);

    const history = document.createElement(MONOK_HISTORY_CONTROLS_TAG) as MonokHistoryControlsElement;
    history.setAttribute('can-undo', '');
    history.setAttribute('can-redo', '');
    expect(history.hasAttribute('data-can-undo')).toBe(false);
    expect(history.hasAttribute('role')).toBe(false);
  });

  it('syncs done/active/pending states and aria-current="step" non-destructively on mk-wc-steps-bar', () => {
    const bar = document.createElement(MONOK_STEPS_BAR_TAG) as MonokStepsBarElement;
    bar.setAttribute('current', '1');

    const s0 = document.createElement('div');
    s0.setAttribute('data-part', 'step');
    s0.textContent = 'Account';
    const s1 = document.createElement('div');
    s1.setAttribute('data-part', 'step');
    s1.textContent = 'Shipping';
    const s2 = document.createElement('div');
    s2.setAttribute('data-part', 'step');
    s2.textContent = 'Review';

    bar.append(s0, s1, s2);
    document.body.appendChild(bar);

    expect(bar.children[0]).toBe(s0);
    expect(bar.children[1]).toBe(s1);
    expect(bar.children[2]).toBe(s2);
    expect(bar.getAttribute('data-scope')).toBe('steps-bar');
    expect(bar.getAttribute('role')).toBe('list');
    expect(bar.getAttribute('data-count')).toBe('3');
    expect(bar.getAttribute('data-current')).toBe('1');
    expect(s0.getAttribute('role')).toBe('listitem');
    expect(s0.getAttribute('data-state')).toBe('done');
    expect(s0.hasAttribute('aria-current')).toBe(false);
    expect(s1.getAttribute('data-state')).toBe('active');
    expect(s1.getAttribute('aria-current')).toBe('step');
    expect(s2.getAttribute('data-state')).toBe('pending');
    expect(s2.hasAttribute('aria-current')).toBe(false);

    // Clamps out-of-range values
    bar.setAttribute('current', '99');
    expect(bar.current).toBe(2);
    expect(s0.getAttribute('data-state')).toBe('done');
    expect(s1.getAttribute('data-state')).toBe('done');
    expect(s2.getAttribute('data-state')).toBe('active');
    expect(s2.getAttribute('aria-current')).toBe('step');

    bar.setAttribute('current', '-5');
    expect(bar.current).toBe(0);
    expect(s0.getAttribute('data-state')).toBe('active');
    expect(s0.getAttribute('aria-current')).toBe('step');
    expect(s1.getAttribute('data-state')).toBe('pending');
    expect(s2.getAttribute('data-state')).toBe('pending');
    expect(bar.children[2]).toBe(s2);
  });

  it('syncs can-undo/can-redo disabled state and emits undo/redo events on mk-wc-history-controls', () => {
    const controls = document.createElement(MONOK_HISTORY_CONTROLS_TAG) as MonokHistoryControlsElement;
    const undoBtn = document.createElement('button');
    undoBtn.setAttribute('data-part', 'undo');
    undoBtn.textContent = 'Undo';
    const redoBtn = document.createElement('button');
    redoBtn.setAttribute('data-part', 'redo');
    redoBtn.textContent = 'Redo';
    controls.append(undoBtn, redoBtn);
    document.body.appendChild(controls);

    expect(controls.children[0]).toBe(undoBtn);
    expect(controls.children[1]).toBe(redoBtn);
    expect(controls.getAttribute('data-scope')).toBe('history-controls');
    expect(controls.getAttribute('role')).toBe('group');
    expect(undoBtn.disabled).toBe(true);
    expect(undoBtn.getAttribute('aria-disabled')).toBe('true');
    expect(redoBtn.disabled).toBe(true);
    expect(redoBtn.getAttribute('aria-disabled')).toBe('true');

    const emitted: MonokHistoryActionDetail[] = [];
    controls.addEventListener('undo', (ev) => {
      emitted.push((ev as CustomEvent<MonokHistoryActionDetail>).detail);
    });
    controls.addEventListener('redo', (ev) => {
      emitted.push((ev as CustomEvent<MonokHistoryActionDetail>).detail);
    });

    // Disabled clicks and programmatic calls emit nothing
    undoBtn.click();
    redoBtn.click();
    expect(controls.undo()).toBe(false);
    expect(controls.redo()).toBe(false);
    expect(emitted).toEqual([]);

    // Enable undo only
    controls.setAttribute('can-undo', '');
    expect(undoBtn.disabled).toBe(false);
    expect(undoBtn.getAttribute('aria-disabled')).toBe('false');
    expect(redoBtn.disabled).toBe(true);
    undoBtn.click();
    redoBtn.click();
    expect(emitted).toEqual([{ action: 'undo' }]);

    // Enable redo and explicitly set can-undo="false"
    controls.setAttribute('can-undo', 'false');
    controls.setAttribute('can-redo', '');
    expect(undoBtn.disabled).toBe(true);
    expect(redoBtn.disabled).toBe(false);
    undoBtn.click();
    redoBtn.click();
    expect(emitted).toEqual([{ action: 'undo' }, { action: 'redo' }]);
  });

  it('guards disconnected attributeChangedCallback on Wave 25 WC elements', () => {
    const meter = document.createElement(MONOK_METER_TAG) as MonokMeterElement;
    meter.setAttribute('value', '75');
    meter.setAttribute('max', '100');
    expect(meter.hasAttribute('role')).toBe(false);
    expect(meter.hasAttribute('data-status')).toBe(false);

    const toolbar = document.createElement(MONOK_TOOLBAR_TAG) as MonokToolbarElement;
    toolbar.setAttribute('orientation', 'vertical');
    toolbar.setAttribute('toggle-mode', 'single');
    expect(toolbar.hasAttribute('role')).toBe(false);
    expect(toolbar.hasAttribute('data-orientation')).toBe(false);
  });

  it('applies WHATWG meter algorithm, ARIA range, --mk-meter-percent, and non-destructive indicator sync on mk-wc-meter', () => {
    const meter = document.createElement(MONOK_METER_TAG) as MonokMeterElement;
    meter.setAttribute('min', '0');
    meter.setAttribute('max', '100');
    meter.setAttribute('low', '30');
    meter.setAttribute('high', '70');
    meter.setAttribute('optimum', '85');
    meter.setAttribute('value', '80');
    meter.setAttribute('label', 'Battery level');

    const track = document.createElement('div');
    track.setAttribute('data-part', 'track');
    const indicator = document.createElement('div');
    indicator.setAttribute('data-part', 'indicator');
    track.appendChild(indicator);
    meter.appendChild(track);
    document.body.appendChild(meter);

    // Child DOM identity preserved
    expect(meter.firstChild).toBe(track);
    expect(track.firstChild).toBe(indicator);
    expect(meter.getAttribute('role')).toBe('meter');
    expect(meter.getAttribute('aria-label')).toBe('Battery level');
    expect(meter.getAttribute('aria-valuemin')).toBe('0');
    expect(meter.getAttribute('aria-valuemax')).toBe('100');
    expect(meter.getAttribute('aria-valuenow')).toBe('80');
    expect(meter.getAttribute('aria-valuetext')).toBe('80% (optimal)');
    expect(meter.getAttribute('data-status')).toBe('optimum');
    expect(meter.style.getPropertyValue('--mk-meter-percent')).toBe('80%');
    expect(indicator.style.inlineSize).toBe('80%');

    // High optimum: mid = suboptimum, below low = even-less-good
    meter.setAttribute('value', '50');
    expect(meter.status).toBe('suboptimum');
    expect(meter.getAttribute('data-status')).toBe('suboptimum');
    expect(meter.getAttribute('aria-valuetext')).toBe('50% (suboptimal)');
    meter.setAttribute('value', '10');
    expect(meter.status).toBe('even-less-good');
    expect(meter.getAttribute('aria-valuetext')).toBe('10% (critical)');

    // Low optimum (e.g. error rate / latency): low = optimum, mid = suboptimum, high = even-less-good
    meter.setAttribute('optimum', '10');
    meter.setAttribute('value', '20');
    expect(meter.status).toBe('optimum');
    meter.setAttribute('value', '55');
    expect(meter.status).toBe('suboptimum');
    meter.setAttribute('value', '90');
    expect(meter.status).toBe('even-less-good');

    // Mid optimum: inside [low, high] = optimum, outside = suboptimum
    meter.setAttribute('optimum', '50');
    meter.setAttribute('value', '50');
    expect(meter.status).toBe('optimum');
    meter.setAttribute('value', '5');
    expect(meter.status).toBe('suboptimum');
    meter.setAttribute('value', '95');
    expect(meter.status).toBe('suboptimum');

    // Clamping & value-text override
    meter.setAttribute('value', '250');
    expect(meter.value).toBe(100);
    expect(meter.getAttribute('aria-valuenow')).toBe('100');
    expect(meter.style.getPropertyValue('--mk-meter-percent')).toBe('100%');
    meter.setAttribute('value-text', 'Full capacity');
    expect(meter.getAttribute('aria-valuetext')).toBe('Full capacity');
  });

  it('implements single-tab-stop roving tabindex, RTL arrow mirroring, Home/End, and disabled skip on mk-wc-toolbar', () => {
    const wrapper = document.createElement('div');
    wrapper.setAttribute('dir', 'ltr');

    const toolbar = document.createElement(MONOK_TOOLBAR_TAG) as MonokToolbarElement;
    toolbar.setAttribute('label', 'Formatting');
    const b1 = document.createElement('button');
    b1.textContent = 'Cut';
    const b2 = document.createElement('button');
    b2.textContent = 'Copy';
    b2.disabled = true;
    const b3 = document.createElement('button');
    b3.textContent = 'Paste';
    const b4 = document.createElement('button');
    b4.textContent = 'Share';
    toolbar.append(b1, b2, b3, b4);
    wrapper.appendChild(toolbar);
    document.body.appendChild(wrapper);

    expect(toolbar.children[0]).toBe(b1);
    expect(toolbar.getAttribute('role')).toBe('toolbar');
    expect(toolbar.getAttribute('aria-orientation')).toBe('horizontal');
    expect(b1.getAttribute('tabindex')).toBe('0');
    expect(b2.getAttribute('tabindex')).toBe('-1');
    expect(b3.getAttribute('tabindex')).toBe('-1');
    expect(b4.getAttribute('tabindex')).toBe('-1');

    // LTR ArrowRight skips disabled b2 -> b3
    b1.focus();
    b1.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(document.activeElement).toBe(b3);
    expect(b1.getAttribute('tabindex')).toBe('-1');
    expect(b3.getAttribute('tabindex')).toBe('0');

    // End / Home
    b3.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
    expect(document.activeElement).toBe(b4);
    b4.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
    expect(document.activeElement).toBe(b1);

    // RTL mirroring: ArrowLeft advances forward (skips disabled b2 -> b3), ArrowRight moves backward
    wrapper.setAttribute('dir', 'rtl');
    toolbar.refresh();
    expect(toolbar.getAttribute('data-dir')).toBe('rtl');
    b1.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
    expect(document.activeElement).toBe(b3);
    b3.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(document.activeElement).toBe(b1);

    // Vertical orientation uses ArrowDown / ArrowUp
    toolbar.setAttribute('orientation', 'vertical');
    expect(toolbar.getAttribute('aria-orientation')).toBe('vertical');
    b1.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    expect(document.activeElement).toBe(b3);
    b3.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));
    expect(document.activeElement).toBe(b1);
  });

  it('syncs aria-pressed and emits mk-change across single and multiple toggle modes on mk-wc-toolbar', () => {
    const single = document.createElement(MONOK_TOOLBAR_TAG) as MonokToolbarElement;
    single.setAttribute('toggle-mode', 'single');
    const left = document.createElement('button');
    left.setAttribute('data-value', 'left');
    left.setAttribute('aria-pressed', 'true');
    const center = document.createElement('button');
    center.setAttribute('data-value', 'center');
    const right = document.createElement('button');
    right.setAttribute('data-value', 'right');
    single.append(left, center, right);
    document.body.appendChild(single);

    const singleEvents: MonokToolbarChangeDetail[] = [];
    single.addEventListener('mk-change', (ev) => {
      singleEvents.push((ev as CustomEvent<MonokToolbarChangeDetail>).detail);
    });

    expect(left.getAttribute('aria-pressed')).toBe('true');
    expect(center.getAttribute('aria-pressed')).toBe('false');
    center.click();
    expect(left.getAttribute('aria-pressed')).toBe('false');
    expect(center.getAttribute('aria-pressed')).toBe('true');
    expect(center.getAttribute('data-state')).toBe('on');
    expect(singleEvents[0]).toEqual({ value: 'center', pressed: ['center'], toggled: 'center' });

    // Multiple mode toggles independently
    const multi = document.createElement(MONOK_TOOLBAR_TAG) as MonokToolbarElement;
    multi.setAttribute('toggle-mode', 'multiple');
    const bold = document.createElement('button');
    bold.setAttribute('data-value', 'bold');
    const italic = document.createElement('button');
    italic.setAttribute('data-value', 'italic');
    multi.append(bold, italic);
    document.body.appendChild(multi);

    const multiEvents: MonokToolbarChangeDetail[] = [];
    multi.addEventListener('mk-change', (ev) => {
      multiEvents.push((ev as CustomEvent<MonokToolbarChangeDetail>).detail);
    });

    bold.click();
    italic.click();
    expect(bold.getAttribute('aria-pressed')).toBe('true');
    expect(italic.getAttribute('aria-pressed')).toBe('true');
    expect(multi.getPressedValues()).toEqual(['bold', 'italic']);
    bold.click();
    expect(bold.getAttribute('aria-pressed')).toBe('false');
    expect(italic.getAttribute('aria-pressed')).toBe('true');
    expect(multiEvents).toEqual([
      { value: null, pressed: ['bold'], toggled: 'bold' },
      { value: null, pressed: ['bold', 'italic'], toggled: 'italic' },
      { value: null, pressed: ['italic'], toggled: 'bold' },
    ]);
  });

  it('guards disconnected attributeChangedCallback on Wave 28 WC elements', () => {
    const breadcrumbs = document.createElement(MONOK_BREADCRUMBS_TAG) as MonokBreadcrumbsElement;
    breadcrumbs.setAttribute('max-items', '3');
    breadcrumbs.setAttribute('label', 'Path');
    expect(breadcrumbs.hasAttribute('data-scope')).toBe(false);
    expect(breadcrumbs.hasAttribute('data-collapsed-count')).toBe(false);

    const tagInput = document.createElement(MONOK_TAG_INPUT_TAG) as MonokTagInputElement;
    tagInput.setAttribute('value', 'alpha,beta');
    tagInput.setAttribute('max-tags', '5');
    expect(tagInput.hasAttribute('data-scope')).toBe(false);
    expect(tagInput.hasAttribute('data-count')).toBe(false);
  });

  it('sets aria-label, marks last item aria-current="page", and collapses middle items non-destructively on mk-wc-breadcrumbs', () => {
    const crumbs = document.createElement(MONOK_BREADCRUMBS_TAG) as MonokBreadcrumbsElement;
    const nav = document.createElement('nav');
    const items = ['Home', 'Products', 'UI', 'Components', 'Breadcrumbs'].map((label) => {
      const item = document.createElement('span');
      item.setAttribute('data-part', 'item');
      item.textContent = label;
      return item;
    });
    const ellipsis = document.createElement('span');
    ellipsis.setAttribute('data-part', 'ellipsis');
    ellipsis.textContent = '…';
    nav.append(items[0]!, ellipsis, items[1]!, items[2]!, items[3]!, items[4]!);
    crumbs.appendChild(nav);
    document.body.appendChild(crumbs);

    // Exact DOM identity preserved, default aria-label stamped, last item marked
    expect(crumbs.firstChild).toBe(nav);
    expect(nav.getAttribute('aria-label')).toBe('Breadcrumb');
    expect(items[0]!.hasAttribute('aria-current')).toBe(false);
    expect(items[4]!.getAttribute('aria-current')).toBe('page');
    expect(ellipsis.hidden).toBe(true);
    expect(crumbs.collapsedCount).toBe(0);

    // Collapse middle items with max-items="3": keeps Home (0) and Components/Breadcrumbs (3, 4)
    crumbs.setAttribute('max-items', '3');
    expect(crumbs.collapsedCount).toBe(2);
    expect(crumbs.getAttribute('data-collapsed-count')).toBe('2');
    expect(items[0]!.hidden).toBe(false);
    expect(items[1]!.hidden).toBe(true);
    expect(items[2]!.hidden).toBe(true);
    expect(items[1]!.getAttribute('data-collapsed')).toBe('true');
    expect(items[3]!.hidden).toBe(false);
    expect(items[4]!.hidden).toBe(false);
    expect(ellipsis.hidden).toBe(false);
    expect(ellipsis.getAttribute('data-collapsed-count')).toBe('2');

    // Raising max-items restores all items without deleting or moving nodes
    crumbs.setAttribute('max-items', '5');
    expect(crumbs.collapsedCount).toBe(0);
    expect(items[1]!.hidden).toBe(false);
    expect(items[2]!.hidden).toBe(false);
    expect(ellipsis.hidden).toBe(true);
    expect(nav.contains(items[2]!)).toBe(true);

    // Hand-authored nav aria-label is preserved
    const customCrumbs = document.createElement(MONOK_BREADCRUMBS_TAG) as MonokBreadcrumbsElement;
    const customNav = document.createElement('nav');
    customNav.setAttribute('aria-label', 'Documentation trail');
    const leaf = document.createElement('span');
    leaf.setAttribute('data-part', 'item');
    leaf.textContent = 'Intro';
    customNav.appendChild(leaf);
    customCrumbs.appendChild(customNav);
    document.body.appendChild(customCrumbs);
    expect(customNav.getAttribute('aria-label')).toBe('Documentation trail');
    expect(leaf.getAttribute('aria-current')).toBe('page');
  });

  it('commits tags on Enter/comma with IME safety, case-insensitive dedupe, max-tags, and Backspace remove on mk-wc-tag-input', () => {
    const host = document.createElement(MONOK_TAG_INPUT_TAG) as MonokTagInputElement;
    host.setAttribute('max-tags', '3');
    const input = document.createElement('input');
    input.setAttribute('data-part', 'input');
    host.appendChild(input);
    document.body.appendChild(host);

    expect(host.firstChild).toBe(input);
    expect(host.getAttribute('data-scope')).toBe('tag-input');
    expect(host.getAttribute('data-count')).toBe('0');

    const events: MonokTagInputChangeDetail[] = [];
    host.addEventListener('mk-change', (ev) => {
      events.push((ev as CustomEvent<MonokTagInputChangeDetail>).detail);
    });

    // IME composing Enter/comma must be ignored
    input.value = '日本語';
    input.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', isComposing: true, bubbles: true })
    );
    input.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', keyCode: 229, bubbles: true })
    );
    input.dispatchEvent(
      new KeyboardEvent('keydown', { key: ',', isComposing: true, bubbles: true })
    );
    expect(host.tags).toEqual([]);
    expect(input.value).toBe('日本語');

    // Enter commits tag and clears input
    input.value = '  React  ';
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(host.tags).toEqual(['React']);
    expect(input.value).toBe('');

    // Comma commits second tag
    input.value = 'Vue';
    input.dispatchEvent(new KeyboardEvent('keydown', { key: ',', bubbles: true }));
    expect(host.tags).toEqual(['React', 'Vue']);

    // Case-insensitive duplicate is ignored
    input.value = 'react';
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(host.tags).toEqual(['React', 'Vue']);
    expect(input.value).toBe('');

    // Third tag hits max-tags=3
    input.value = 'Angular';
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(host.tags).toEqual(['React', 'Vue', 'Angular']);
    expect(host.getAttribute('data-at-limit')).toBe('true');

    // Fourth tag is blocked by max-tags
    input.value = 'Svelte';
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(host.tags).toEqual(['React', 'Vue', 'Angular']);

    // Backspace on empty input removes last tag
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Backspace', bubbles: true }));
    expect(host.tags).toEqual(['React', 'Vue']);
    expect(host.getAttribute('data-at-limit')).toBe('false');
    expect(host.firstChild).toBe(input);
    expect(events.map((e) => e.tags)).toEqual([
      ['React'],
      ['React', 'Vue'],
      ['React', 'Vue', 'Angular'],
      ['React', 'Vue'],
    ]);
  });

  it('splits pasted delimiters cleanly and preserves host DOM nodes on mk-wc-tag-input', () => {
    const host = document.createElement(MONOK_TAG_INPUT_TAG) as MonokTagInputElement;
    host.setAttribute('value', 'Core, DOM');
    const list = document.createElement('div');
    list.setAttribute('data-part', 'list');
    const input = document.createElement('input');
    input.setAttribute('data-part', 'input');
    host.append(list, input);
    document.body.appendChild(host);

    expect(host.tags).toEqual(['Core', 'DOM']);
    expect(host.children[0]).toBe(list);
    expect(host.children[1]).toBe(input);

    const emitted: MonokTagInputChangeDetail[] = [];
    host.addEventListener('mk-change', (ev) => {
      emitted.push((ev as CustomEvent<MonokTagInputChangeDetail>).detail);
    });

    const pasteEvent = new Event('paste', { bubbles: true, cancelable: true }) as ClipboardEvent;
    Object.defineProperty(pasteEvent, 'clipboardData', {
      configurable: true,
      value: {
        getData: (type: string) => (type === 'text' ? 'wc, core; mp\nTokens,  ' : ''),
      },
    });
    input.dispatchEvent(pasteEvent);

    expect(pasteEvent.defaultPrevented).toBe(true);
    expect(host.tags).toEqual(['Core', 'DOM', 'wc', 'mp', 'Tokens']);
    expect(emitted).toEqual([
      {
        tags: ['Core', 'DOM', 'wc', 'mp', 'Tokens'],
        added: ['wc', 'mp', 'Tokens'],
      },
    ]);

    // Single token without delimiter does NOT intercept paste
    const plainPaste = new Event('paste', { bubbles: true, cancelable: true }) as ClipboardEvent;
    Object.defineProperty(plainPaste, 'clipboardData', {
      configurable: true,
      value: {
        getData: (type: string) => (type === 'text' ? 'single-word' : ''),
      },
    });
    input.dispatchEvent(plainPaste);
    expect(plainPaste.defaultPrevented).toBe(false);
    expect(host.tags).toEqual(['Core', 'DOM', 'wc', 'mp', 'Tokens']);
  });

  it('guards disconnected attributeChangedCallback on Wave 30 WC elements', () => {
    const fs = document.createElement(MONOK_FIELDSET_TAG) as MonokFieldsetElement;
    fs.setAttribute('disabled', '');
    fs.setAttribute('label', 'Shipping');
    expect(fs.hasAttribute('data-scope')).toBe(false);
    expect(fs.hasAttribute('data-disabled')).toBe(false);

    const list = document.createElement(MONOK_REORDER_LIST_TAG) as MonokReorderListElement;
    list.setAttribute('disabled', '');
    list.setAttribute('label', 'Priority queue');
    expect(list.hasAttribute('data-scope')).toBe(false);
    expect(list.hasAttribute('data-count')).toBe(false);

    expect(registerMonokFieldset()).toBe(false);
    expect(registerMonokReorderList()).toBe(false);
  });

  it('links [data-part="description"] via aria-describedby and syncs disabled cleanly on mk-wc-fieldset', () => {
    const host = document.createElement(MONOK_FIELDSET_TAG) as MonokFieldsetElement;
    const fieldset = document.createElement('fieldset');
    fieldset.setAttribute('aria-describedby', 'existing-hint');
    const legend = document.createElement('legend');
    legend.textContent = 'Notifications';
    const desc = document.createElement('p');
    desc.setAttribute('data-part', 'description');
    desc.textContent = 'Choose how release updates arrive.';
    const input = document.createElement('input');
    input.type = 'checkbox';
    fieldset.append(legend, desc, input);
    host.appendChild(fieldset);
    document.body.appendChild(host);

    // Non-destructive child identity preserved and aria-describedby merged
    expect(host.firstChild).toBe(fieldset);
    expect(fieldset.contains(desc)).toBe(true);
    expect(desc.id.length).toBeGreaterThan(0);
    expect(fieldset.getAttribute('aria-describedby')).toBe(`existing-hint ${desc.id}`);
    expect(fieldset.disabled).toBe(false);
    expect(host.getAttribute('data-disabled')).toBe('false');

    // Enabling disabled syncs onto inner fieldset and ARIA
    host.setAttribute('disabled', '');
    expect(fieldset.disabled).toBe(true);
    expect(fieldset.getAttribute('aria-disabled')).toBe('true');
    expect(host.getAttribute('data-disabled')).toBe('true');

    // Explicit disabled="false" and attribute removal both re-enable cleanly
    host.setAttribute('disabled', 'false');
    expect(fieldset.disabled).toBe(false);
    expect(fieldset.hasAttribute('aria-disabled')).toBe(false);
    expect(host.getAttribute('data-disabled')).toBe('false');

    host.setAttribute('disabled', '');
    host.removeAttribute('disabled');
    expect(fieldset.disabled).toBe(false);
    expect(host.getAttribute('data-disabled')).toBe('false');

    // Preserves hand-authored disabled on <fieldset> when host omits disabled attr
    const manualHost = document.createElement(MONOK_FIELDSET_TAG) as MonokFieldsetElement;
    const manualFs = document.createElement('fieldset');
    manualFs.disabled = true;
    const manualDesc = document.createElement('p');
    manualDesc.id = 'custom-desc';
    manualDesc.setAttribute('data-part', 'description');
    manualDesc.textContent = 'Locked by policy.';
    manualFs.appendChild(manualDesc);
    manualHost.appendChild(manualFs);
    document.body.appendChild(manualHost);
    expect(manualFs.disabled).toBe(true);
    expect(manualFs.getAttribute('aria-describedby')).toBe('custom-desc');
    expect(manualHost.getAttribute('data-disabled')).toBe('true');
  });

  it('reorders via move-up/move-down buttons, updates boundary disabled states, emits mk-reorder, and announces on mk-wc-reorder-list', () => {
    const host = document.createElement(MONOK_REORDER_LIST_TAG) as MonokReorderListElement;
    const list = document.createElement('ul');
    list.setAttribute('data-part', 'list');

    const makeItem = (id: string, title: string) => {
      const li = document.createElement('li');
      li.setAttribute('data-part', 'item');
      li.setAttribute('data-id', id);
      const label = document.createElement('span');
      label.setAttribute('data-part', 'label');
      label.textContent = title;
      const up = document.createElement('button');
      up.type = 'button';
      up.setAttribute('data-part', 'move-up');
      up.textContent = 'Up';
      const down = document.createElement('button');
      down.type = 'button';
      down.setAttribute('data-part', 'move-down');
      down.textContent = 'Down';
      li.append(label, up, down);
      return { li, up, down };
    };

    const a = makeItem('a', 'Alpha');
    const b = makeItem('b', 'Beta');
    const c = makeItem('c', 'Gamma');
    list.append(a.li, b.li, c.li);

    const announcer = document.createElement('div');
    announcer.setAttribute('data-part', 'announcer');
    host.append(list, announcer);
    document.body.appendChild(host);

    // Initial boundary states
    expect(a.up.disabled).toBe(true);
    expect(a.down.disabled).toBe(false);
    expect(b.up.disabled).toBe(false);
    expect(b.down.disabled).toBe(false);
    expect(c.up.disabled).toBe(false);
    expect(c.down.disabled).toBe(true);
    expect(announcer.getAttribute('aria-live')).toBe('polite');
    expect(host.getOrderedIds()).toEqual(['a', 'b', 'c']);

    const events: MonokReorderDetail[] = [];
    host.addEventListener('mk-reorder', (ev) => {
      events.push((ev as CustomEvent<MonokReorderDetail>).detail);
    });

    // Move Beta up -> [b, a, c]
    b.up.focus();
    b.up.click();
    expect(host.getOrderedIds()).toEqual(['b', 'a', 'c']);
    expect(b.up.disabled).toBe(true);
    expect(a.up.disabled).toBe(false);
    expect(c.down.disabled).toBe(true);
    // Focus stays inside Beta on opposite enabled button when move-up becomes disabled
    expect(document.activeElement).toBe(b.down);
    expect(announcer.textContent).toContain('Moved Beta to position 1 of 3');
    expect(events[0]).toEqual({
      orderedIds: ['b', 'a', 'c'],
      movedId: 'b',
      fromIndex: 1,
      toIndex: 0,
    });

    // Move Alpha down -> [b, c, a]
    a.down.click();
    expect(host.getOrderedIds()).toEqual(['b', 'c', 'a']);
    expect(a.down.disabled).toBe(true);
    expect(c.down.disabled).toBe(false);

    // Disabled host disables all move buttons and blocks clicks
    host.setAttribute('disabled', '');
    expect(b.down.disabled).toBe(true);
    expect(a.up.disabled).toBe(true);
    a.up.click();
    expect(host.getOrderedIds()).toEqual(['b', 'c', 'a']);
    expect(events).toHaveLength(2);
  });

  it('supports IME-safe keyboard Space/Enter pick up, ArrowUp/ArrowDown move, and drop on mk-wc-reorder-list', () => {
    const host = document.createElement(MONOK_REORDER_LIST_TAG) as MonokReorderListElement;
    const list = document.createElement('div');
    list.setAttribute('data-part', 'list');
    const items = [
      ['one', 'First'],
      ['two', 'Second'],
      ['three', 'Third'],
    ].map(([id, title]) => {
      const el = document.createElement('div');
      el.setAttribute('data-part', 'item');
      el.setAttribute('data-id', id!);
      const label = document.createElement('span');
      label.setAttribute('data-part', 'label');
      label.textContent = title!;
      el.appendChild(label);
      return el;
    });
    list.append(...items);
    const announcer = document.createElement('div');
    announcer.setAttribute('data-part', 'announcer');
    host.append(list, announcer);
    document.body.appendChild(host);

    const events: MonokReorderDetail[] = [];
    host.addEventListener('mk-reorder', (ev) => {
      events.push((ev as CustomEvent<MonokReorderDetail>).detail);
    });

    // IME composing Space/Enter must be ignored
    items[0]!.dispatchEvent(
      new KeyboardEvent('keydown', { key: ' ', isComposing: true, bubbles: true, cancelable: true })
    );
    items[0]!.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', keyCode: 229, bubbles: true, cancelable: true })
    );
    expect(items[0]!.hasAttribute('data-grabbed')).toBe(false);

    // Space picks up item 0, ArrowDown twice moves to position 3, Enter drops and emits once
    items[0]!.dispatchEvent(
      new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true })
    );
    expect(items[0]!.getAttribute('data-grabbed')).toBe('true');
    expect(host.getAttribute('data-grabbing')).toBe('true');
    expect(announcer.textContent).toContain('Picked up First');

    items[0]!.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true })
    );
    items[0]!.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true })
    );
    expect(host.getOrderedIds()).toEqual(['two', 'three', 'one']);
    expect(events).toHaveLength(0);

    items[0]!.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })
    );
    expect(items[0]!.hasAttribute('data-grabbed')).toBe(false);
    expect(host.hasAttribute('data-grabbing')).toBe(false);
    expect(announcer.textContent).toContain('Dropped First at position 3 of 3');
    expect(events).toEqual([
      {
        orderedIds: ['two', 'three', 'one'],
        movedId: 'one',
        fromIndex: 0,
        toIndex: 2,
      },
    ]);
  });

  it('reverts grabbed item to origin index on Escape without emitting mk-reorder on mk-wc-reorder-list', () => {
    const host = document.createElement(MONOK_REORDER_LIST_TAG) as MonokReorderListElement;
    const list = document.createElement('div');
    list.setAttribute('data-part', 'list');
    const items = ['x', 'y', 'z'].map((id) => {
      const el = document.createElement('div');
      el.setAttribute('data-part', 'item');
      el.setAttribute('data-id', id);
      el.textContent = id.toUpperCase();
      return el;
    });
    list.append(...items);
    const announcer = document.createElement('div');
    announcer.setAttribute('data-part', 'announcer');
    host.append(list, announcer);
    document.body.appendChild(host);

    const events: MonokReorderDetail[] = [];
    host.addEventListener('mk-reorder', (ev) => {
      events.push((ev as CustomEvent<MonokReorderDetail>).detail);
    });

    items[2]!.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })
    );
    items[2]!.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true, cancelable: true })
    );
    items[2]!.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true, cancelable: true })
    );
    expect(host.getOrderedIds()).toEqual(['z', 'x', 'y']);

    items[2]!.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })
    );
    expect(host.getOrderedIds()).toEqual(['x', 'y', 'z']);
    expect(items[2]!.hasAttribute('data-grabbed')).toBe(false);
    expect(host.hasAttribute('data-grabbing')).toBe(false);
    expect(announcer.textContent).toContain('Cancelled move');
    expect(events).toEqual([]);
  });

  it('guards disconnected attributeChangedCallback on Wave 32 WC elements', () => {
    const readMore = document.createElement(MONOK_READ_MORE_TAG) as MonokReadMoreElement;
    readMore.setAttribute('expanded', '');
    readMore.setAttribute('lines', '2');
    expect(readMore.hasAttribute('data-scope')).toBe(false);
    expect(readMore.hasAttribute('data-expanded')).toBe(false);

    const strength = document.createElement(
      MONOK_PASSWORD_STRENGTH_TAG
    ) as MonokPasswordStrengthElement;
    strength.setAttribute('value', 'Str0ng!Pass#2026');
    strength.setAttribute('min-length', '10');
    expect(strength.hasAttribute('data-scope')).toBe(false);
    expect(strength.hasAttribute('data-score')).toBe(false);

    expect(registerMonokReadMore()).toBe(false);
    expect(registerMonokPasswordStrength()).toBe(false);
  });

  it('toggles expanded, links aria-expanded/aria-controls, clamps only while collapsed, and emits mk-toggle on mk-wc-read-more', () => {
    const host = document.createElement(MONOK_READ_MORE_TAG) as MonokReadMoreElement;
    host.setAttribute('lines', '2');
    host.setAttribute('expand-label', 'Read more');
    host.setAttribute('collapse-label', 'Show less');

    const content = document.createElement('p');
    content.setAttribute('data-part', 'content');
    content.textContent = 'Long body copy that collapses to two lines cleanly.';
    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.setAttribute('data-part', 'trigger');
    trigger.textContent = 'Initial';

    host.append(content, trigger);
    document.body.appendChild(host);

    // Non-destructive child identity preserved and ARIA wired
    expect(host.children[0]).toBe(content);
    expect(host.children[1]).toBe(trigger);
    expect(content.id.length).toBeGreaterThan(0);
    expect(trigger.getAttribute('aria-controls')).toBe(content.id);
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(trigger.textContent).toBe('Read more');
    expect(host.getAttribute('data-expanded')).toBe('false');
    expect(host.getAttribute('data-state')).toBe('collapsed');
    expect(content.style.getPropertyValue('-webkit-line-clamp')).toBe('2');
    expect(content.style.getPropertyValue('line-clamp')).toBe('2');
    expect(content.style.getPropertyValue('overflow')).toBe('hidden');

    const seen: boolean[] = [];
    host.addEventListener('mk-toggle', (ev) => {
      seen.push((ev as CustomEvent<MonokReadMoreToggleDetail>).detail.expanded);
    });

    // Click expands: clears line-clamp and emits mk-toggle
    trigger.click();
    expect(host.hasAttribute('expanded')).toBe(true);
    expect(host.getAttribute('data-expanded')).toBe('true');
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(trigger.textContent).toBe('Show less');
    expect(content.style.getPropertyValue('-webkit-line-clamp')).toBe('');
    expect(content.style.getPropertyValue('line-clamp')).toBe('');
    expect(content.style.getPropertyValue('overflow')).toBe('');

    // Click again collapses and restores line-clamp
    trigger.click();
    expect(host.hasAttribute('expanded')).toBe(false);
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(content.style.getPropertyValue('-webkit-line-clamp')).toBe('2');
    expect(seen).toEqual([true, false]);

    // Disabled blocks toggle
    host.setAttribute('disabled', '');
    trigger.click();
    expect(host.expanded).toBe(false);
    expect(trigger.disabled).toBe(true);
    expect(seen).toEqual([true, false]);
  });

  it('preserves hand-authored content id and trigger text when label attrs are omitted on mk-wc-read-more', () => {
    const host = document.createElement(MONOK_READ_MORE_TAG) as MonokReadMoreElement;
    host.setAttribute('expanded', '');
    const content = document.createElement('div');
    content.id = 'release-notes-body';
    content.setAttribute('data-part', 'content');
    content.textContent = 'Already expanded copy.';
    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.setAttribute('data-part', 'trigger');
    const triggerIcon = document.createElement('span');
    triggerIcon.textContent = 'Collapse notes';
    trigger.appendChild(triggerIcon);
    host.append(content, trigger);
    document.body.appendChild(host);

    expect(trigger.getAttribute('aria-controls')).toBe('release-notes-body');
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(trigger.firstChild).toBe(triggerIcon);
    expect(content.style.getPropertyValue('line-clamp')).toBe('');
  });

  it('scores live child input changes and syncs indicator inlineSize and level text on mk-wc-password-strength', () => {
    const host = document.createElement(MONOK_PASSWORD_STRENGTH_TAG) as MonokPasswordStrengthElement;
    const input = document.createElement('input');
    input.type = 'password';
    const track = document.createElement('div');
    track.setAttribute('data-part', 'track');
    const indicator = document.createElement('div');
    indicator.setAttribute('data-part', 'indicator');
    track.appendChild(indicator);
    const level = document.createElement('span');
    level.setAttribute('data-part', 'level');
    host.append(input, track, level);
    document.body.appendChild(host);

    // Non-destructive child identity preserved and initial empty score is 0
    expect(host.children[0]).toBe(input);
    expect(host.children[1]).toBe(track);
    expect(track.firstChild).toBe(indicator);
    expect(host.getAttribute('role')).toBe('meter');
    expect(host.getAttribute('data-score')).toBe('0');
    expect(host.getAttribute('data-level')).toBe('very-weak');
    expect(host.getAttribute('aria-valuenow')).toBe('0');
    expect(indicator.style.inlineSize).toBe('0%');
    expect(level.textContent).toBe('Very weak');

    // Fair password (8+ chars, mixed case + digit -> 3 points = strong; let's test fair = 2)
    input.value = 'abcdefgh1';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    expect(host.score).toBe(2);
    expect(host.getAttribute('data-score')).toBe('2');
    expect(host.getAttribute('data-level')).toBe('fair');
    expect(host.getAttribute('aria-valuenow')).toBe('2');
    expect(indicator.style.inlineSize).toBe('50%');
    expect(level.textContent).toBe('Fair');

    // Very strong password (12+ chars, lower+upper+digit+symbol -> score 4)
    input.value = 'Monok!UI#2026';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    expect(host.score).toBe(4);
    expect(host.level).toBe('very-strong');
    expect(host.getAttribute('data-level')).toBe('very-strong');
    expect(host.getAttribute('aria-valuenow')).toBe('4');
    expect(indicator.style.inlineSize).toBe('100%');
    expect(level.textContent).toBe('Very strong');
  });

  it('evaluates value attribute and enforces common-password cap on mk-wc-password-strength', () => {
    const host = document.createElement(MONOK_PASSWORD_STRENGTH_TAG) as MonokPasswordStrengthElement;
    host.setAttribute('value', '123456789');
    host.setAttribute('label', 'Account password strength');
    const indicator = document.createElement('div');
    indicator.setAttribute('data-part', 'indicator');
    const level = document.createElement('span');
    level.setAttribute('data-part', 'level');
    host.append(indicator, level);
    document.body.appendChild(host);

    // Common password capped at score 1 even though length >= 8 and has digits
    expect(host.score).toBe(1);
    expect(host.level).toBe('weak');
    expect(host.getAttribute('data-score')).toBe('1');
    expect(host.getAttribute('data-level')).toBe('weak');
    expect(host.getAttribute('aria-label')).toBe('Account password strength');
    expect(host.getAttribute('aria-valuenow')).toBe('1');
    expect(indicator.style.inlineSize).toBe('25%');
    expect(level.textContent).toBe('Weak');
    expect(host.evaluate().checks.notCommon).toBe(false);

    // Custom min-length updates score live
    host.setAttribute('value', 'Ab1!xy');
    host.setAttribute('min-length', '6');
    expect(host.score).toBe(4);
    expect(indicator.style.inlineSize).toBe('100%');
    host.setAttribute('min-length', '10');
    expect(host.score).toBe(3);
    expect(host.getAttribute('data-level')).toBe('strong');
    expect(indicator.style.inlineSize).toBe('75%');
    expect(level.textContent).toBe('Strong');
  });

  it('guards disconnected attributeChangedCallback on Wave 33 WC elements', () => {
    const callout = document.createElement(MONOK_CALLOUT_TAG) as MonokCalloutElement;
    callout.setAttribute('tone', 'danger');
    callout.setAttribute('dismissed', '');
    expect(callout.hasAttribute('role')).toBe(false);
    expect(callout.hasAttribute('aria-live')).toBe(false);
    expect(callout.hasAttribute('data-tone')).toBe(false);

    const timeField = document.createElement(MONOK_TIME_FIELD_TAG) as MonokTimeFieldElement;
    timeField.setAttribute('value', '14:30');
    timeField.setAttribute('include-seconds', '');
    expect(timeField.hasAttribute('role')).toBe(false);
    expect(timeField.hasAttribute('data-value')).toBe(false);

    expect(registerMonokCallout()).toBe(false);
    expect(registerMonokTimeField()).toBe(false);
  });

  it('maps callout tones to role/aria-live and preserves hand-authored role on mk-wc-callout', () => {
    const callout = document.createElement(MONOK_CALLOUT_TAG) as MonokCalloutElement;
    callout.setAttribute('tone', 'neutral');
    const body = document.createElement('p');
    body.textContent = 'Saved draft.';
    callout.appendChild(body);
    document.body.appendChild(callout);

    expect(callout.firstChild).toBe(body);
    expect(callout.getAttribute('data-scope')).toBe('callout');
    expect(callout.getAttribute('data-tone')).toBe('neutral');
    expect(callout.getAttribute('role')).toBe('status');
    expect(callout.getAttribute('aria-live')).toBe('polite');

    callout.setAttribute('tone', 'info');
    expect(callout.getAttribute('role')).toBe('status');
    expect(callout.getAttribute('aria-live')).toBe('polite');

    callout.setAttribute('tone', 'success');
    expect(callout.getAttribute('role')).toBe('status');
    expect(callout.getAttribute('aria-live')).toBe('polite');

    callout.setAttribute('tone', 'warning');
    expect(callout.getAttribute('role')).toBe('alert');
    expect(callout.getAttribute('aria-live')).toBe('polite');

    callout.setAttribute('tone', 'danger');
    expect(callout.getAttribute('role')).toBe('alert');
    expect(callout.getAttribute('aria-live')).toBe('assertive');

    // Hand-authored role is preserved
    const custom = document.createElement(MONOK_CALLOUT_TAG) as MonokCalloutElement;
    custom.setAttribute('role', 'note');
    custom.setAttribute('tone', 'danger');
    document.body.appendChild(custom);
    expect(custom.getAttribute('role')).toBe('note');
    expect(custom.getAttribute('aria-live')).toBe('assertive');
  });

  it('emits cancelable mk-close, hides without deleting host nodes, and restores via show() on mk-wc-callout', () => {
    const callout = document.createElement(MONOK_CALLOUT_TAG) as MonokCalloutElement;
    callout.setAttribute('tone', 'warning');
    const msg = document.createElement('span');
    msg.textContent = 'Maintenance window tonight';
    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.setAttribute('data-part', 'close');
    closeBtn.textContent = '×';
    callout.append(msg, closeBtn);
    document.body.appendChild(callout);

    expect(closeBtn.getAttribute('aria-label')).toBe('Dismiss callout');

    // Cancelable mk-close prevents hiding
    const events: MonokCalloutCloseDetail[] = [];
    const preventOnce = (ev: Event) => {
      events.push((ev as CustomEvent<MonokCalloutCloseDetail>).detail);
      ev.preventDefault();
    };
    callout.addEventListener('mk-close', preventOnce);
    closeBtn.click();
    expect(events).toEqual([{ tone: 'warning' }]);
    expect(callout.hidden).toBe(false);
    expect(callout.dismissed).toBe(false);
    expect(callout.children[0]).toBe(msg);

    // Allowing mk-close toggles hidden without deleting host or children
    callout.removeEventListener('mk-close', preventOnce);
    closeBtn.click();
    expect(callout.hidden).toBe(true);
    expect(callout.dismissed).toBe(true);
    expect(callout.getAttribute('data-state')).toBe('dismissed');
    expect(document.body.contains(callout)).toBe(true);
    expect(callout.children[0]).toBe(msg);
    expect(callout.children[1]).toBe(closeBtn);

    // show() restores callout cleanly
    callout.show();
    expect(callout.hidden).toBe(false);
    expect(callout.dismissed).toBe(false);
    expect(callout.getAttribute('data-state')).toBe('open');
  });

  it('supports RTL-mirrored arrows, Home/End, wrap-around, and two-digit entry on mk-wc-time-field', () => {
    const dirWrap = document.createElement('div');
    dirWrap.setAttribute('dir', 'ltr');

    const field = document.createElement(MONOK_TIME_FIELD_TAG) as MonokTimeFieldElement;
    field.setAttribute('value', '23:59:58');
    field.setAttribute('include-seconds', '');

    const makeSeg = (name: 'hour' | 'minute' | 'second') => {
      const span = document.createElement('span');
      span.setAttribute('data-part', 'segment');
      span.setAttribute('data-segment', name);
      return span;
    };
    const hour = makeSeg('hour');
    const sep1 = document.createElement('span');
    sep1.setAttribute('data-part', 'separator');
    sep1.textContent = ':';
    const minute = makeSeg('minute');
    const sep2 = document.createElement('span');
    sep2.setAttribute('data-part', 'separator');
    sep2.setAttribute('data-separator', 'second');
    sep2.textContent = ':';
    const second = makeSeg('second');

    field.append(hour, sep1, minute, sep2, second);
    dirWrap.appendChild(field);
    document.body.appendChild(dirWrap);

    // Child node identity preserved
    expect(field.children[0]).toBe(hour);
    expect(field.children[2]).toBe(minute);
    expect(field.children[4]).toBe(second);
    expect(hour.textContent).toBe('23');
    expect(minute.textContent).toBe('59');
    expect(second.textContent).toBe('58');

    const changes: MonokTimeFieldChangeDetail[] = [];
    field.addEventListener('mk-change', (ev) => {
      changes.push((ev as CustomEvent<MonokTimeFieldChangeDetail>).detail);
    });

    // Hour ArrowUp wraps 23 -> 00, ArrowDown wraps 00 -> 23
    hour.focus();
    hour.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true, cancelable: true }));
    expect(field.value).toBe('00:59:58');
    hour.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true }));
    expect(field.value).toBe('23:59:58');

    // LTR ArrowRight -> minute, End -> second, Home -> hour
    hour.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
    expect(document.activeElement).toBe(minute);
    minute.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true, cancelable: true }));
    expect(document.activeElement).toBe(second);
    second.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true, cancelable: true }));
    expect(document.activeElement).toBe(hour);

    // RTL mirroring: ArrowLeft advances forward (hour -> minute), ArrowRight goes backward (minute -> hour)
    dirWrap.setAttribute('dir', 'rtl');
    field.refresh();
    expect(field.getAttribute('data-dir')).toBe('rtl');
    hour.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true, cancelable: true }));
    expect(document.activeElement).toBe(minute);
    minute.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
    expect(document.activeElement).toBe(hour);

    // Two-digit entry: '1' then '4' -> 14 on hour
    hour.dispatchEvent(new KeyboardEvent('keydown', { key: '1', bubbles: true, cancelable: true }));
    expect(hour.textContent).toBe('01');
    hour.dispatchEvent(new KeyboardEvent('keydown', { key: '4', bubbles: true, cancelable: true }));
    expect(hour.textContent).toBe('14');
    expect(field.value).toBe('14:59:58');
    expect(changes.at(-1)?.value).toBe('14:59:58');
  });

  it('ignores malformed value without resetting to 09:00 and clamps hidden second segment to hour on mk-wc-time-field', () => {
    const field = document.createElement(MONOK_TIME_FIELD_TAG) as MonokTimeFieldElement;
    field.setAttribute('value', '15:42:19');
    field.setAttribute('include-seconds', '');

    const hour = document.createElement('span');
    hour.setAttribute('data-part', 'segment');
    hour.setAttribute('data-segment', 'hour');
    const minute = document.createElement('span');
    minute.setAttribute('data-part', 'segment');
    minute.setAttribute('data-segment', 'minute');
    const sep2 = document.createElement('span');
    sep2.setAttribute('data-part', 'separator');
    sep2.setAttribute('data-separator', 'second');
    sep2.textContent = ':';
    const second = document.createElement('span');
    second.setAttribute('data-part', 'segment');
    second.setAttribute('data-segment', 'second');

    field.append(hour, minute, sep2, second);
    document.body.appendChild(field);

    const changes: string[] = [];
    field.addEventListener('mk-change', (ev) => {
      changes.push((ev as CustomEvent<MonokTimeFieldChangeDetail>).detail.value);
    });

    // Malformed / out-of-range values must NOT reset to 09:00
    field.setAttribute('value', 'not-a-time');
    expect(field.value).toBe('15:42:19');
    field.setAttribute('value', '25:99');
    expect(field.value).toBe('15:42:19');
    field.setAttribute('value', '12:60');
    expect(field.value).toBe('15:42:19');
    field.value = '99:00';
    expect(field.value).toBe('15:42:19');
    expect(changes).toEqual([]);

    // Focus second segment, then toggle include-seconds off -> hides second & clamps active segment to hour
    second.focus();
    expect(field.currentSegment).toBe('second');
    field.removeAttribute('include-seconds');
    expect(field.currentSegment).toBe('hour');
    expect(field.getAttribute('data-active-segment')).toBe('hour');
    expect(second.hidden).toBe(true);
    expect(second.getAttribute('aria-hidden')).toBe('true');
    expect(sep2.hidden).toBe(true);
    expect(document.activeElement).toBe(hour);
    expect(field.value).toBe('15:42');

    // Toggling include-seconds back on restores preserved seconds
    field.setAttribute('include-seconds', '');
    expect(second.hidden).toBe(false);
    expect(sep2.hidden).toBe(false);
    expect(field.value).toBe('15:42:19');
  });

  it('guards disconnected attributeChangedCallback on Wave 35 WC elements', () => {
    const search = document.createElement(MONOK_SEARCH_FIELD_TAG) as MonokSearchFieldElement;
    search.setAttribute('value', 'tokens');
    search.setAttribute('disabled', '');
    expect(search.hasAttribute('data-scope')).toBe(false);
    expect(search.hasAttribute('data-has-value')).toBe(false);

    const picker = document.createElement(
      MONOK_COLOR_SWATCH_PICKER_TAG
    ) as MonokColorSwatchPickerElement;
    picker.setAttribute('value', '#0062d6');
    picker.setAttribute('columns', '3');
    expect(picker.hasAttribute('role')).toBe(false);
    expect(picker.hasAttribute('data-columns')).toBe(false);
  });

  it('handles IME-safe Enter submit, data-has-value sync, and Escape clear with focus return on mk-wc-search-field', () => {
    const search = document.createElement(MONOK_SEARCH_FIELD_TAG) as MonokSearchFieldElement;
    search.setAttribute('label', 'Filter docs');

    const input = document.createElement('input');
    input.type = 'search';
    input.setAttribute('data-part', 'input');
    const clearBtn = document.createElement('button');
    clearBtn.type = 'button';
    clearBtn.setAttribute('data-part', 'clear');
    clearBtn.textContent = '×';
    search.append(input, clearBtn);
    document.body.appendChild(search);

    // Non-destructive child identity preserved
    expect(search.children[0]).toBe(input);
    expect(search.children[1]).toBe(clearBtn);
    expect(search.getAttribute('role')).toBe('search');
    expect(search.getAttribute('data-has-value')).toBe('false');
    expect(clearBtn.hidden).toBe(true);

    const submits: MonokSearchSubmitDetail[] = [];
    const clears: MonokSearchClearDetail[] = [];
    search.addEventListener('mk-submit', (ev) => {
      submits.push((ev as CustomEvent<MonokSearchSubmitDetail>).detail);
    });
    search.addEventListener('mk-clear', (ev) => {
      clears.push((ev as CustomEvent<MonokSearchClearDetail>).detail);
    });

    input.value = '  dialog  ';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    expect(search.getAttribute('data-has-value')).toBe('true');
    expect(clearBtn.hidden).toBe(false);

    // IME composition Enter/Escape must be ignored
    input.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', isComposing: true, bubbles: true, cancelable: true })
    );
    input.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', keyCode: 229, bubbles: true, cancelable: true })
    );
    expect(submits).toEqual([]);
    expect(clears).toEqual([]);
    expect(input.value).toBe('  dialog  ');

    // Real Enter emits trimmed mk-submit
    input.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })
    );
    expect(submits).toEqual([{ value: 'dialog' }]);

    // Escape clears, hides button, emits mk-clear, and restores focus to input
    clearBtn.focus();
    input.focus();
    input.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })
    );
    expect(input.value).toBe('');
    expect(search.getAttribute('data-has-value')).toBe('false');
    expect(clearBtn.hidden).toBe(true);
    expect(clears).toEqual([{ previousValue: '  dialog  ' }]);
    expect(document.activeElement).toBe(input);
  });

  it('handles clear button click and disabled/readonly guards on mk-wc-search-field', () => {
    const search = document.createElement(MONOK_SEARCH_FIELD_TAG) as MonokSearchFieldElement;
    search.setAttribute('value', 'swatch');

    const input = document.createElement('input');
    input.type = 'search';
    const clearBtn = document.createElement('button');
    clearBtn.type = 'button';
    clearBtn.setAttribute('data-part', 'clear');
    search.append(input, clearBtn);
    document.body.appendChild(search);

    const clears: string[] = [];
    const submits: string[] = [];
    search.addEventListener('mk-clear', (ev) => {
      clears.push((ev as CustomEvent<MonokSearchClearDetail>).detail.previousValue);
    });
    search.addEventListener('mk-submit', (ev) => {
      submits.push((ev as CustomEvent<MonokSearchSubmitDetail>).detail.value);
    });

    // Readonly blocks clear & Escape while keeping input readOnly and hiding clear button
    search.setAttribute('readonly', '');
    expect(input.readOnly).toBe(true);
    expect(clearBtn.hidden).toBe(true);
    expect(search.clear()).toBe(false);
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(input.value).toBe('swatch');
    expect(clears).toEqual([]);

    // Removing readonly enables clear button click
    search.removeAttribute('readonly');
    expect(input.readOnly).toBe(false);
    expect(clearBtn.hidden).toBe(false);
    clearBtn.click();
    expect(input.value).toBe('');
    expect(clears).toEqual(['swatch']);
    expect(document.activeElement).toBe(input);

    // Disabled blocks submit and clear
    search.setAttribute('value', 'locked');
    search.setAttribute('disabled', '');
    expect(input.disabled).toBe(true);
    expect(clearBtn.disabled).toBe(true);
    expect(search.submit()).toBe(false);
    expect(search.clear()).toBe(false);
    expect(submits).toEqual([]);
  });

  it('registers Wave 35 elements idempotently', () => {
    expect(customElements.get(MONOK_SEARCH_FIELD_TAG)).toBeDefined();
    expect(customElements.get(MONOK_COLOR_SWATCH_PICKER_TAG)).toBeDefined();
    expect(registerMonokSearchField()).toBe(false);
    expect(registerMonokColorSwatchPicker()).toBe(false);
  });

  it('supports RTL arrows, columns ArrowUp/ArrowDown, Home/End, disabled skip, and Enter/Space on mk-wc-color-swatch-picker', () => {
    const dirWrap = document.createElement('div');
    dirWrap.setAttribute('dir', 'ltr');

    const picker = document.createElement(
      MONOK_COLOR_SWATCH_PICKER_TAG
    ) as MonokColorSwatchPickerElement;
    picker.setAttribute('columns', '2');
    picker.setAttribute('value', '#0062d6');

    const defs = [
      { value: '#0062d6', label: 'Cobalt', disabled: false },
      { value: '#14803c', label: 'Emerald', disabled: true },
      { value: '#f59e0b', label: 'Amber', disabled: false },
      { value: '#111318', label: 'Ink', disabled: false },
    ];
    const buttons = defs.map((def) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('data-part', 'swatch');
      btn.setAttribute('data-value', def.value);
      btn.setAttribute('data-label', def.label);
      if (def.disabled) btn.disabled = true;
      return btn;
    });

    picker.append(...buttons);
    dirWrap.appendChild(picker);
    document.body.appendChild(dirWrap);

    // Non-destructive identity and normalized hex state
    expect(picker.children[0]).toBe(buttons[0]);
    expect(picker.getAttribute('role')).toBe('radiogroup');
    expect(picker.getAttribute('data-columns')).toBe('2');
    expect(buttons[0]!.getAttribute('aria-checked')).toBe('true');
    expect(buttons[0]!.getAttribute('data-selected')).toBe('true');
    expect(buttons[1]!.getAttribute('aria-disabled')).toBe('true');
    expect(buttons[0]!.getAttribute('tabindex')).toBe('0');
    expect(buttons[2]!.getAttribute('tabindex')).toBe('-1');

    const changes: MonokColorSwatchChangeDetail[] = [];
    picker.addEventListener('mk-change', (ev) => {
      changes.push((ev as CustomEvent<MonokColorSwatchChangeDetail>).detail);
    });

    // LTR ArrowRight skips disabled swatch 1 -> lands on swatch 2 (Amber)
    buttons[0]!.focus();
    buttons[0]!.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true })
    );
    expect(document.activeElement).toBe(buttons[2]);

    // End -> swatch 3 (Ink), ArrowUp (columns=2) hits disabled swatch 1 -> skips to swatch 0
    buttons[2]!.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'End', bubbles: true, cancelable: true })
    );
    expect(document.activeElement).toBe(buttons[3]);
    buttons[3]!.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true, cancelable: true })
    );
    expect(document.activeElement).toBe(buttons[0]);

    // ArrowDown (columns=2) -> swatch 2 (Amber); Enter selects Amber
    buttons[0]!.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true })
    );
    expect(document.activeElement).toBe(buttons[2]);
    buttons[2]!.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })
    );
    expect(picker.value).toBe('#F59E0B');
    expect(buttons[2]!.getAttribute('aria-checked')).toBe('true');
    expect(buttons[2]!.getAttribute('data-selected')).toBe('true');
    expect(buttons[0]!.getAttribute('aria-checked')).toBe('false');

    // RTL mirroring: ArrowLeft advances forward (2 -> 3), Space selects Ink
    dirWrap.setAttribute('dir', 'rtl');
    picker.refresh();
    expect(picker.getAttribute('data-dir')).toBe('rtl');
    buttons[2]!.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true, cancelable: true })
    );
    expect(document.activeElement).toBe(buttons[3]);
    buttons[3]!.dispatchEvent(
      new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true })
    );
    expect(picker.value).toBe('#111318');

    // Home jumps back to first enabled swatch (0), ArrowRight in RTL moves backward (stays at 0)
    buttons[3]!.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Home', bubbles: true, cancelable: true })
    );
    expect(document.activeElement).toBe(buttons[0]);

    expect(changes).toEqual([
      { value: '#F59E0B', label: 'Amber', index: 2 },
      { value: '#111318', label: 'Ink', index: 3 },
    ]);
  });

  it('normalizes 3-digit hex and blocks selection when disabled on mk-wc-color-swatch-picker', () => {
    const picker = document.createElement(
      MONOK_COLOR_SWATCH_PICKER_TAG
    ) as MonokColorSwatchPickerElement;
    picker.setAttribute('value', '#fff');
    const b1 = document.createElement('button');
    b1.type = 'button';
    b1.setAttribute('data-part', 'swatch');
    b1.setAttribute('data-value', '#ffffff');
    const b2 = document.createElement('button');
    b2.type = 'button';
    b2.setAttribute('data-part', 'swatch');
    b2.setAttribute('data-value', '#000');
    picker.append(b1, b2);
    document.body.appendChild(picker);

    expect(b1.getAttribute('aria-checked')).toBe('true');
    expect(b1.getAttribute('aria-label')).toBe('#FFFFFF');
    expect(picker.select('#000')).toBe(true);
    expect(b2.getAttribute('data-selected')).toBe('true');

    picker.setAttribute('disabled', '');
    expect(picker.select('#fff')).toBe(false);
    b1.click();
    expect(picker.value).toBe('#000000');
  });

  it('guards disconnected attributeChangedCallback on Wave 36 WC elements', () => {
    const rail = document.createElement(MONOK_NAVIGATION_RAIL_TAG) as MonokNavigationRailElement;
    rail.setAttribute('mode', 'expanded');
    rail.setAttribute('active', 'inbox');
    expect(rail.hasAttribute('role')).toBe(false);
    expect(rail.hasAttribute('data-mode')).toBe(false);

    const range = document.createElement(MONOK_RANGE_SLIDER_TAG) as MonokRangeSliderElement;
    range.setAttribute('start', '20');
    range.setAttribute('end', '80');
    range.setAttribute('min-distance', '10');
    expect(range.hasAttribute('role')).toBe(false);
    expect(range.hasAttribute('data-start')).toBe(false);
  });

  it('registers Wave 36 elements idempotently', () => {
    expect(customElements.get(MONOK_NAVIGATION_RAIL_TAG)).toBeDefined();
    expect(customElements.get(MONOK_RANGE_SLIDER_TAG)).toBeDefined();
    expect(registerMonokNavigationRail()).toBe(false);
    expect(registerMonokRangeSlider()).toBe(false);
  });

  it('syncs mode, toggle aria-expanded, and aria-current="page" non-destructively on mk-wc-navigation-rail', () => {
    const rail = document.createElement(MONOK_NAVIGATION_RAIL_TAG) as MonokNavigationRailElement;
    rail.setAttribute('mode', 'medium');
    rail.setAttribute('active', 'home');
    rail.setAttribute('label', 'App navigation');

    const toggle = document.createElement('button');
    toggle.setAttribute('data-part', 'toggle');
    toggle.textContent = 'Expand';

    const home = document.createElement('button');
    home.setAttribute('data-part', 'item');
    home.setAttribute('data-value', 'home');
    home.textContent = 'Home';

    const search = document.createElement('button');
    search.setAttribute('data-part', 'item');
    search.setAttribute('data-value', 'search');
    search.disabled = true;
    search.textContent = 'Search';

    const settings = document.createElement('button');
    settings.setAttribute('data-part', 'item');
    settings.setAttribute('data-value', 'settings');
    settings.textContent = 'Settings';

    rail.append(toggle, home, search, settings);
    document.body.appendChild(rail);

    // Non-destructive child identity
    expect(rail.children[0]).toBe(toggle);
    expect(rail.children[1]).toBe(home);
    expect(rail.getAttribute('role')).toBe('navigation');
    expect(rail.getAttribute('aria-label')).toBe('App navigation');
    expect(rail.getAttribute('data-mode')).toBe('medium');
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(toggle.hidden).toBe(false);
    expect(home.getAttribute('aria-current')).toBe('page');
    expect(settings.hasAttribute('aria-current')).toBe(false);
    expect(home.getAttribute('tabindex')).toBe('0');
    expect(search.getAttribute('tabindex')).toBe('-1');
    expect(settings.getAttribute('tabindex')).toBe('-1');

    const events: MonokNavigationRailChangeDetail[] = [];
    rail.addEventListener('mk-change', (ev) => {
      events.push((ev as CustomEvent<MonokNavigationRailChangeDetail>).detail);
    });

    // Toggle expands to expanded and updates aria-expanded
    toggle.click();
    expect(rail.mode).toBe('expanded');
    expect(rail.getAttribute('data-mode')).toBe('expanded');
    expect(toggle.getAttribute('aria-expanded')).toBe('true');

    // Compact mode hides/disables toggle and blocks toggleExpanded()
    rail.setAttribute('mode', 'compact');
    expect(toggle.hidden).toBe(true);
    expect(toggle.disabled).toBe(true);
    expect(rail.toggleExpanded()).toBe(false);

    // Selecting settings updates aria-current and emits mk-change
    settings.click();
    expect(rail.active).toBe('settings');
    expect(home.hasAttribute('aria-current')).toBe(false);
    expect(settings.getAttribute('aria-current')).toBe('page');
    expect(rail.select('search')).toBe(false);

    expect(events).toEqual([
      { activeId: 'home', mode: 'expanded', source: 'toggle' },
      { activeId: 'settings', mode: 'compact', source: 'item' },
    ]);
  });

  it('supports roving Arrow/Home/End focus, disabled skip, RTL compact arrows, and disabled guard on mk-wc-navigation-rail', () => {
    const dirWrap = document.createElement('div');
    dirWrap.setAttribute('dir', 'ltr');

    const rail = document.createElement(MONOK_NAVIGATION_RAIL_TAG) as MonokNavigationRailElement;
    rail.setAttribute('mode', 'compact');

    const i1 = document.createElement('button');
    i1.setAttribute('data-part', 'item');
    i1.setAttribute('data-value', 'overview');
    const i2 = document.createElement('button');
    i2.setAttribute('data-part', 'item');
    i2.setAttribute('data-value', 'locked');
    i2.disabled = true;
    const i3 = document.createElement('button');
    i3.setAttribute('data-part', 'item');
    i3.setAttribute('data-value', 'inbox');

    rail.append(i1, i2, i3);
    dirWrap.appendChild(rail);
    document.body.appendChild(dirWrap);

    i1.focus();
    i1.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true }));
    expect(document.activeElement).toBe(i3);

    i3.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true, cancelable: true }));
    expect(document.activeElement).toBe(i1);

    i1.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true, cancelable: true }));
    expect(document.activeElement).toBe(i3);

    // RTL compact mode flips ArrowLeft -> next (wraps to overview), ArrowRight -> prev (inbox)
    dirWrap.setAttribute('dir', 'rtl');
    rail.refresh();
    expect(rail.getAttribute('data-dir')).toBe('rtl');
    i3.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true, cancelable: true }));
    expect(document.activeElement).toBe(i1);
    i1.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
    expect(document.activeElement).toBe(i3);

    // Enter activates focused item
    i3.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    expect(rail.active).toBe('inbox');
    expect(i3.getAttribute('aria-current')).toBe('page');

    // Disabled freezes selection
    rail.setAttribute('disabled', '');
    expect(rail.select('overview')).toBe(false);
    expect(i1.getAttribute('tabindex')).toBe('-1');
    expect(i3.getAttribute('tabindex')).toBe('-1');
  });

  it('wires dual independent role="slider" thumbs with logical insetInlineStart on mk-wc-range-slider', () => {
    const slider = document.createElement(MONOK_RANGE_SLIDER_TAG) as MonokRangeSliderElement;
    slider.setAttribute('min', '0');
    slider.setAttribute('max', '100');
    slider.setAttribute('step', '5');
    slider.setAttribute('min-distance', '10');
    slider.setAttribute('start', '20');
    slider.setAttribute('end', '80');
    slider.setAttribute('label', 'Price range');

    const track = document.createElement('div');
    track.setAttribute('data-part', 'track');
    const range = document.createElement('div');
    range.setAttribute('data-part', 'range');
    const startThumb = document.createElement('div');
    startThumb.setAttribute('data-thumb', 'start');
    const endThumb = document.createElement('div');
    endThumb.setAttribute('data-thumb', 'end');
    track.append(range, startThumb, endThumb);
    slider.appendChild(track);
    document.body.appendChild(slider);

    expect(slider.firstChild).toBe(track);
    expect(slider.getAttribute('role')).toBe('group');
    expect(slider.getAttribute('aria-label')).toBe('Price range');
    expect(startThumb.getAttribute('role')).toBe('slider');
    expect(startThumb.getAttribute('aria-valuemin')).toBe('0');
    expect(startThumb.getAttribute('aria-valuemax')).toBe('70');
    expect(startThumb.getAttribute('aria-valuenow')).toBe('20');
    expect(startThumb.style.insetInlineStart).toBe('20%');
    expect(endThumb.getAttribute('role')).toBe('slider');
    expect(endThumb.getAttribute('aria-valuemin')).toBe('30');
    expect(endThumb.getAttribute('aria-valuemax')).toBe('100');
    expect(endThumb.getAttribute('aria-valuenow')).toBe('80');
    expect(endThumb.style.insetInlineStart).toBe('80%');
    expect(range.style.insetInlineStart).toBe('20%');
    expect(range.style.inlineSize).toBe('60%');
  });

  it('enforces non-crossing min-distance clamp, PageUp/PageDown, and Home/End on mk-wc-range-slider', () => {
    const slider = document.createElement(MONOK_RANGE_SLIDER_TAG) as MonokRangeSliderElement;
    slider.setAttribute('min', '0');
    slider.setAttribute('max', '100');
    slider.setAttribute('step', '1');
    slider.setAttribute('min-distance', '15');
    slider.setAttribute('start', '30');
    slider.setAttribute('end', '60');

    const startThumb = document.createElement('div');
    startThumb.setAttribute('data-thumb', 'start');
    const endThumb = document.createElement('div');
    endThumb.setAttribute('data-thumb', 'end');
    slider.append(startThumb, endThumb);
    document.body.appendChild(slider);

    const events: MonokRangeSliderChangeDetail[] = [];
    slider.addEventListener('mk-change', (ev) => {
      events.push((ev as CustomEvent<MonokRangeSliderChangeDetail>).detail);
    });

    // End on start thumb clamps to end - minDistance (45)
    startThumb.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true, cancelable: true }));
    expect(slider.start).toBe(45);
    expect(slider.end).toBe(60);

    // Home on end thumb clamps to start + minDistance (60) -> unchanged, no extra event
    endThumb.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true, cancelable: true }));
    expect(slider.end).toBe(60);

    // PageUp on end thumb adds step*10 (10 -> 70)
    endThumb.dispatchEvent(new KeyboardEvent('keydown', { key: 'PageUp', bubbles: true, cancelable: true }));
    expect(slider.end).toBe(70);

    // PageDown on start thumb subtracts 10 (45 -> 35)
    startThumb.dispatchEvent(new KeyboardEvent('keydown', { key: 'PageDown', bubbles: true, cancelable: true }));
    expect(slider.start).toBe(35);

    // Programmatic crossing attempt clamps cleanly
    slider.setThumb('start', 99);
    expect(slider.start).toBe(55);
    expect(slider.setThumb('end', 10)).toBe(false);
    expect(slider.end).toBe(70);
    // Moving end down from 90 to 10 clamps to start + minDistance (70)
    slider.setThumb('end', 90);
    expect(slider.end).toBe(90);
    slider.setThumb('end', 10);
    expect(slider.end).toBe(70);

    expect(events).toEqual([
      { start: 45, end: 60, activeThumb: 'start' },
      { start: 45, end: 70, activeThumb: 'end' },
      { start: 35, end: 70, activeThumb: 'start' },
      { start: 55, end: 70, activeThumb: 'start' },
      { start: 55, end: 90, activeThumb: 'end' },
      { start: 55, end: 70, activeThumb: 'end' },
    ]);
  });

  it('mirrors ArrowLeft/ArrowRight in RTL and respects disabled on mk-wc-range-slider', () => {
    const dirWrap = document.createElement('div');
    dirWrap.setAttribute('dir', 'rtl');

    const slider = document.createElement(MONOK_RANGE_SLIDER_TAG) as MonokRangeSliderElement;
    slider.setAttribute('min', '0');
    slider.setAttribute('max', '100');
    slider.setAttribute('step', '5');
    slider.setAttribute('start', '20');
    slider.setAttribute('end', '80');

    const startThumb = document.createElement('div');
    startThumb.setAttribute('data-thumb', 'start');
    const endThumb = document.createElement('div');
    endThumb.setAttribute('data-thumb', 'end');
    slider.append(startThumb, endThumb);
    dirWrap.appendChild(slider);
    document.body.appendChild(dirWrap);

    expect(slider.getAttribute('data-dir')).toBe('rtl');
    // RTL ArrowLeft increments (+5), ArrowRight decrements (-5)
    startThumb.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true, cancelable: true }));
    expect(slider.start).toBe(25);
    expect(startThumb.style.insetInlineStart).toBe('25%');
    startThumb.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
    expect(slider.start).toBe(20);

    endThumb.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true, cancelable: true }));
    expect(slider.end).toBe(85);
    endThumb.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
    expect(slider.end).toBe(80);

    // Disabled freezes keyboard and programmatic changes
    slider.setAttribute('disabled', '');
    expect(startThumb.getAttribute('tabindex')).toBe('-1');
    expect(endThumb.getAttribute('aria-disabled')).toBe('true');
    startThumb.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true, cancelable: true }));
    expect(slider.setThumb('end', 95)).toBe(false);
    expect(slider.start).toBe(20);
    expect(slider.end).toBe(80);
  });

  it('ignores non-finite attribute updates on mk-wc-range-slider', () => {
    const slider = document.createElement(MONOK_RANGE_SLIDER_TAG) as MonokRangeSliderElement;
    slider.setAttribute('start', '25');
    slider.setAttribute('end', '75');
    const startThumb = document.createElement('div');
    startThumb.setAttribute('data-thumb', 'start');
    const endThumb = document.createElement('div');
    endThumb.setAttribute('data-thumb', 'end');
    slider.append(startThumb, endThumb);
    document.body.appendChild(slider);

    slider.setAttribute('start', 'not-a-number');
    slider.setAttribute('end', 'Infinity');
    expect(slider.start).toBe(25);
    expect(slider.end).toBe(75);
    expect(slider.setThumb('start', Number.NaN)).toBe(false);
    expect(slider.start).toBe(25);
  });

  it('guards disconnected attributeChangedCallback on Wave 37 WC elements', () => {
    const angle = document.createElement(MONOK_ANGLE_SLIDER_TAG) as MonokAngleSliderElement;
    angle.setAttribute('value', '90');
    angle.setAttribute('wrap', 'false');
    expect(angle.hasAttribute('data-scope')).toBe(false);
    expect(angle.style.getPropertyValue('--mk-angle')).toBe('');

    const grid = document.createElement(MONOK_GRID_LIST_TAG) as MonokGridListElement;
    grid.setAttribute('selection-mode', 'multiple');
    grid.setAttribute('selected', 'a,b');
    expect(grid.hasAttribute('role')).toBe(false);
    expect(grid.hasAttribute('data-selection-mode')).toBe(false);
  });

  it('registers Wave 37 elements idempotently', () => {
    expect(customElements.get(MONOK_ANGLE_SLIDER_TAG)).toBeDefined();
    expect(customElements.get(MONOK_GRID_LIST_TAG)).toBeDefined();
    expect(registerMonokAngleSlider()).toBe(false);
    expect(registerMonokGridList()).toBe(false);
  });

  it('computes 12-o-clock clockwise pointer angles and updates --mk-angle and readout on mk-wc-angle-slider', () => {
    const angle = document.createElement(MONOK_ANGLE_SLIDER_TAG) as MonokAngleSliderElement;
    angle.setAttribute('min', '0');
    angle.setAttribute('max', '360');
    angle.setAttribute('step', '1');
    angle.setAttribute('label', 'Hue rotation');

    const thumb = document.createElement('div');
    thumb.setAttribute('data-part', 'thumb');
    const readout = document.createElement('span');
    readout.setAttribute('data-part', 'value');
    angle.append(thumb, readout);
    document.body.appendChild(angle);

    // Non-destructive child identity
    expect(angle.children[0]).toBe(thumb);
    expect(angle.children[1]).toBe(readout);
    expect(thumb.getAttribute('role')).toBe('slider');
    expect(thumb.getAttribute('aria-label')).toBe('Hue rotation');
    expect(thumb.getAttribute('aria-valuemin')).toBe('0');
    expect(thumb.getAttribute('aria-valuemax')).toBe('360');
    expect(thumb.getAttribute('aria-valuenow')).toBe('0');
    expect(thumb.getAttribute('aria-valuetext')).toBe('0°');
    expect(angle.style.getPropertyValue('--mk-angle')).toBe('0deg');
    expect(thumb.style.getPropertyValue('--mk-angle')).toBe('0deg');
    expect(readout.textContent).toBe('0°');

    const seen: number[] = [];
    angle.addEventListener('mk-change', (ev) => {
      seen.push((ev as CustomEvent<MonokAngleSliderChangeDetail>).detail.value);
    });

    // 3 o'clock = 90°, 6 o'clock = 180°, 9 o'clock = 270°, 12 o'clock = 0°
    expect(angle.setFromPointer(10, 0)).toBe(true);
    expect(angle.value).toBe(90);
    expect(angle.style.getPropertyValue('--mk-angle')).toBe('90deg');
    expect(readout.textContent).toBe('90°');

    expect(angle.setFromPointer(0, 10)).toBe(true);
    expect(angle.value).toBe(180);

    expect(angle.setFromPointer(-10, 0)).toBe(true);
    expect(angle.value).toBe(270);

    // Center (0, 0) and non-finite inputs ignored
    expect(angle.setFromPointer(0, 0)).toBe(false);
    expect(angle.setFromPointer(Number.NaN, 5)).toBe(false);
    expect(angle.setFromPointer(5, Number.POSITIVE_INFINITY)).toBe(false);
    expect(angle.value).toBe(270);

    expect(angle.setFromPointer(0, -10)).toBe(true);
    expect(angle.value).toBe(0);
    expect(seen).toEqual([90, 180, 270, 0]);
  });

  it('handles wrap/clamp, Shift 10x, PageUp/PageDown, Home/End, disabled, and readonly on mk-wc-angle-slider', () => {
    const angle = document.createElement(MONOK_ANGLE_SLIDER_TAG) as MonokAngleSliderElement;
    angle.setAttribute('value', '0');
    angle.setAttribute('step', '1');
    angle.setAttribute('large-step', '45');
    const thumb = document.createElement('div');
    thumb.setAttribute('data-part', 'thumb');
    angle.appendChild(thumb);
    document.body.appendChild(angle);

    // Wrap mode: ArrowLeft from 0 wraps to 359, ArrowRight wraps back to 0
    thumb.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true, cancelable: true }));
    expect(angle.value).toBe(359);
    thumb.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
    expect(angle.value).toBe(0);

    // Shift+ArrowUp = +10, PageUp = +45, PageDown = -45, Shift+ArrowDown = -10
    thumb.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', shiftKey: true, bubbles: true, cancelable: true }));
    expect(angle.value).toBe(10);
    thumb.dispatchEvent(new KeyboardEvent('keydown', { key: 'PageUp', bubbles: true, cancelable: true }));
    expect(angle.value).toBe(55);
    thumb.dispatchEvent(new KeyboardEvent('keydown', { key: 'PageDown', bubbles: true, cancelable: true }));
    expect(angle.value).toBe(10);
    thumb.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', shiftKey: true, bubbles: true, cancelable: true }));
    expect(angle.value).toBe(0);

    // End in wrap mode = max - step (359); Home = min (0)
    thumb.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true, cancelable: true }));
    expect(angle.value).toBe(359);
    thumb.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true, cancelable: true }));
    expect(angle.value).toBe(0);

    // Clamp mode (wrap="false")
    angle.setAttribute('wrap', 'false');
    thumb.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true, cancelable: true }));
    expect(angle.value).toBe(0);
    thumb.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true, cancelable: true }));
    expect(angle.value).toBe(360);

    // Non-finite attribute update ignored
    angle.setAttribute('value', 'not-a-number');
    expect(angle.value).toBe(360);

    // Readonly blocks keyboard & pointer
    angle.setAttribute('readonly', '');
    expect(thumb.getAttribute('aria-readonly')).toBe('true');
    thumb.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true, cancelable: true }));
    expect(angle.setFromPointer(10, 0)).toBe(false);
    expect(angle.value).toBe(360);

    // Disabled sets tabindex="-1" and blocks interaction
    angle.removeAttribute('readonly');
    angle.setAttribute('disabled', '');
    expect(thumb.getAttribute('tabindex')).toBe('-1');
    expect(thumb.getAttribute('aria-disabled')).toBe('true');
    thumb.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true, cancelable: true }));
    expect(angle.value).toBe(360);
  });

  it('supports roving Arrow/Home/End skipping disabled items and wrap-around typeahead on mk-wc-grid-list', () => {
    const grid = document.createElement(MONOK_GRID_LIST_TAG) as MonokGridListElement;
    grid.setAttribute('label', 'Files');

    const rows = [
      { id: 'r1', text: 'Alpha.md', disabled: false },
      { id: 'r2', text: 'Beta.md', disabled: true },
      { id: 'r3', text: 'Gamma.md', disabled: false },
      { id: 'r4', text: 'Delta.md', disabled: false },
    ].map((spec) => {
      const el = document.createElement('div');
      el.setAttribute('data-part', 'item');
      el.setAttribute('data-id', spec.id);
      el.setAttribute('data-text', spec.text);
      if (spec.disabled) el.setAttribute('disabled', '');
      el.textContent = spec.text;
      return el;
    });

    grid.append(...rows);
    document.body.appendChild(grid);

    // Non-destructive child identity & ARIA defaults
    expect(grid.children[0]).toBe(rows[0]);
    expect(grid.getAttribute('role')).toBe('grid');
    expect(grid.getAttribute('aria-label')).toBe('Files');
    expect(rows[0]!.getAttribute('role')).toBe('row');
    expect(rows[0]!.getAttribute('tabindex')).toBe('0');
    expect(rows[1]!.getAttribute('tabindex')).toBe('-1');
    expect(rows[1]!.getAttribute('aria-disabled')).toBe('true');
    expect(rows[0]!.hasAttribute('aria-selected')).toBe(false);

    // ArrowDown skips disabled r2 -> r3
    rows[0]!.focus();
    rows[0]!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true }));
    expect(document.activeElement).toBe(rows[2]);

    // End -> r4, Home -> r1
    rows[2]!.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true, cancelable: true }));
    expect(document.activeElement).toBe(rows[3]);
    rows[3]!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true, cancelable: true }));
    expect(document.activeElement).toBe(rows[0]);

    // Typeahead 'g' jumps to Gamma (r3), skipping disabled Beta if 'b' pressed
    rows[0]!.dispatchEvent(new KeyboardEvent('keydown', { key: 'g', bubbles: true, cancelable: true }));
    expect(document.activeElement).toBe(rows[2]);
  });

  it('handles Shift+Arrow range select, Ctrl/Cmd+A, Space/Enter, and mk-selection-change on mk-wc-grid-list', () => {
    const grid = document.createElement(MONOK_GRID_LIST_TAG) as MonokGridListElement;
    grid.setAttribute('selection-mode', 'multiple');

    const rows = [
      { id: 'a', text: 'One', disabled: false },
      { id: 'b', text: 'Two', disabled: true },
      { id: 'c', text: 'Three', disabled: false },
      { id: 'd', text: 'Four', disabled: false },
    ].map((spec) => {
      const el = document.createElement('div');
      el.setAttribute('data-part', 'item');
      el.setAttribute('data-id', spec.id);
      el.setAttribute('data-text', spec.text);
      if (spec.disabled) el.setAttribute('aria-disabled', 'true');
      return el;
    });
    grid.append(...rows);
    document.body.appendChild(grid);

    const selections: string[][] = [];
    const activated: string[] = [];
    grid.addEventListener('mk-selection-change', (ev) => {
      selections.push((ev as CustomEvent<MonokGridListSelectionChangeDetail>).detail.selectedIds);
    });
    grid.addEventListener('mk-activate', (ev) => {
      activated.push((ev as CustomEvent<MonokGridListActivateDetail>).detail.id);
    });

    expect(grid.getAttribute('aria-multiselectable')).toBe('true');

    // Shift+ArrowDown from 'a' skips disabled 'b' and range-selects ['a', 'c']
    rows[0]!.focus();
    rows[0]!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', shiftKey: true, bubbles: true, cancelable: true }));
    expect(grid.selectedIds).toEqual(['a', 'c']);
    expect(rows[0]!.getAttribute('aria-selected')).toBe('true');
    expect(rows[2]!.getAttribute('aria-selected')).toBe('true');

    // Ctrl+A selects all enabled items (skips disabled 'b')
    rows[2]!.dispatchEvent(new KeyboardEvent('keydown', { key: 'a', ctrlKey: true, bubbles: true, cancelable: true }));
    expect(grid.selectedIds).toEqual(['a', 'c', 'd']);

    // Escape clears selection
    rows[2]!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    expect(grid.selectedIds).toEqual([]);

    // Space toggles current item ('c'), Enter toggles off and emits mk-activate
    rows[2]!.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true }));
    expect(grid.selectedIds).toEqual(['c']);
    rows[2]!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    expect(grid.selectedIds).toEqual([]);
    expect(activated).toEqual(['c']);
    expect(selections).toEqual([['a', 'c'], ['a', 'c', 'd'], [], ['c'], []]);
  });

  it('tracks data-inner-focus with ArrowRight/ArrowLeft/Escape and supports single selection on mk-wc-grid-list', () => {
    const grid = document.createElement(MONOK_GRID_LIST_TAG) as MonokGridListElement;
    grid.setAttribute('selection-mode', 'single');

    const r1 = document.createElement('div');
    r1.setAttribute('data-part', 'item');
    r1.setAttribute('data-id', 'doc-1');
    const actionBtn = document.createElement('button');
    actionBtn.textContent = 'Open';
    r1.appendChild(actionBtn);

    const r2 = document.createElement('div');
    r2.setAttribute('data-part', 'item');
    r2.setAttribute('data-id', 'doc-2');
    r2.textContent = 'Second';

    grid.append(r1, r2);
    document.body.appendChild(grid);

    // ArrowRight enables inner-focus on focused row; Escape clears inner-focus first without clearing selection
    r1.focus();
    r1.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true }));
    expect(grid.selectedIds).toEqual(['doc-1']);

    r1.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
    expect(grid.innerFocus).toBe(true);
    expect(r1.getAttribute('data-inner-focus')).toBe('true');

    r1.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    expect(grid.innerFocus).toBe(false);
    expect(r1.hasAttribute('data-inner-focus')).toBe(false);
    expect(grid.selectedIds).toEqual(['doc-1']);

    // ArrowRight then ArrowLeft exits inner-focus
    r1.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
    expect(grid.innerFocus).toBe(true);
    r1.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true, cancelable: true }));
    expect(grid.innerFocus).toBe(false);

    // Single selection mode replaces previous selection when selecting doc-2
    r2.click();
    expect(grid.selectedIds).toEqual(['doc-2']);
    expect(r1.getAttribute('aria-selected')).toBe('false');
    expect(r2.getAttribute('aria-selected')).toBe('true');
  });

  it('guards disconnected attributeChangedCallback and registers Wave 38 WC elements idempotently', () => {
    const sw = document.createElement(MONOK_STOPWATCH_TAG) as MonokStopwatchElement;
    sw.setAttribute('elapsed-ms', '1500');
    sw.setAttribute('label', 'Session timer');
    expect(sw.hasAttribute('data-scope')).toBe(false);
    expect(sw.hasAttribute('data-formatted')).toBe(false);

    const rec = document.createElement(MONOK_SHORTCUT_RECORDER_TAG) as MonokShortcutRecorderElement;
    rec.setAttribute('binding', 'Mod+K');
    rec.setAttribute('platform', 'mac');
    rec.setAttribute('reserved', 'Ctrl+P');
    expect(rec.hasAttribute('data-scope')).toBe(false);
    expect(rec.hasAttribute('data-binding')).toBe(false);

    expect(registerMonokStopwatch()).toBe(false);
    expect(registerMonokShortcutRecorder()).toBe(false);
  });

  it('formats MM:SS.cc, emits mk-lap deltas and mk-change, and preserves DOM nodes on mk-wc-stopwatch', () => {
    vi.useFakeTimers();
    try {
      const sw = document.createElement(MONOK_STOPWATCH_TAG) as MonokStopwatchElement;
      sw.setAttribute('interval-ms', '50');
      const display = document.createElement('div');
      display.setAttribute('data-part', 'display');
      const toggleBtn = document.createElement('button');
      toggleBtn.type = 'button';
      toggleBtn.setAttribute('data-part', 'toggle');
      const lapBtn = document.createElement('button');
      lapBtn.type = 'button';
      lapBtn.setAttribute('data-part', 'lap');
      const resetBtn = document.createElement('button');
      resetBtn.type = 'button';
      resetBtn.setAttribute('data-part', 'reset');
      const lapsList = document.createElement('ol');
      lapsList.setAttribute('data-part', 'laps');
      const hostNote = document.createElement('li');
      hostNote.textContent = 'Host header row';
      lapsList.appendChild(hostNote);

      sw.append(display, toggleBtn, lapBtn, resetBtn, lapsList);
      document.body.appendChild(sw);

      expect(sw.firstChild).toBe(display);
      expect(display.textContent).toBe('00:00.00');
      expect(display.getAttribute('role')).toBe('timer');
      expect(toggleBtn.textContent).toBe('Start');

      const laps: MonokStopwatchLap[] = [];
      const changes: MonokStopwatchChangeDetail[] = [];
      sw.addEventListener('mk-lap', (ev) => {
        laps.push((ev as CustomEvent<MonokStopwatchLap>).detail);
      });
      sw.addEventListener('mk-change', (ev) => {
        changes.push((ev as CustomEvent<MonokStopwatchChangeDetail>).detail);
      });

      toggleBtn.click();
      expect(sw.running).toBe(true);
      expect(toggleBtn.textContent).toBe('Pause');
      expect(toggleBtn.getAttribute('aria-pressed')).toBe('true');

      vi.advanceTimersByTime(1250);
      expect(sw.elapsedMs).toBe(1250);
      expect(display.textContent).toBe('00:01.25');

      lapBtn.click();
      vi.advanceTimersByTime(61000);
      lapBtn.click();

      expect(sw.formatted).toBe('01:02.25');
      expect(laps).toEqual([
        { index: 1, totalMs: 1250, deltaMs: 1250 },
        { index: 2, totalMs: 62250, deltaMs: 61000 },
      ]);
      expect(lapsList.querySelectorAll('[data-mk-generated="true"]').length).toBe(2);

      // Pause freezes elapsed time
      sw.toggle();
      expect(sw.running).toBe(false);
      vi.advanceTimersByTime(500);
      expect(sw.elapsedMs).toBe(62250);

      // Reset clears elapsed & generated lap rows while keeping host-owned rows intact
      resetBtn.click();
      expect(sw.elapsedMs).toBe(0);
      expect(display.textContent).toBe('00:00.00');
      expect(lapsList.contains(hostNote)).toBe(true);
      expect(lapsList.querySelectorAll('[data-mk-generated="true"]').length).toBe(0);
      expect(changes.length).toBeGreaterThanOrEqual(4);
    } finally {
      vi.useRealTimers();
    }
  });

  it('cleans up active interval on disconnectedCallback and respects disabled on mk-wc-stopwatch', () => {
    vi.useFakeTimers();
    try {
      const sw = document.createElement(MONOK_STOPWATCH_TAG) as MonokStopwatchElement;
      sw.setAttribute('interval-ms', '25');
      document.body.appendChild(sw);

      expect(sw.start()).toBe(true);
      vi.advanceTimersByTime(100);
      expect(sw.elapsedMs).toBe(100);

      // Disconnecting clears timer so no further ticks accumulate
      sw.remove();
      expect(sw.running).toBe(false);
      vi.advanceTimersByTime(500);
      expect(sw.elapsedMs).toBe(100);

      // Reconnect with disabled blocks start and lap
      sw.setAttribute('disabled', '');
      document.body.appendChild(sw);
      expect(sw.start()).toBe(false);
      expect(sw.lap()).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });

  it('ignores non-finite elapsed-ms and supports programmatic start/pause/lap/reset on mk-wc-stopwatch', () => {
    const sw = document.createElement(MONOK_STOPWATCH_TAG) as MonokStopwatchElement;
    document.body.appendChild(sw);

    sw.setAttribute('elapsed-ms', 'not-a-number');
    expect(sw.elapsedMs).toBe(0);

    sw.elapsedMs = 90540;
    expect(sw.formatted).toBe('01:30.54');

    const first = sw.lap();
    expect(first).toEqual({ index: 1, totalMs: 90540, deltaMs: 90540 });
    expect(sw.laps).toHaveLength(1);

    sw.reset();
    expect(sw.elapsedMs).toBe(0);
    expect(sw.laps).toHaveLength(0);
    expect(sw.formatted).toBe('00:00.00');
  });

  it('records chords, formats mac/other labels, and emits mk-change on mk-wc-shortcut-recorder', () => {
    const rec = document.createElement(MONOK_SHORTCUT_RECORDER_TAG) as MonokShortcutRecorderElement;
    rec.setAttribute('platform', 'mac');
    rec.setAttribute('placeholder', 'Click to record');
    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.setAttribute('data-part', 'trigger');
    const conflict = document.createElement('span');
    conflict.setAttribute('data-part', 'conflict');
    rec.append(trigger, conflict);
    document.body.appendChild(rec);

    expect(rec.firstChild).toBe(trigger);
    expect(trigger.textContent).toBe('Click to record');
    expect(conflict.hidden).toBe(true);

    const changes: MonokShortcutChangeDetail[] = [];
    rec.addEventListener('mk-change', (ev) => {
      changes.push((ev as CustomEvent<MonokShortcutChangeDetail>).detail);
    });

    // Click trigger enters recording mode
    trigger.click();
    expect(rec.recording).toBe(true);
    expect(trigger.getAttribute('aria-pressed')).toBe('true');

    // Bare modifiers must be ignored
    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'Shift', shiftKey: true, bubbles: true, cancelable: true }));
    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'Meta', metaKey: true, bubbles: true, cancelable: true }));
    expect(rec.recording).toBe(true);
    expect(rec.binding).toBe('');

    // Capture Cmd+Shift+K on mac -> Meta+Shift+K / ⇧⌘K
    trigger.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'k', metaKey: true, shiftKey: true, bubbles: true, cancelable: true })
    );
    expect(rec.recording).toBe(false);
    expect(rec.binding).toBe('Meta+Shift+K');
    expect(rec.displayLabel).toBe('⇧⌘K');
    expect(trigger.textContent).toBe('⇧⌘K');
    expect(changes).toEqual([{ binding: 'Meta+Shift+K', displayLabel: '⇧⌘K' }]);

    // Switching platform updates displayed format
    rec.setAttribute('platform', 'other');
    expect(rec.displayLabel).toBe('Meta+Shift+K');
  });

  it('guards IME composition (isComposing and keyCode 229) on mk-wc-shortcut-recorder', () => {
    const rec = document.createElement(MONOK_SHORTCUT_RECORDER_TAG) as MonokShortcutRecorderElement;
    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.setAttribute('data-part', 'trigger');
    rec.appendChild(trigger);
    document.body.appendChild(rec);

    const changes: MonokShortcutChangeDetail[] = [];
    rec.addEventListener('mk-change', (ev) => {
      changes.push((ev as CustomEvent<MonokShortcutChangeDetail>).detail);
    });

    trigger.click();
    trigger.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, isComposing: true, bubbles: true, cancelable: true })
    );
    trigger.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, keyCode: 229, bubbles: true, cancelable: true })
    );
    expect(rec.recording).toBe(true);
    expect(rec.binding).toBe('');
    expect(changes).toEqual([]);
  });

  it('cancels on bare Escape and clears on bare Backspace/Delete on mk-wc-shortcut-recorder', () => {
    const rec = document.createElement(MONOK_SHORTCUT_RECORDER_TAG) as MonokShortcutRecorderElement;
    rec.setAttribute('binding', 'Ctrl+S');
    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.setAttribute('data-part', 'trigger');
    rec.appendChild(trigger);
    document.body.appendChild(rec);

    const changes: MonokShortcutChangeDetail[] = [];
    rec.addEventListener('mk-change', (ev) => {
      changes.push((ev as CustomEvent<MonokShortcutChangeDetail>).detail);
    });

    // Bare Escape cancels without clearing
    trigger.click();
    expect(rec.recording).toBe(true);
    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    expect(rec.recording).toBe(false);
    expect(rec.binding).toBe('Ctrl+S');

    // Bare Backspace clears binding and emits mk-change
    trigger.click();
    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'Backspace', bubbles: true, cancelable: true }));
    expect(rec.recording).toBe(false);
    expect(rec.binding).toBe('');
    expect(changes).toEqual([{ binding: '', displayLabel: '' }]);

    // Set again and clear with bare Delete
    rec.setAttribute('binding', 'Alt+D');
    trigger.click();
    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'Delete', bubbles: true, cancelable: true }));
    expect(rec.binding).toBe('');
    expect(changes).toEqual([
      { binding: '', displayLabel: '' },
      { binding: '', displayLabel: '' },
    ]);
  });

  it('detects reserved shortcut conflicts (including Mod expansion) and emits mk-conflict on mk-wc-shortcut-recorder', () => {
    const rec = document.createElement(MONOK_SHORTCUT_RECORDER_TAG) as MonokShortcutRecorderElement;
    rec.setAttribute('platform', 'other');
    rec.setAttribute('binding', 'Alt+J');
    rec.setAttribute('reserved', 'Mod+K, Ctrl+Shift+P');
    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.setAttribute('data-part', 'trigger');
    const conflict = document.createElement('span');
    conflict.setAttribute('data-part', 'conflict');
    rec.append(trigger, conflict);
    document.body.appendChild(rec);

    const conflicts: MonokShortcutConflictDetail[] = [];
    const changes: MonokShortcutChangeDetail[] = [];
    rec.addEventListener('mk-conflict', (ev) => {
      conflicts.push((ev as CustomEvent<MonokShortcutConflictDetail>).detail);
    });
    rec.addEventListener('mk-change', (ev) => {
      changes.push((ev as CustomEvent<MonokShortcutChangeDetail>).detail);
    });

    // Ctrl+K collides with Mod+K on platform="other"
    trigger.click();
    trigger.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true, cancelable: true })
    );
    expect(rec.getAttribute('data-conflict')).toBe('true');
    expect(conflict.hidden).toBe(false);
    expect(conflict.textContent).toContain('Ctrl+K');
    expect(rec.binding).toBe('Alt+J');
    expect(conflicts).toEqual([
      { binding: 'Ctrl+K', displayLabel: 'Ctrl+K', reserved: 'Mod+K' },
    ]);
    expect(changes).toEqual([]);

    // Non-conflicting chord clears warning and commits
    trigger.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'm', ctrlKey: true, altKey: true, bubbles: true, cancelable: true })
    );
    expect(rec.getAttribute('data-conflict')).toBe('false');
    expect(conflict.hidden).toBe(true);
    expect(rec.binding).toBe('Ctrl+Alt+M');
    expect(changes).toEqual([{ binding: 'Ctrl+Alt+M', displayLabel: 'Ctrl+Alt+M' }]);

    // Disabled blocks recording
    rec.setAttribute('disabled', '');
    trigger.click();
    expect(rec.recording).toBe(false);
    expect(trigger.disabled).toBe(true);
  });

  it('registers mk-wc-split-button and mk-wc-countdown-button idempotently', () => {
    expect(customElements.get(MONOK_SPLIT_BUTTON_TAG)).toBeDefined();
    expect(customElements.get(MONOK_COUNTDOWN_BUTTON_TAG)).toBeDefined();
    expect(registerMonokSplitButton()).toBe(false);
    expect(registerMonokCountdownButton()).toBe(false);
  });

  it('enhances mk-wc-split-button non-destructively and emits mk-primary-action and mk-open-change', () => {
    const split = document.createElement(MONOK_SPLIT_BUTTON_TAG) as MonokSplitButtonElement;
    split.setAttribute('label', 'Publish options');
    const primary = document.createElement('button');
    primary.type = 'button';
    primary.setAttribute('data-part', 'primary');
    primary.textContent = 'Publish';
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.setAttribute('data-part', 'toggle');
    toggle.textContent = '▾';
    const menu = document.createElement('ul');
    menu.id = 'publish-menu';
    menu.setAttribute('data-part', 'menu');
    const item1 = document.createElement('button');
    item1.type = 'button';
    item1.setAttribute('role', 'menuitem');
    item1.textContent = 'Save draft';
    const item2 = document.createElement('button');
    item2.type = 'button';
    item2.setAttribute('role', 'menuitem');
    item2.textContent = 'Schedule';
    menu.append(item1, item2);
    split.append(primary, toggle, menu);
    document.body.appendChild(split);

    expect(split.firstChild).toBe(primary);
    expect(toggle.getAttribute('aria-haspopup')).toBe('menu');
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(toggle.getAttribute('aria-controls')).toBe('publish-menu');
    expect(menu.hidden).toBe(true);

    const primaryEvents: MonokSplitButtonPrimaryActionDetail[] = [];
    const openEvents: MonokSplitButtonOpenChangeDetail[] = [];
    split.addEventListener('mk-primary-action', (ev) => {
      primaryEvents.push((ev as CustomEvent<MonokSplitButtonPrimaryActionDetail>).detail);
    });
    split.addEventListener('mk-open-change', (ev) => {
      openEvents.push((ev as CustomEvent<MonokSplitButtonOpenChangeDetail>).detail);
    });

    primary.click();
    expect(primaryEvents).toEqual([{ label: 'Publish' }]);
    expect(openEvents).toEqual([]);

    toggle.click();
    expect(split.open).toBe(true);
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(menu.hidden).toBe(false);
    expect(openEvents).toEqual([{ open: true }]);

    // Clicking a menu item closes the menu non-destructively
    item1.click();
    expect(split.open).toBe(false);
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(menu.hidden).toBe(true);
    expect(menu.contains(item1)).toBe(true);
    expect(openEvents).toEqual([{ open: true }, { open: false }]);
  });

  it('opens on ArrowDown, closes on Escape, and is IME-safe on mk-wc-split-button', () => {
    const split = document.createElement(MONOK_SPLIT_BUTTON_TAG) as MonokSplitButtonElement;
    const primary = document.createElement('button');
    primary.type = 'button';
    primary.setAttribute('data-part', 'primary');
    primary.textContent = 'Deploy';
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.setAttribute('data-part', 'toggle');
    const menu = document.createElement('div');
    menu.setAttribute('data-part', 'menu');
    const item = document.createElement('button');
    item.type = 'button';
    item.setAttribute('role', 'menuitem');
    item.textContent = 'Deploy preview';
    menu.appendChild(item);
    split.append(primary, toggle, menu);
    document.body.appendChild(split);

    const openEvents: boolean[] = [];
    split.addEventListener('mk-open-change', (ev) => {
      openEvents.push((ev as CustomEvent<MonokSplitButtonOpenChangeDetail>).detail.open);
    });

    // IME composing events must be ignored
    toggle.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowDown', isComposing: true, bubbles: true, cancelable: true })
    );
    toggle.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowDown', keyCode: 229, bubbles: true, cancelable: true })
    );
    expect(split.open).toBe(false);

    // ArrowDown opens menu and moves focus to first item
    toggle.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true })
    );
    expect(split.open).toBe(true);
    expect(document.activeElement).toBe(item);

    // IME Escape must not close menu
    item.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', isComposing: true, bubbles: true, cancelable: true })
    );
    expect(split.open).toBe(true);

    // Escape closes menu and restores focus to toggle
    item.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })
    );
    expect(split.open).toBe(false);
    expect(document.activeElement).toBe(toggle);
    expect(openEvents).toEqual([true, false]);
  });

  it('guards disconnected attributeChangedCallback and disabled state on mk-wc-split-button', () => {
    const split = document.createElement(MONOK_SPLIT_BUTTON_TAG) as MonokSplitButtonElement;
    split.setAttribute('open', '');
    expect(split.getAttribute('data-state')).toBeNull();
    expect(split.getAttribute('data-scope')).toBeNull();

    const primary = document.createElement('button');
    primary.type = 'button';
    primary.setAttribute('data-part', 'primary');
    primary.textContent = 'Run';
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.setAttribute('data-part', 'toggle');
    const menu = document.createElement('div');
    menu.setAttribute('data-part', 'menu');
    split.append(primary, toggle, menu);
    document.body.appendChild(split);

    expect(split.open).toBe(true);
    split.setAttribute('disabled', '');
    expect(split.open).toBe(false);
    expect(primary.disabled).toBe(true);
    expect(toggle.disabled).toBe(true);
    expect(menu.hidden).toBe(true);
    expect(split.openMenu()).toBe(false);

    // Disconnect and mutate attributes: no state stamping while disconnected
    split.remove();
    split.removeAttribute('disabled');
    expect(split.getAttribute('data-disabled')).toBe('true');
  });

  it('runs cooldown countdown, disables button, emits mk-send, and resets on mk-wc-countdown-button', () => {
    vi.useFakeTimers();
    try {
      const cd = document.createElement(MONOK_COUNTDOWN_BUTTON_TAG) as MonokCountdownButtonElement;
      cd.setAttribute('cooldown', '3');
      cd.setAttribute('idle-label', 'Send OTP');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('data-part', 'button');
      btn.textContent = 'Send OTP';
      cd.appendChild(btn);
      document.body.appendChild(cd);

      const sent: MonokCountdownButtonSendDetail[] = [];
      cd.addEventListener('mk-send', (ev) => {
        sent.push((ev as CustomEvent<MonokCountdownButtonSendDetail>).detail);
      });

      expect(cd.coolingDown).toBe(false);
      expect(cd.remainingSeconds).toBe(0);
      expect(btn.disabled).toBe(false);

      btn.click();
      expect(cd.coolingDown).toBe(true);
      expect(cd.remainingSeconds).toBe(3);
      expect(btn.disabled).toBe(true);
      expect(btn.textContent).toBe('Send OTP (3s)');
      expect(sent).toEqual([{ cooldown: 3, remainingSeconds: 3 }]);

      // Re-trigger while cooling down is a no-op
      expect(cd.trigger()).toBe(false);
      expect(sent).toHaveLength(1);

      vi.advanceTimersByTime(1000);
      expect(cd.remainingSeconds).toBe(2);
      expect(btn.textContent).toBe('Send OTP (2s)');

      vi.advanceTimersByTime(2000);
      expect(cd.coolingDown).toBe(false);
      expect(cd.remainingSeconds).toBe(0);
      expect(btn.disabled).toBe(false);
      expect(btn.textContent).toBe('Send OTP');

      // Reset cancels active cooldown immediately
      expect(cd.trigger()).toBe(true);
      expect(cd.coolingDown).toBe(true);
      cd.reset();
      expect(cd.coolingDown).toBe(false);
      expect(cd.remainingSeconds).toBe(0);
      expect(btn.disabled).toBe(false);
      expect(btn.textContent).toBe('Send OTP');
    } finally {
      vi.useRealTimers();
    }
  });

  it('defaults cooldown to 60 and supports host fallback on mk-wc-countdown-button', () => {
    vi.useFakeTimers();
    try {
      const cd = document.createElement(MONOK_COUNTDOWN_BUTTON_TAG) as MonokCountdownButtonElement;
      cd.textContent = 'Resend link';
      document.body.appendChild(cd);

      expect(cd.cooldown).toBe(60);
      expect(cd.getAttribute('role')).toBe('button');

      cd.click();
      expect(cd.coolingDown).toBe(true);
      expect(cd.remainingSeconds).toBe(60);
      expect(cd.getAttribute('aria-disabled')).toBe('true');
      expect(cd.textContent).toBe('Resend link (60s)');

      vi.advanceTimersByTime(5000);
      expect(cd.remainingSeconds).toBe(55);
      expect(cd.textContent).toBe('Resend link (55s)');
    } finally {
      vi.useRealTimers();
    }
  });

  it('cleans up interval on disconnectedCallback and respects disabled on mk-wc-countdown-button', () => {
    vi.useFakeTimers();
    try {
      const cd = document.createElement(MONOK_COUNTDOWN_BUTTON_TAG) as MonokCountdownButtonElement;
      cd.setAttribute('cooldown', '5');
      cd.setAttribute('idle-label', 'Verify');
      document.body.appendChild(cd);

      expect(cd.trigger()).toBe(true);
      vi.advanceTimersByTime(1000);
      expect(cd.remainingSeconds).toBe(4);

      cd.remove();
      expect(cd.coolingDown).toBe(false);
      vi.advanceTimersByTime(10000);
      expect(cd.remainingSeconds).toBe(4);

      // Disconnected attribute mutation does not stamp data attributes
      cd.setAttribute('cooldown', '12');
      expect(cd.getAttribute('data-cooldown')).toBe('5');

      // Disabled prevents trigger after reconnect
      cd.setAttribute('disabled', '');
      document.body.appendChild(cd);
      expect(cd.trigger()).toBe(false);
    } finally {
      vi.useRealTimers();
    }
  });

  it('handles non-finite cooldown fallback and preserves child markup on mk-wc-countdown-button', () => {
    const cd = document.createElement(MONOK_COUNTDOWN_BUTTON_TAG) as MonokCountdownButtonElement;
    cd.setAttribute('cooldown', 'invalid');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.setAttribute('data-part', 'button');
    const icon = document.createElement('span');
    icon.textContent = '✉';
    btn.appendChild(icon);
    cd.appendChild(btn);
    document.body.appendChild(cd);

    expect(cd.cooldown).toBe(60);
    expect(cd.trigger()).toBe(true);
    expect(cd.remainingSeconds).toBe(60);
    expect(btn.contains(icon)).toBe(true);
    cd.reset();
  });

  it('registers mk-wc-disclosure-group and mk-wc-inline-confirm idempotently', () => {
    expect(customElements.get(MONOK_DISCLOSURE_GROUP_TAG)).toBeDefined();
    expect(customElements.get(MONOK_INLINE_CONFIRM_TAG)).toBeDefined();
    expect(registerMonokDisclosureGroup()).toBe(false);
    expect(registerMonokInlineConfirm()).toBe(false);
  });

  it('manages single-expand disclosure group non-destructively and preserves hand-authored panel IDs', () => {
    const group = document.createElement(MONOK_DISCLOSURE_GROUP_TAG) as MonokDisclosureGroupElement;
    const makeItem = (id: string, label: string, panelId?: string) => {
      const item = document.createElement('div');
      item.setAttribute('data-part', 'item');
      item.setAttribute('data-id', id);
      const trigger = document.createElement('button');
      trigger.type = 'button';
      trigger.setAttribute('data-part', 'trigger');
      trigger.textContent = label;
      const panel = document.createElement('div');
      panel.setAttribute('data-part', 'panel');
      if (panelId) panel.id = panelId;
      panel.textContent = `${label} body`;
      item.append(trigger, panel);
      return { item, trigger, panel };
    };

    const a = makeItem('a', 'Billing', 'custom-billing-panel');
    const b = makeItem('b', 'Security');
    group.append(a.item, b.item);
    document.body.appendChild(group);

    expect(a.panel.id).toBe('custom-billing-panel');
    expect(a.trigger.getAttribute('aria-controls')).toBe('custom-billing-panel');
    expect(a.trigger.getAttribute('aria-expanded')).toBe('false');
    expect(a.panel.hidden).toBe(true);
    expect(b.panel.id.length).toBeGreaterThan(0);
    expect(b.trigger.getAttribute('aria-controls')).toBe(b.panel.id);

    const emitted: MonokDisclosureGroupChangeDetail[] = [];
    group.addEventListener('mk-change', (ev) => {
      emitted.push((ev as CustomEvent<MonokDisclosureGroupChangeDetail>).detail);
    });

    a.trigger.click();
    expect(group.expandedIds).toEqual(['a']);
    expect(a.trigger.getAttribute('aria-expanded')).toBe('true');
    expect(a.panel.hidden).toBe(false);
    expect(b.panel.hidden).toBe(true);

    // Single mode replaces expanded item without deleting DOM nodes
    b.trigger.click();
    expect(group.expandedIds).toEqual(['b']);
    expect(a.panel.hidden).toBe(true);
    expect(b.panel.hidden).toBe(false);
    expect(group.contains(a.panel)).toBe(true);

    // expandAll is a no-op when allows-multiple is absent
    expect(group.expandAll()).toEqual(['b']);
    expect(group.collapseAll()).toEqual([]);
    expect(emitted).toEqual([
      { expandedIds: ['a'] },
      { expandedIds: ['b'] },
      { expandedIds: [] },
    ]);
  });

  it('supports allows-multiple, expandAll, collapseAll, toggle(id), and disabled guard on mk-wc-disclosure-group', () => {
    const group = document.createElement(MONOK_DISCLOSURE_GROUP_TAG) as MonokDisclosureGroupElement;
    group.setAttribute('allows-multiple', '');
    group.setAttribute('default-expanded', 'one');

    const ids = ['one', 'two', 'three'];
    const parts = ids.map((id) => {
      const item = document.createElement('div');
      item.setAttribute('data-part', 'item');
      item.setAttribute('data-id', id);
      const trigger = document.createElement('button');
      trigger.type = 'button';
      trigger.setAttribute('data-part', 'trigger');
      trigger.textContent = id;
      const panel = document.createElement('div');
      panel.setAttribute('data-part', 'panel');
      panel.textContent = `Panel ${id}`;
      item.append(trigger, panel);
      group.appendChild(item);
      return { item, trigger, panel };
    });
    document.body.appendChild(group);

    expect(group.expandedIds).toEqual(['one']);
    expect(group.expandAll()).toEqual(['one', 'two', 'three']);
    expect(parts.every((p) => !p.panel.hidden)).toBe(true);

    // Switching allows-multiple off collapses extras to the first expanded item
    group.removeAttribute('allows-multiple');
    expect(group.expandedIds).toEqual(['one']);
    expect(parts[0]!.panel.hidden).toBe(false);
    expect(parts[1]!.panel.hidden).toBe(true);

    // Re-enable allows-multiple and test disabled guard
    group.setAttribute('allows-multiple', '');
    expect(group.toggle('two')).toEqual(['one', 'two']);
    group.setAttribute('disabled', '');
    expect(group.toggle('three')).toEqual(['one', 'two']);
    expect(group.collapseAll()).toEqual(['one', 'two']);
    expect(parts[0]!.trigger.disabled).toBe(true);
  });

  it('guards disconnected attributeChangedCallback on mk-wc-disclosure-group', () => {
    const group = document.createElement(MONOK_DISCLOSURE_GROUP_TAG) as MonokDisclosureGroupElement;
    group.setAttribute('allows-multiple', '');
    group.setAttribute('disabled', '');
    expect(group.getAttribute('data-scope')).toBeNull();
    expect(group.getAttribute('data-disabled')).toBeNull();

    document.body.appendChild(group);
    expect(group.getAttribute('data-disabled')).toBe('true');

    group.remove();
    group.removeAttribute('disabled');
    expect(group.getAttribute('data-disabled')).toBe('true');
  });

  it('implements idle -> armed -> confirmed with arming-guard-ms protection on mk-wc-inline-confirm', () => {
    vi.useFakeTimers();
    try {
      vi.setSystemTime(new Date('2026-12-26T00:00:00.000Z'));
      const host = document.createElement(MONOK_INLINE_CONFIRM_TAG) as MonokInlineConfirmElement;
      host.setAttribute('arming-guard-ms', '250');
      host.setAttribute('auto-reset-ms', '4000');
      host.setAttribute('idle-label', 'Delete key');
      host.setAttribute('armed-label', 'Click again to delete');
      const trigger = document.createElement('button');
      trigger.type = 'button';
      trigger.setAttribute('data-part', 'trigger');
      trigger.textContent = 'Delete key';
      host.appendChild(trigger);
      document.body.appendChild(host);

      const confirmed: MonokInlineConfirmDetail[] = [];
      host.addEventListener('mk-confirm', (ev) => {
        confirmed.push((ev as CustomEvent<MonokInlineConfirmDetail>).detail);
      });

      expect(host.phase).toBe('idle');
      expect(trigger.textContent).toBe('Delete key');

      // First click arms
      trigger.click();
      expect(host.phase).toBe('armed');
      expect(host.getAttribute('data-phase')).toBe('armed');
      expect(trigger.textContent).toBe('Click again to delete');
      expect(confirmed).toEqual([]);

      // Accidental rapid double-click at +100ms is ignored
      vi.advanceTimersByTime(100);
      trigger.click();
      expect(host.phase).toBe('armed');
      expect(confirmed).toEqual([]);

      // Second click at +250ms confirms
      vi.advanceTimersByTime(150);
      trigger.click();
      expect(host.phase).toBe('confirmed');
      expect(host.getAttribute('data-phase')).toBe('confirmed');
      expect(confirmed).toEqual([{ phase: 'confirmed' }]);

      // Further clicks ignored until reset()
      trigger.click();
      expect(confirmed).toHaveLength(1);
    } finally {
      vi.useRealTimers();
    }
  });

  it('auto-resets armed state after auto-reset-ms and cancels on Escape in mk-wc-inline-confirm', () => {
    vi.useFakeTimers();
    try {
      vi.setSystemTime(new Date('2026-12-26T00:00:00.000Z'));
      const host = document.createElement(MONOK_INLINE_CONFIRM_TAG) as MonokInlineConfirmElement;
      host.setAttribute('auto-reset-ms', '4000');
      host.setAttribute('idle-label', 'Revoke');
      host.setAttribute('armed-label', 'Confirm revoke?');
      document.body.appendChild(host);

      expect(host.getAttribute('role')).toBe('button');
      host.click();
      expect(host.phase).toBe('armed');
      expect(host.textContent).toBe('Confirm revoke?');

      // Auto-reset after 4000ms
      vi.advanceTimersByTime(4000);
      expect(host.phase).toBe('idle');
      expect(host.textContent).toBe('Revoke');

      // Re-arm and cancel on Escape
      host.click();
      expect(host.phase).toBe('armed');
      host.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
      expect(host.phase).toBe('idle');
      expect(host.textContent).toBe('Revoke');
    } finally {
      vi.useRealTimers();
    }
  });

  it('cleans up auto-reset timer on disconnectedCallback and respects disabled on mk-wc-inline-confirm', () => {
    vi.useFakeTimers();
    try {
      vi.setSystemTime(new Date('2026-12-26T00:00:00.000Z'));
      const host = document.createElement(MONOK_INLINE_CONFIRM_TAG) as MonokInlineConfirmElement;
      host.setAttribute('idle-label', 'Purge');
      host.setAttribute('armed-label', 'Sure?');
      document.body.appendChild(host);

      host.click();
      expect(host.phase).toBe('armed');
      host.remove();

      // Timer cleared on disconnect so phase stays armed while detached
      vi.advanceTimersByTime(10000);
      expect(host.phase).toBe('armed');

      // Disconnected attribute mutation does not stamp data attributes
      host.setAttribute('disabled', '');
      expect(host.getAttribute('data-disabled')).toBe('false');

      // Reconnecting with disabled cancels armed back to idle
      document.body.appendChild(host);
      expect(host.getAttribute('data-disabled')).toBe('true');
      expect(host.press()).toBe('ignored');
    } finally {
      vi.useRealTimers();
    }
  });

  it('preserves child markup and handles non-finite timing defaults on mk-wc-inline-confirm', () => {
    const host = document.createElement(MONOK_INLINE_CONFIRM_TAG) as MonokInlineConfirmElement;
    host.setAttribute('arming-guard-ms', '-10');
    host.setAttribute('auto-reset-ms', 'NaN');
    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.setAttribute('data-part', 'trigger');
    const icon = document.createElement('span');
    icon.textContent = '⚠';
    trigger.appendChild(icon);
    host.appendChild(trigger);
    document.body.appendChild(host);

    expect(host.armingGuardMs).toBe(250);
    expect(host.autoResetMs).toBe(4000);
    expect(host.press()).toBe('armed');
    expect(trigger.contains(icon)).toBe(true);
    host.reset();
  });

  it('registers marquee and color-area idempotently and preserves track/toggle nodes', () => {
    registerMonokMarquee();
    registerMonokMarquee();
    registerMonokColorArea();
    registerMonokColorArea();

    expect(customElements.get(MONOK_MARQUEE_TAG)).toBeDefined();
    expect(customElements.get(MONOK_COLOR_AREA_TAG)).toBeDefined();

    const marquee = document.createElement(MONOK_MARQUEE_TAG) as MonokMarqueeElement;
    const track = document.createElement('div');
    track.setAttribute('data-part', 'track');
    const item = document.createElement('span');
    item.textContent = 'Monok UI';
    track.appendChild(item);
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.setAttribute('data-part', 'toggle');
    toggle.textContent = 'Pause';
    marquee.append(track, toggle);
    document.body.appendChild(marquee);

    expect(marquee.getAttribute('data-scope')).toBe('marquee');
    expect(marquee.getAttribute('data-state')).toBe('running');
    expect(track.style.animationPlayState).toBe('running');
    expect(toggle.getAttribute('aria-pressed')).toBe('false');
    expect(track.contains(item)).toBe(true);
  });

  it('toggles pause, emits mk-pause-change, and syncs reverse & reduced-motion on mk-wc-marquee', () => {
    registerMonokMarquee();
    const marquee = document.createElement(MONOK_MARQUEE_TAG) as MonokMarqueeElement;
    const track = document.createElement('div');
    track.setAttribute('data-part', 'track');
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.setAttribute('data-part', 'toggle');
    marquee.append(track, toggle);
    document.body.appendChild(marquee);

    const emitted: MonokMarqueePauseChangeDetail[] = [];
    marquee.addEventListener('mk-pause-change', (ev) => {
      emitted.push((ev as CustomEvent<MonokMarqueePauseChangeDetail>).detail);
    });

    toggle.click();
    expect(marquee.paused).toBe(true);
    expect(marquee.getAttribute('data-state')).toBe('paused');
    expect(toggle.getAttribute('aria-pressed')).toBe('true');
    expect(track.style.animationPlayState).toBe('paused');

    toggle.click();
    expect(marquee.paused).toBe(false);
    expect(marquee.getAttribute('data-state')).toBe('running');
    expect(toggle.getAttribute('aria-pressed')).toBe('false');
    expect(emitted).toEqual([{ paused: true }, { paused: false }]);

    marquee.setAttribute('reverse', '');
    expect(track.style.animationDirection).toBe('reverse');
    expect(marquee.getAttribute('data-reverse')).toBe('true');

    marquee.setAttribute('reduced-motion', '');
    expect(marquee.getAttribute('data-state')).toBe('paused');
    expect(marquee.isRunning).toBe(false);
    expect(toggle.getAttribute('aria-pressed')).toBe('false');
  });

  it('handles pointerenter/pointerleave hover pause when pause-on-hover is set on mk-wc-marquee', () => {
    registerMonokMarquee();
    const marquee = document.createElement(MONOK_MARQUEE_TAG) as MonokMarqueeElement;
    marquee.setAttribute('pause-on-hover', '');
    const track = document.createElement('div');
    track.setAttribute('data-part', 'track');
    marquee.appendChild(track);
    document.body.appendChild(marquee);

    const emitted: MonokMarqueePauseChangeDetail[] = [];
    marquee.addEventListener('mk-pause-change', (ev) => {
      emitted.push((ev as CustomEvent<MonokMarqueePauseChangeDetail>).detail);
    });

    expect(marquee.getAttribute('data-state')).toBe('running');
    marquee.dispatchEvent(new Event('pointerenter'));
    expect(marquee.hovered).toBe(true);
    expect(marquee.getAttribute('data-state')).toBe('paused');
    expect(track.style.animationPlayState).toBe('paused');

    marquee.dispatchEvent(new Event('pointerleave'));
    expect(marquee.hovered).toBe(false);
    expect(marquee.getAttribute('data-state')).toBe('running');
    expect(emitted).toEqual([]);
  });

  it('guards disconnected attributeChangedCallback on mk-wc-marquee', () => {
    registerMonokMarquee();
    const marquee = document.createElement(MONOK_MARQUEE_TAG) as MonokMarqueeElement;
    marquee.setAttribute('paused', '');
    marquee.setAttribute('reverse', '');
    expect(marquee.getAttribute('data-scope')).toBeNull();
    expect(marquee.getAttribute('data-state')).toBeNull();

    document.body.appendChild(marquee);
    expect(marquee.getAttribute('data-state')).toBe('paused');

    marquee.remove();
    marquee.removeAttribute('paused');
    expect(marquee.getAttribute('data-state')).toBe('paused');
  });

  it('clamps non-finite x/y attributes and syncs slider ARIA + logical inset styles on mk-wc-color-area', () => {
    registerMonokColorArea();
    const area = document.createElement(MONOK_COLOR_AREA_TAG) as MonokColorAreaElement;
    area.setAttribute('x', '1.8');
    area.setAttribute('y', 'NaN');
    const thumb = document.createElement('div');
    thumb.setAttribute('data-part', 'thumb');
    area.appendChild(thumb);
    document.body.appendChild(area);

    expect(area.x).toBe(1);
    expect(area.y).toBe(0.5);
    expect(thumb.getAttribute('role')).toBe('slider');
    expect(thumb.getAttribute('aria-valuemin')).toBe('0');
    expect(thumb.getAttribute('aria-valuemax')).toBe('1');
    expect(thumb.getAttribute('aria-valuenow')).toBe('1');
    expect(thumb.getAttribute('aria-valuetext')).toBe('100%, 50%');
    expect(thumb.style.insetInlineStart).toBe('100%');
    expect(thumb.style.insetBlockEnd).toBe('50%');

    area.setAttribute('x', 'Infinity');
    area.setAttribute('y', '-0.4');
    expect(area.x).toBe(1);
    expect(area.y).toBe(0);
    expect(thumb.style.insetBlockEnd).toBe('0%');
  });

  it('supports fine arrows, Shift+Arrow coarse step, Home/End, and emits mk-change on mk-wc-color-area', () => {
    registerMonokColorArea();
    const area = document.createElement(MONOK_COLOR_AREA_TAG) as MonokColorAreaElement;
    area.setAttribute('x', '0.5');
    area.setAttribute('y', '0.5');
    area.setAttribute('step', '0.01');
    area.setAttribute('coarse-step', '0.1');
    const thumb = document.createElement('div');
    thumb.setAttribute('data-part', 'thumb');
    area.appendChild(thumb);
    document.body.appendChild(area);

    const emitted: MonokColorAreaChangeDetail[] = [];
    area.addEventListener('mk-change', (ev) => {
      emitted.push((ev as CustomEvent<MonokColorAreaChangeDetail>).detail);
    });

    thumb.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
    thumb.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', shiftKey: true, bubbles: true, cancelable: true }));
    thumb.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true, cancelable: true }));
    thumb.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true, cancelable: true }));
    thumb.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true }));

    expect(emitted).toEqual([
      { x: 0.51, y: 0.5 },
      { x: 0.51, y: 0.6 },
      { x: 0, y: 0.6 },
      { x: 1, y: 0.6 },
      { x: 1, y: 0.59 },
    ]);
    expect(thumb.style.insetInlineStart).toBe('100%');
    expect(thumb.style.insetBlockEnd).toBe('59%');
  });

  it('mirrors horizontal arrows in RTL and ignores keyboard input when disabled on mk-wc-color-area', () => {
    registerMonokColorArea();
    const area = document.createElement(MONOK_COLOR_AREA_TAG) as MonokColorAreaElement;
    area.setAttribute('dir', 'rtl');
    area.setAttribute('x', '0.5');
    area.setAttribute('y', '0.5');
    const thumb = document.createElement('div');
    thumb.setAttribute('data-part', 'thumb');
    area.appendChild(thumb);
    document.body.appendChild(area);

    const emitted: MonokColorAreaChangeDetail[] = [];
    area.addEventListener('mk-change', (ev) => {
      emitted.push((ev as CustomEvent<MonokColorAreaChangeDetail>).detail);
    });

    // In RTL, ArrowLeft increases x and ArrowRight decreases x
    thumb.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', shiftKey: true, bubbles: true, cancelable: true }));
    expect(area.x).toBe(0.6);
    thumb.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
    expect(area.x).toBe(0.59);

    area.setAttribute('disabled', '');
    expect(thumb.getAttribute('aria-disabled')).toBe('true');
    expect(thumb.getAttribute('tabindex')).toBe('-1');
    thumb.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true, cancelable: true }));
    expect(area.y).toBe(0.5);
    expect(emitted).toHaveLength(2);
  });

  it('guards disconnected attributeChangedCallback on mk-wc-color-area', () => {
    registerMonokColorArea();
    const area = document.createElement(MONOK_COLOR_AREA_TAG) as MonokColorAreaElement;
    area.setAttribute('x', '0.2');
    area.setAttribute('disabled', '');
    expect(area.getAttribute('data-scope')).toBeNull();
    expect(area.getAttribute('data-disabled')).toBeNull();

    document.body.appendChild(area);
    expect(area.getAttribute('data-disabled')).toBe('true');
    expect(area.x).toBe(0.2);

    area.remove();
    area.removeAttribute('disabled');
    expect(area.getAttribute('data-disabled')).toBe('true');
  });

  it('registers segment-group and json-tree idempotently and preserves DOM identity', () => {
    registerMonokSegmentGroup();
    registerMonokSegmentGroup();
    registerMonokJsonTree();
    registerMonokJsonTree();

    expect(customElements.get(MONOK_SEGMENT_GROUP_TAG)).toBeDefined();
    expect(customElements.get(MONOK_JSON_TREE_TAG)).toBeDefined();

    const group = document.createElement(MONOK_SEGMENT_GROUP_TAG) as MonokSegmentGroupElement;
    const itemA = document.createElement('button');
    itemA.type = 'button';
    itemA.setAttribute('data-part', 'item');
    itemA.setAttribute('data-value', 'day');
    itemA.textContent = 'Day';
    const itemB = document.createElement('button');
    itemB.type = 'button';
    itemB.setAttribute('data-part', 'item');
    itemB.setAttribute('data-value', 'week');
    itemB.textContent = 'Week';
    group.append(itemA, itemB);
    document.body.appendChild(group);

    expect(group.getAttribute('data-scope')).toBe('segment-group');
    expect(group.getAttribute('role')).toBe('radiogroup');
    expect(group.children[0]).toBe(itemA);
    expect(group.children[1]).toBe(itemB);
    expect(itemA.getAttribute('role')).toBe('radio');
    expect(itemA.getAttribute('aria-checked')).toBe('true');
    expect(itemA.getAttribute('data-state')).toBe('checked');
    expect(itemA.getAttribute('tabindex')).toBe('0');
    expect(itemB.getAttribute('aria-checked')).toBe('false');
    expect(itemB.getAttribute('data-state')).toBe('unchecked');
    expect(itemB.getAttribute('tabindex')).toBe('-1');
  });

  it('supports RTL arrow mirroring, Home/End, disabled skip, and mk-value-change on mk-wc-segment-group', () => {
    registerMonokSegmentGroup();
    const group = document.createElement(MONOK_SEGMENT_GROUP_TAG) as MonokSegmentGroupElement;
    group.setAttribute('value', 'a');

    const a = document.createElement('button');
    a.type = 'button';
    a.setAttribute('data-part', 'item');
    a.setAttribute('data-value', 'a');
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('data-part', 'item');
    b.setAttribute('data-value', 'b');
    b.disabled = true;
    const c = document.createElement('button');
    c.type = 'button';
    c.setAttribute('data-part', 'item');
    c.setAttribute('data-value', 'c');
    group.append(a, b, c);
    document.body.appendChild(group);

    const emitted: MonokSegmentGroupValueChangeDetail[] = [];
    group.addEventListener('mk-value-change', (ev) => {
      emitted.push((ev as CustomEvent<MonokSegmentGroupValueChangeDetail>).detail);
    });

    // LTR ArrowRight skips disabled 'b' -> lands on 'c'
    a.focus();
    a.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
    expect(group.value).toBe('c');
    expect(document.activeElement).toBe(c);
    expect(c.getAttribute('data-state')).toBe('checked');
    expect(c.getAttribute('tabindex')).toBe('0');
    expect(a.getAttribute('tabindex')).toBe('-1');

    // Home -> 'a', End -> 'c'
    c.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true, cancelable: true }));
    expect(group.value).toBe('a');
    a.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true, cancelable: true }));
    expect(group.value).toBe('c');

    // RTL: ArrowRight moves backward ('c' -> 'a'), ArrowLeft moves forward ('a' -> 'c')
    group.setAttribute('dir', 'rtl');
    c.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
    expect(group.value).toBe('a');
    a.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true, cancelable: true }));
    expect(group.value).toBe('c');

    // Clicking disabled item does not change value
    b.click();
    expect(group.value).toBe('c');

    expect(emitted).toEqual([
      { value: 'c' },
      { value: 'a' },
      { value: 'c' },
      { value: 'a' },
      { value: 'c' },
    ]);
  });

  it('supports vertical orientation and blocks selection when disabled on mk-wc-segment-group', () => {
    registerMonokSegmentGroup();
    const group = document.createElement(MONOK_SEGMENT_GROUP_TAG) as MonokSegmentGroupElement;
    group.setAttribute('orientation', 'vertical');
    group.setAttribute('value', 'one');

    const one = document.createElement('div');
    one.setAttribute('data-part', 'item');
    one.setAttribute('data-value', 'one');
    const two = document.createElement('div');
    two.setAttribute('data-part', 'item');
    two.setAttribute('data-value', 'two');
    group.append(one, two);
    document.body.appendChild(group);

    expect(group.getAttribute('aria-orientation')).toBe('vertical');
    one.focus();
    one.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true }));
    expect(group.value).toBe('two');
    two.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true, cancelable: true }));
    expect(group.value).toBe('one');

    group.setAttribute('disabled', '');
    expect(one.getAttribute('aria-disabled')).toBe('true');
    expect(one.getAttribute('tabindex')).toBe('-1');
    expect(group.select('two')).toBe(false);
    two.click();
    expect(group.value).toBe('one');
  });

  it('guards disconnected attributeChangedCallback on mk-wc-segment-group', () => {
    registerMonokSegmentGroup();
    const group = document.createElement(MONOK_SEGMENT_GROUP_TAG) as MonokSegmentGroupElement;
    group.setAttribute('value', 'week');
    group.setAttribute('orientation', 'vertical');
    expect(group.getAttribute('data-scope')).toBeNull();
    expect(group.getAttribute('role')).toBeNull();

    const itemA = document.createElement('button');
    itemA.setAttribute('data-part', 'item');
    itemA.setAttribute('data-value', 'day');
    const itemB = document.createElement('button');
    itemB.setAttribute('data-part', 'item');
    itemB.setAttribute('data-value', 'week');
    group.append(itemA, itemB);
    document.body.appendChild(group);
    expect(group.value).toBe('week');

    group.remove();
    group.setAttribute('disabled', '');
    expect(group.getAttribute('data-disabled')).toBe('false');
  });

  it('toggles expandable nodes, syncs aria-expanded and hidden without deleting DOM, and emits mk-expanded-change on mk-wc-json-tree', () => {
    registerMonokJsonTree();
    const tree = document.createElement(MONOK_JSON_TREE_TAG) as MonokJsonTreeElement;

    const rootNode = document.createElement('div');
    rootNode.setAttribute('data-part', 'node');
    rootNode.setAttribute('data-path', '$');
    rootNode.textContent = '$ {2}';

    const childObj = document.createElement('div');
    childObj.setAttribute('data-part', 'node');
    childObj.setAttribute('data-path', '$.meta');
    childObj.setAttribute('data-parent', '$');
    childObj.setAttribute('data-expandable', 'true');
    childObj.textContent = 'meta {1}';

    const leaf = document.createElement('div');
    leaf.setAttribute('data-part', 'node');
    leaf.setAttribute('data-path', '$.meta.version');
    leaf.setAttribute('data-parent', '$.meta');
    leaf.textContent = 'version: "1.0"';

    tree.append(rootNode, childObj, leaf);
    document.body.appendChild(tree);

    const emitted: MonokJsonTreeExpandedChangeDetail[] = [];
    tree.addEventListener('mk-expanded-change', (ev) => {
      emitted.push((ev as CustomEvent<MonokJsonTreeExpandedChangeDetail>).detail);
    });

    // Root '$' starts expanded, childObj visible & collapsed, leaf hidden (still in DOM)
    expect(tree.getAttribute('role')).toBe('tree');
    expect(rootNode.getAttribute('aria-expanded')).toBe('true');
    expect(rootNode.hidden).toBe(false);
    expect(childObj.getAttribute('aria-expanded')).toBe('false');
    expect(childObj.hidden).toBe(false);
    expect(leaf.hasAttribute('aria-expanded')).toBe(false);
    expect(leaf.hidden).toBe(true);
    expect(tree.contains(leaf)).toBe(true);

    // toggle('$.meta') expands and shows leaf
    tree.toggle('$.meta');
    expect(childObj.getAttribute('aria-expanded')).toBe('true');
    expect(leaf.hidden).toBe(false);
    expect(tree.expandedPaths).toEqual(['$', '$.meta']);

    // collapseAll hides descendants without deleting DOM nodes
    tree.collapseAll();
    expect(rootNode.getAttribute('aria-expanded')).toBe('false');
    expect(childObj.hidden).toBe(true);
    expect(leaf.hidden).toBe(true);
    expect(tree.contains(childObj)).toBe(true);
    expect(tree.contains(leaf)).toBe(true);

    // expandAll re-expands every expandable node
    tree.expandAll();
    expect(rootNode.getAttribute('aria-expanded')).toBe('true');
    expect(childObj.getAttribute('aria-expanded')).toBe('true');
    expect(childObj.hidden).toBe(false);
    expect(leaf.hidden).toBe(false);

    expect(emitted).toEqual([
      { expandedPaths: ['$', '$.meta'] },
      { expandedPaths: [] },
      { expandedPaths: ['$', '$.meta'] },
    ]);
  });

  it('supports click and ArrowLeft/ArrowRight navigation and guards leaf toggles on mk-wc-json-tree', () => {
    registerMonokJsonTree();
    const tree = document.createElement(MONOK_JSON_TREE_TAG) as MonokJsonTreeElement;
    tree.setAttribute('default-expanded', '');

    const rootNode = document.createElement('div');
    rootNode.setAttribute('data-part', 'node');
    rootNode.setAttribute('data-path', 'root');
    const toggleBtn = document.createElement('button');
    toggleBtn.type = 'button';
    toggleBtn.setAttribute('data-part', 'toggle');
    toggleBtn.textContent = 'root';
    rootNode.appendChild(toggleBtn);

    const leaf = document.createElement('div');
    leaf.setAttribute('data-part', 'node');
    leaf.setAttribute('data-path', 'root.name');
    leaf.setAttribute('data-parent', 'root');
    leaf.setAttribute('tabindex', '-1');
    leaf.textContent = 'name: "Monok"';

    tree.append(rootNode, leaf);
    document.body.appendChild(tree);

    expect(rootNode.getAttribute('aria-expanded')).toBe('false');
    expect(leaf.hidden).toBe(true);

    // Clicking leaf does nothing; toggle button expands root
    expect(tree.toggle('root.name')).toEqual([]);
    toggleBtn.click();
    expect(rootNode.getAttribute('aria-expanded')).toBe('true');
    expect(leaf.hidden).toBe(false);

    // ArrowRight on expanded root moves focus to visible child; ArrowLeft focuses parent; ArrowLeft again collapses
    toggleBtn.focus();
    toggleBtn.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
    expect(document.activeElement).toBe(leaf);
    leaf.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true, cancelable: true }));
    expect(document.activeElement).toBe(toggleBtn);
    toggleBtn.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true, cancelable: true }));
    expect(rootNode.getAttribute('aria-expanded')).toBe('false');
    expect(leaf.hidden).toBe(true);
  });

  it('handles cyclic data-parent graphs safely without looping on mk-wc-json-tree', () => {
    registerMonokJsonTree();
    const tree = document.createElement(MONOK_JSON_TREE_TAG) as MonokJsonTreeElement;
    tree.setAttribute('default-expanded', 'a,b');

    const a = document.createElement('div');
    a.setAttribute('data-part', 'node');
    a.setAttribute('data-path', 'a');
    a.setAttribute('data-parent', 'b');
    const b = document.createElement('div');
    b.setAttribute('data-part', 'node');
    b.setAttribute('data-path', 'b');
    b.setAttribute('data-parent', 'a');

    tree.append(a, b);
    document.body.appendChild(tree);

    expect(a.hidden).toBe(false);
    expect(b.hidden).toBe(false);
    tree.collapseAll();
    expect(a.hidden).toBe(true);
    expect(b.hidden).toBe(true);
  });

  it('guards disconnected attributeChangedCallback on mk-wc-json-tree', () => {
    registerMonokJsonTree();
    const tree = document.createElement(MONOK_JSON_TREE_TAG) as MonokJsonTreeElement;
    tree.setAttribute('expanded', '$');
    tree.setAttribute('disabled', '');
    expect(tree.getAttribute('data-scope')).toBeNull();
    expect(tree.getAttribute('role')).toBeNull();

    const rootNode = document.createElement('div');
    rootNode.setAttribute('data-part', 'node');
    rootNode.setAttribute('data-path', '$');
    rootNode.setAttribute('data-expandable', 'true');
    tree.appendChild(rootNode);
    document.body.appendChild(tree);
    expect(tree.getAttribute('data-disabled')).toBe('true');
    expect(tree.toggle('$')).toEqual(['$']);

    tree.remove();
    tree.removeAttribute('disabled');
    expect(tree.getAttribute('data-disabled')).toBe('true');
  });

  it('registers copy-feedback and steps-progress idempotently and preserves DOM identity', () => {
    registerMonokCopyFeedback();
    registerMonokCopyFeedback();
    registerMonokStepsProgress();
    registerMonokStepsProgress();

    expect(customElements.get(MONOK_COPY_FEEDBACK_TAG)).toBeDefined();
    expect(customElements.get(MONOK_STEPS_PROGRESS_TAG)).toBeDefined();
    expect(registerMonokCopyFeedback()).toBe(false);
    expect(registerMonokStepsProgress()).toBe(false);

    const copy = document.createElement(MONOK_COPY_FEEDBACK_TAG) as MonokCopyFeedbackElement;
    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.setAttribute('data-part', 'trigger');
    trigger.textContent = 'Copy token';
    copy.appendChild(trigger);
    document.body.appendChild(copy);

    expect(copy.getAttribute('data-scope')).toBe('copy-feedback');
    expect(copy.getAttribute('aria-live')).toBe('polite');
    expect(copy.getAttribute('data-status')).toBe('idle');
    expect(copy.firstChild).toBe(trigger);

    const steps = document.createElement(MONOK_STEPS_PROGRESS_TAG) as MonokStepsProgressElement;
    const bar = document.createElement('div');
    bar.setAttribute('data-part', 'bar');
    const fill = document.createElement('div');
    fill.setAttribute('data-part', 'fill');
    bar.appendChild(fill);
    const i1 = document.createElement('div');
    i1.setAttribute('data-part', 'item');
    const i2 = document.createElement('div');
    i2.setAttribute('data-part', 'item');
    steps.append(bar, i1, i2);
    document.body.appendChild(steps);

    expect(steps.getAttribute('data-scope')).toBe('steps-progress');
    expect(steps.firstChild).toBe(bar);
    expect(bar.getAttribute('role')).toBe('progressbar');
    expect(bar.getAttribute('aria-valuenow')).toBe('0');
    expect(fill.style.inlineSize).toBe('0%');
    expect(i1.getAttribute('data-state')).toBe('current');
    expect(i2.getAttribute('data-state')).toBe('upcoming');
  });

  it('transitions idle -> copied -> idle via clipboard API and emits mk-copy and mk-status-change on mk-wc-copy-feedback', async () => {
    vi.useFakeTimers();
    const originalClipboard = navigator.clipboard;
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });

    try {
      registerMonokCopyFeedback();
      const el = document.createElement(MONOK_COPY_FEEDBACK_TAG) as MonokCopyFeedbackElement;
      el.setAttribute('value', 'mk_live_123');
      el.setAttribute('timeout-ms', '3000');
      el.setAttribute('idle-label', 'Copy key');
      el.setAttribute('copied-label', 'Key copied');
      const trigger = document.createElement('button');
      trigger.type = 'button';
      trigger.setAttribute('data-part', 'trigger');
      el.appendChild(trigger);
      document.body.appendChild(el);

      const copies: MonokCopyFeedbackDetail[] = [];
      const statuses: MonokCopyFeedbackStatusDetail[] = [];
      el.addEventListener('mk-copy', (ev) => {
        copies.push((ev as CustomEvent<MonokCopyFeedbackDetail>).detail);
      });
      el.addEventListener('mk-status-change', (ev) => {
        statuses.push((ev as CustomEvent<MonokCopyFeedbackStatusDetail>).detail);
      });

      expect(trigger.textContent).toBe('Copy key');
      const ok = await el.copy();
      expect(ok).toBe(true);
      expect(writeText).toHaveBeenCalledWith('mk_live_123');
      expect(el.status).toBe('copied');
      expect(el.copied).toBe(true);
      expect(el.getAttribute('data-status')).toBe('copied');
      expect(trigger.textContent).toBe('Key copied');

      vi.advanceTimersByTime(2999);
      expect(el.status).toBe('copied');
      vi.advanceTimersByTime(1);
      expect(el.status).toBe('idle');
      expect(trigger.textContent).toBe('Copy key');

      expect(copies).toEqual([{ value: 'mk_live_123' }]);
      expect(statuses).toEqual([
        { status: 'copied' },
        { status: 'idle' },
      ]);
    } finally {
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: originalClipboard,
      });
      vi.useRealTimers();
    }
  });

  it('falls back to execCommand on clipboard failure and transitions to error when both fail on mk-wc-copy-feedback', async () => {
    vi.useFakeTimers();
    const originalClipboard = navigator.clipboard;
    const originalExecCommand = document.execCommand;
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: vi.fn().mockRejectedValue(new Error('Denied')) },
    });

    try {
      registerMonokCopyFeedback();
      const el = document.createElement(MONOK_COPY_FEEDBACK_TAG) as MonokCopyFeedbackElement;
      el.setAttribute('value', 'fallback-secret');
      el.setAttribute('error-label', 'Failed');
      el.textContent = 'Copy';
      document.body.appendChild(el);

      const statuses: string[] = [];
      el.addEventListener('mk-status-change', (ev) => {
        statuses.push((ev as CustomEvent<MonokCopyFeedbackStatusDetail>).detail.status);
      });

      // Fallback succeeds
      Object.defineProperty(document, 'execCommand', {
        configurable: true,
        value: vi.fn().mockReturnValue(true),
      });
      expect(await el.copy()).toBe(true);
      expect(el.status).toBe('copied');

      // Both fail -> error
      Object.defineProperty(document, 'execCommand', {
        configurable: true,
        value: vi.fn().mockReturnValue(false),
      });
      expect(await el.copy()).toBe(false);
      expect(el.status).toBe('error');
      expect(el.getAttribute('data-status')).toBe('error');
      expect(el.textContent).toBe('Failed');

      // Timer auto-resets error back to idle
      vi.advanceTimersByTime(3000);
      expect(el.status).toBe('idle');
      expect(statuses).toEqual(['copied', 'error', 'idle']);
    } finally {
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: originalClipboard,
      });
      Object.defineProperty(document, 'execCommand', {
        configurable: true,
        value: originalExecCommand,
      });
      vi.useRealTimers();
    }
  });

  it('cleans up auto-reset timer on disconnectedCallback and guards disconnected attributeChangedCallback on mk-wc-copy-feedback', async () => {
    vi.useFakeTimers();
    const originalClipboard = navigator.clipboard;
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: vi.fn().mockResolvedValue(undefined) },
    });

    try {
      registerMonokCopyFeedback();
      const el = document.createElement(MONOK_COPY_FEEDBACK_TAG) as MonokCopyFeedbackElement;
      el.setAttribute('value', 'abc');
      el.setAttribute('idle-label', 'Copy');
      expect(el.getAttribute('data-scope')).toBeNull();
      expect(el.getAttribute('aria-live')).toBeNull();

      document.body.appendChild(el);
      const statuses: string[] = [];
      el.addEventListener('mk-status-change', (ev) => {
        statuses.push((ev as CustomEvent<MonokCopyFeedbackStatusDetail>).detail.status);
      });

      await el.copy();
      expect(el.status).toBe('copied');

      // Disconnect clears pending timer so no idle event fires after timeout
      el.remove();
      el.setAttribute('disabled', '');
      expect(el.getAttribute('data-disabled')).toBe('false');
      vi.advanceTimersByTime(5000);
      expect(el.status).toBe('copied');
      expect(statuses).toEqual(['copied']);
    } finally {
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: originalClipboard,
      });
      vi.useRealTimers();
    }
  });

  it('supports next/prev/goTo/reset, logical inlineSize fill, and mk-step-change/mk-complete on mk-wc-steps-progress', () => {
    registerMonokStepsProgress();
    const el = document.createElement(MONOK_STEPS_PROGRESS_TAG) as MonokStepsProgressElement;
    el.setAttribute('count', '4');

    const bar = document.createElement('div');
    bar.setAttribute('data-part', 'bar');
    const fill = document.createElement('div');
    fill.setAttribute('data-part', 'fill');
    bar.appendChild(fill);
    const items = ['Plan', 'Build', 'Verify', 'Ship'].map((label) => {
      const node = document.createElement('button');
      node.type = 'button';
      node.setAttribute('data-part', 'item');
      node.textContent = label;
      return node;
    });
    el.append(bar, ...items);
    document.body.appendChild(el);

    const changes: number[] = [];
    let completedCount = 0;
    el.addEventListener('mk-step-change', (ev) => {
      changes.push((ev as CustomEvent<MonokStepsProgressStepChangeDetail>).detail.step);
    });
    el.addEventListener('mk-complete', () => {
      completedCount += 1;
    });

    expect(el.prev()).toBe(false);
    expect(el.next()).toBe(true);
    expect(el.step).toBe(1);
    expect(el.percent).toBe(33);
    expect(fill.style.inlineSize).toBe('33%');
    expect(bar.getAttribute('aria-valuenow')).toBe('1');
    expect(items.map((n) => n.getAttribute('data-state'))).toEqual([
      'done',
      'current',
      'upcoming',
      'upcoming',
    ]);

    expect(el.goTo(3)).toBe(true);
    expect(el.step).toBe(3);
    expect(fill.style.inlineSize).toBe('100%');
    expect(items[3]!.getAttribute('aria-current')).toBe('step');

    // next() on last step emits mk-complete and marks all items done
    expect(el.next()).toBe(true);
    expect(el.isCompleted).toBe(true);
    expect(completedCount).toBe(1);
    expect(items.map((n) => n.getAttribute('data-state'))).toEqual([
      'done',
      'done',
      'done',
      'done',
    ]);
    expect(el.next()).toBe(false);

    // prev() uncompletes and steps back
    expect(el.prev()).toBe(true);
    expect(el.isCompleted).toBe(false);
    expect(el.step).toBe(2);

    // reset() restores initial step 0
    el.reset();
    expect(el.step).toBe(0);
    expect(fill.style.inlineSize).toBe('0%');
    expect(changes).toEqual([1, 3, 2]);
  });

  it('enforces linear guard against jumping ahead more than one step past maxReached on mk-wc-steps-progress', () => {
    registerMonokStepsProgress();
    const el = document.createElement(MONOK_STEPS_PROGRESS_TAG) as MonokStepsProgressElement;
    el.setAttribute('count', '4');
    el.setAttribute('linear', '');
    document.body.appendChild(el);

    expect(el.goTo(2)).toBe(false);
    expect(el.step).toBe(0);
    expect(el.goTo(1)).toBe(true);
    expect(el.step).toBe(1);
    expect(el.goTo(3)).toBe(false);
    expect(el.goTo(2)).toBe(true);
    expect(el.goTo(0)).toBe(true);
    // Going back does not shrink maxReached, so jumping back to step 3 (maxReached+1) is allowed
    expect(el.goTo(3)).toBe(true);
    expect(el.step).toBe(3);
  });

  it('clamps step on count reduction and handles item clicks on mk-wc-steps-progress', () => {
    registerMonokStepsProgress();
    const el = document.createElement(MONOK_STEPS_PROGRESS_TAG) as MonokStepsProgressElement;
    const items = [0, 1, 2].map(() => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('data-part', 'item');
      return btn;
    });
    el.append(...items);
    document.body.appendChild(el);

    expect(el.count).toBe(3);
    items[2]!.click();
    expect(el.step).toBe(2);
    expect(el.getAttribute('aria-valuenow')).toBe('2');

    el.setAttribute('count', '2');
    expect(el.step).toBe(1);
    expect(el.getAttribute('aria-valuemax')).toBe('1');
  });

  it('guards disconnected attributeChangedCallback on mk-wc-steps-progress', () => {
    registerMonokStepsProgress();
    const el = document.createElement(MONOK_STEPS_PROGRESS_TAG) as MonokStepsProgressElement;
    el.setAttribute('step', '2');
    el.setAttribute('count', '4');
    expect(el.getAttribute('data-scope')).toBeNull();
    expect(el.getAttribute('data-step')).toBeNull();

    document.body.appendChild(el);
    expect(el.step).toBe(2);
    expect(el.getAttribute('data-step')).toBe('2');

    el.remove();
    el.setAttribute('step', '0');
    expect(el.getAttribute('data-step')).toBe('2');
  });

  it('tracks active section, sets aria-current="location", and emits mk-active-change on mk-wc-scroll-spy', () => {
    registerMonokScrollSpy();
    const el = document.createElement(MONOK_SCROLL_SPY_TAG) as MonokScrollSpyElement;
    el.setAttribute('offset-px', '80');
    const nav = document.createElement('nav');
    const links = ['intro', 'tokens', 'api'].map((id) => {
      const a = document.createElement('a');
      a.setAttribute('data-part', 'link');
      a.setAttribute('href', `#${id}`);
      a.textContent = id;
      nav.appendChild(a);
      return a;
    });
    el.appendChild(nav);
    document.body.appendChild(el);

    const seen: Array<string | null> = [];
    el.addEventListener('mk-active-change', (ev) => {
      seen.push((ev as CustomEvent<MonokScrollSpyActiveChangeDetail>).detail.activeId);
    });

    el.setSections([
      { id: 'intro', top: 0 },
      { id: 'tokens', top: 400 },
      { id: 'api', top: 900 },
    ]);

    expect(el.activeId).toBe('intro');
    expect(links[0]!.getAttribute('aria-current')).toBe('location');
    expect(links[1]!.hasAttribute('aria-current')).toBe(false);

    el.setAttribute('scroll-top', '350');
    // 350 + 80 = 430 >= 400 -> tokens
    expect(el.activeId).toBe('tokens');
    expect(links[0]!.hasAttribute('aria-current')).toBe(false);
    expect(links[1]!.getAttribute('aria-current')).toBe('location');
    expect(links[1]!.getAttribute('data-state')).toBe('active');
    expect(links[0]!.getAttribute('data-state')).toBe('inactive');

    el.setAttribute('scroll-top', '900');
    expect(el.activeId).toBe('api');
    expect(links[2]!.getAttribute('aria-current')).toBe('location');
    expect(seen).toEqual(['intro', 'tokens', 'api']);
  });

  it('performs bottom-snap activation for short trailing sections on mk-wc-scroll-spy', () => {
    registerMonokScrollSpy();
    const el = document.createElement(MONOK_SCROLL_SPY_TAG) as MonokScrollSpyElement;
    el.setAttribute('offset-px', '40');
    el.setAttribute('viewport-height', '600');
    el.setAttribute('scroll-height', '1000');
    const links = ['overview', 'details', 'footer'].map((id) => {
      const a = document.createElement('a');
      a.setAttribute('data-part', 'link');
      a.setAttribute('href', `#${id}`);
      el.appendChild(a);
      return a;
    });
    document.body.appendChild(el);

    el.setSections([
      { id: 'overview', top: 0 },
      { id: 'details', top: 300 },
      { id: 'footer', top: 960 },
    ]);

    // At scroll-top 380, threshold=420 (details), not at bottom yet (380+600=980 < 999)
    el.setAttribute('scroll-top', '380');
    expect(el.activeId).toBe('details');

    // At scroll-top 400, 400+600=1000 >= 999 -> snaps to last section ('footer')
    el.setAttribute('scroll-top', '400');
    expect(el.activeId).toBe('footer');
    expect(links[2]!.getAttribute('aria-current')).toBe('location');
  });

  it('resolves section offsets from document data-offset-top and preserves link DOM identity on mk-wc-scroll-spy', () => {
    registerMonokScrollSpy();
    const s1 = document.createElement('section');
    s1.id = 'spy-s1';
    s1.setAttribute('data-offset-top', '0');
    const s2 = document.createElement('section');
    s2.id = 'spy-s2';
    s2.setAttribute('data-offset-top', '500');
    document.body.append(s1, s2);

    const el = document.createElement(MONOK_SCROLL_SPY_TAG) as MonokScrollSpyElement;
    const nav = document.createElement('nav');
    const l1 = document.createElement('a');
    l1.href = '#spy-s1';
    const l2 = document.createElement('a');
    l2.href = '#spy-s2';
    nav.append(l1, l2);
    el.appendChild(nav);
    document.body.appendChild(el);

    expect(nav.children[0]).toBe(l1);
    expect(nav.children[1]).toBe(l2);
    expect(el.activeId).toBe('spy-s1');

    el.setAttribute('scroll-top', '450');
    expect(el.activeId).toBe('spy-s2');
    expect(l2.getAttribute('aria-current')).toBe('location');

    s1.remove();
    s2.remove();
  });

  it('guards disconnected attributeChangedCallback and registers idempotently on mk-wc-scroll-spy', () => {
    expect(registerMonokScrollSpy()).toBe(false);
    const el = document.createElement(MONOK_SCROLL_SPY_TAG) as MonokScrollSpyElement;
    el.setAttribute('offset-px', '120');
    el.setAttribute('scroll-top', '300');
    expect(el.getAttribute('data-scope')).toBeNull();
    expect(el.getAttribute('data-offset-px')).toBeNull();

    document.body.appendChild(el);
    expect(el.getAttribute('data-scope')).toBe('scroll-spy');
    expect(el.getAttribute('data-offset-px')).toBe('120');

    el.remove();
    el.setAttribute('offset-px', '40');
    expect(el.getAttribute('data-offset-px')).toBe('120');
  });

  it('auto-hides at selected-count 0 and syncs [data-part="count"] on mk-wc-action-bar', () => {
    registerMonokActionBar();
    const el = document.createElement(MONOK_ACTION_BAR_TAG) as MonokActionBarElement;
    el.setAttribute('selected-count', '0');
    el.setAttribute('count-label', '{count} items selected');

    const countEl = document.createElement('span');
    countEl.setAttribute('data-part', 'count');
    el.appendChild(countEl);
    document.body.appendChild(el);

    expect(el.hidden).toBe(true);
    expect(el.open).toBe(false);
    expect(el.getAttribute('data-open')).toBe('false');
    expect(el.getAttribute('role')).toBe('region');
    expect(countEl.textContent).toBe('0 items selected');

    el.setAttribute('selected-count', '3');
    expect(el.hidden).toBe(false);
    expect(el.open).toBe(true);
    expect(el.getAttribute('data-open')).toBe('true');
    expect(el.getAttribute('data-state')).toBe('open');
    expect(countEl.textContent).toBe('3 items selected');

    // Negative / invalid counts clamp to 0 and auto-hide
    el.setAttribute('selected-count', '-2');
    expect(el.selectedCount).toBe(0);
    expect(el.hidden).toBe(true);
  });

  it('emits mk-action with actionId and mk-clear with previousCount on mk-wc-action-bar', () => {
    registerMonokActionBar();
    const el = document.createElement(MONOK_ACTION_BAR_TAG) as MonokActionBarElement;
    el.setAttribute('selected-count', '2');

    const countEl = document.createElement('span');
    countEl.setAttribute('data-part', 'count');
    const archiveBtn = document.createElement('button');
    archiveBtn.type = 'button';
    archiveBtn.setAttribute('data-part', 'action');
    archiveBtn.setAttribute('data-action-id', 'archive');
    archiveBtn.textContent = 'Archive';
    const clearBtn = document.createElement('button');
    clearBtn.type = 'button';
    clearBtn.setAttribute('data-part', 'clear');
    clearBtn.textContent = 'Clear';

    el.append(countEl, archiveBtn, clearBtn);
    document.body.appendChild(el);

    const actions: MonokActionBarActionDetail[] = [];
    const clears: MonokActionBarClearDetail[] = [];
    el.addEventListener('mk-action', (ev) => {
      actions.push((ev as CustomEvent<MonokActionBarActionDetail>).detail);
    });
    el.addEventListener('mk-clear', (ev) => {
      clears.push((ev as CustomEvent<MonokActionBarClearDetail>).detail);
    });

    // Preserves child identity
    expect(el.children[1]).toBe(archiveBtn);
    expect(el.children[2]).toBe(clearBtn);

    archiveBtn.click();
    expect(actions).toEqual([{ actionId: 'archive' }]);
    expect(el.selectedCount).toBe(2);

    clearBtn.click();
    expect(clears).toEqual([{ previousCount: 2 }]);
    expect(el.selectedCount).toBe(0);
    expect(el.hidden).toBe(true);
    expect(countEl.textContent).toBe('0 selected');
  });

  it('guards disabled host without overwriting individually disabled buttons on mk-wc-action-bar', () => {
    registerMonokActionBar();
    const el = document.createElement(MONOK_ACTION_BAR_TAG) as MonokActionBarElement;
    el.setAttribute('selected-count', '4');

    const enabledBtn = document.createElement('button');
    enabledBtn.type = 'button';
    enabledBtn.setAttribute('data-part', 'action');
    enabledBtn.setAttribute('data-action-id', 'export');
    const lockedBtn = document.createElement('button');
    lockedBtn.type = 'button';
    lockedBtn.setAttribute('data-part', 'action');
    lockedBtn.setAttribute('data-action-id', 'delete');
    lockedBtn.disabled = true;
    const clearBtn = document.createElement('button');
    clearBtn.type = 'button';
    clearBtn.setAttribute('data-part', 'clear');
    el.append(enabledBtn, lockedBtn, clearBtn);
    document.body.appendChild(el);

    const actions: string[] = [];
    el.addEventListener('mk-action', (ev) => {
      actions.push((ev as CustomEvent<MonokActionBarActionDetail>).detail.actionId);
    });

    el.setAttribute('disabled', '');
    expect(enabledBtn.disabled).toBe(true);
    expect(clearBtn.disabled).toBe(true);
    expect(lockedBtn.disabled).toBe(true);
    enabledBtn.click();
    expect(el.triggerAction('export')).toBe(false);
    expect(el.clear()).toBe(false);
    expect(actions).toEqual([]);

    // Re-enabling host restores only host-disabled buttons, preserving lockedBtn
    el.removeAttribute('disabled');
    expect(enabledBtn.disabled).toBe(false);
    expect(clearBtn.disabled).toBe(false);
    expect(lockedBtn.disabled).toBe(true);
    lockedBtn.click();
    expect(actions).toEqual([]);
    enabledBtn.click();
    expect(actions).toEqual(['export']);
  });

  it('guards disconnected attributeChangedCallback and registers idempotently on mk-wc-action-bar', () => {
    expect(registerMonokActionBar()).toBe(false);
    const el = document.createElement(MONOK_ACTION_BAR_TAG) as MonokActionBarElement;
    el.setAttribute('selected-count', '5');
    expect(el.getAttribute('data-scope')).toBeNull();
    expect(el.getAttribute('data-selected-count')).toBeNull();

    document.body.appendChild(el);
    expect(el.getAttribute('data-scope')).toBe('action-bar');
    expect(el.getAttribute('data-selected-count')).toBe('5');
    expect(el.hidden).toBe(false);

    el.remove();
    el.setAttribute('selected-count', '0');
    expect(el.getAttribute('data-selected-count')).toBe('5');
  });

  it('applies asymmetric scroll hysteresis and emits mk-elevated-change on mk-wc-sticky-header', () => {
    registerMonokStickyHeader();
    const el = document.createElement(MONOK_STICKY_HEADER_TAG) as MonokStickyHeaderElement;
    el.setAttribute('enter-px', '20');
    el.setAttribute('exit-px', '8');
    el.setAttribute('scroll-top', '0');

    const title = document.createElement('span');
    title.textContent = 'Monok UI';
    el.appendChild(title);
    document.body.appendChild(el);

    const events: MonokStickyHeaderElevatedDetail[] = [];
    el.addEventListener('mk-elevated-change', (ev) => {
      events.push((ev as CustomEvent<MonokStickyHeaderElevatedDetail>).detail);
    });

    // Preserves child identity and starts resting
    expect(el.firstChild).toBe(title);
    expect(el.elevated).toBe(false);
    expect(el.getAttribute('data-elevated')).toBe('false');
    expect(el.getAttribute('data-state')).toBe('resting');

    // Below enter-px stays resting
    el.setAttribute('scroll-top', '19');
    expect(el.elevated).toBe(false);
    expect(events).toEqual([]);

    // Reaches enter-px -> elevates
    el.setAttribute('scroll-top', '20');
    expect(el.elevated).toBe(true);
    expect(el.getAttribute('data-elevated')).toBe('true');
    expect(el.getAttribute('data-state')).toBe('elevated');

    // Inside hysteresis deadband (between exit-px 8 and enter-px 20) stays elevated
    el.setAttribute('scroll-top', '12');
    expect(el.elevated).toBe(true);
    el.setAttribute('scroll-top', '9');
    expect(el.elevated).toBe(true);

    // At/below exit-px -> rests
    el.setAttribute('scroll-top', '8');
    expect(el.elevated).toBe(false);
    expect(el.getAttribute('data-elevated')).toBe('false');
    expect(events).toEqual([{ elevated: true }, { elevated: false }]);
  });

  it('clamps exit-px to enter-px and ignores invalid numbers on mk-wc-sticky-header', () => {
    registerMonokStickyHeader();
    const el = document.createElement(MONOK_STICKY_HEADER_TAG) as MonokStickyHeaderElement;
    el.setAttribute('enter-px', '10');
    el.setAttribute('exit-px', '40');
    el.setAttribute('scroll-top', '-5');
    document.body.appendChild(el);

    expect(el.enterPx).toBe(10);
    expect(el.exitPx).toBe(10);
    expect(el.scrollTop).toBe(0);
    expect(el.elevated).toBe(false);

    el.setAttribute('scroll-top', '10');
    expect(el.elevated).toBe(true);
    el.setAttribute('scroll-top', '9');
    expect(el.elevated).toBe(false);
  });

  it('supports default enter-px=16 / exit-px=8 and preserves elevated initial state on mk-wc-sticky-header', () => {
    registerMonokStickyHeader();
    const el = document.createElement(MONOK_STICKY_HEADER_TAG) as MonokStickyHeaderElement;
    el.setAttribute('scroll-top', '24');
    document.body.appendChild(el);

    expect(el.enterPx).toBe(16);
    expect(el.exitPx).toBe(8);
    expect(el.elevated).toBe(true);
    expect(el.getAttribute('data-elevated')).toBe('true');

    el.setAttribute('scroll-top', '10');
    expect(el.elevated).toBe(true);
    el.setAttribute('scroll-top', '6');
    expect(el.elevated).toBe(false);
  });

  it('guards disconnected attributeChangedCallback and registers idempotently on mk-wc-sticky-header', () => {
    expect(registerMonokStickyHeader()).toBe(false);
    const el = document.createElement(MONOK_STICKY_HEADER_TAG) as MonokStickyHeaderElement;
    el.setAttribute('scroll-top', '50');
    expect(el.getAttribute('data-scope')).toBeNull();
    expect(el.getAttribute('data-elevated')).toBeNull();

    document.body.appendChild(el);
    expect(el.getAttribute('data-scope')).toBe('sticky-header');
    expect(el.getAttribute('data-elevated')).toBe('true');

    el.remove();
    el.setAttribute('scroll-top', '0');
    expect(el.getAttribute('data-elevated')).toBe('true');
  });

  it('enhances [data-part="step"] buttons with aria-current="step" and emits mk-step-change on mk-wc-stepper-nav', () => {
    registerMonokStepperNav();
    const el = document.createElement(MONOK_STEPPER_NAV_TAG) as MonokStepperNavElement;
    el.setAttribute('current-index', '0');

    const s0 = document.createElement('button');
    s0.type = 'button';
    s0.setAttribute('data-part', 'step');
    s0.setAttribute('data-step-id', 'account');
    s0.textContent = 'Account';
    const s1 = document.createElement('button');
    s1.type = 'button';
    s1.setAttribute('data-part', 'step');
    s1.setAttribute('data-step-id', 'plan');
    s1.textContent = 'Plan';
    const s2 = document.createElement('button');
    s2.type = 'button';
    s2.setAttribute('data-part', 'step');
    s2.setAttribute('data-step-id', 'review');
    s2.textContent = 'Review';

    el.append(s0, s1, s2);
    document.body.appendChild(el);

    // Non-destructive child identity
    expect(el.children[0]).toBe(s0);
    expect(el.children[1]).toBe(s1);
    expect(el.children[2]).toBe(s2);
    expect(el.getAttribute('role')).toBe('navigation');
    expect(s0.getAttribute('aria-current')).toBe('step');
    expect(s1.hasAttribute('aria-current')).toBe(false);
    expect(s0.getAttribute('data-state')).toBe('current');
    expect(s1.getAttribute('data-state')).toBe('upcoming');

    const events: MonokStepperNavChangeDetail[] = [];
    el.addEventListener('mk-step-change', (ev) => {
      events.push((ev as CustomEvent<MonokStepperNavChangeDetail>).detail);
    });

    // Non-linear allows direct jump to step 2
    s2.click();
    expect(el.currentIndex).toBe(2);
    expect(s0.getAttribute('data-state')).toBe('completed');
    expect(s1.getAttribute('data-state')).toBe('completed');
    expect(s2.getAttribute('aria-current')).toBe('step');
    expect(s0.hasAttribute('aria-current')).toBe(false);
    expect(events).toEqual([{ index: 2, id: 'review' }]);
  });

  it('enforces linear progression guard and allows revisiting reached steps on mk-wc-stepper-nav', () => {
    registerMonokStepperNav();
    const el = document.createElement(MONOK_STEPPER_NAV_TAG) as MonokStepperNavElement;
    el.setAttribute('linear', '');
    el.setAttribute('current-index', '0');

    const steps = ['a', 'b', 'c'].map((id) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('data-part', 'step');
      btn.setAttribute('data-step-id', id);
      btn.textContent = id.toUpperCase();
      return btn;
    });
    el.append(...steps);
    document.body.appendChild(el);

    const events: MonokStepperNavChangeDetail[] = [];
    el.addEventListener('mk-step-change', (ev) => {
      events.push((ev as CustomEvent<MonokStepperNavChangeDetail>).detail);
    });

    // Step 2 locked while at 0
    expect(steps[2]!.disabled).toBe(true);
    expect(el.goTo(2)).toBe(false);
    expect(el.currentIndex).toBe(0);

    // Advance 0 -> 1 unlocks step 2
    steps[1]!.click();
    expect(el.currentIndex).toBe(1);
    expect(steps[2]!.disabled).toBe(false);

    // Revisit 0, then jump forward to unlocked 2
    steps[0]!.click();
    expect(el.currentIndex).toBe(0);
    expect(steps[2]!.disabled).toBe(false);
    steps[2]!.click();
    expect(el.currentIndex).toBe(2);
    expect(events).toEqual([
      { index: 1, id: 'b' },
      { index: 0, id: 'a' },
      { index: 2, id: 'c' },
    ]);
  });

  it('skips individually disabled step buttons even across host disable toggles on mk-wc-stepper-nav', () => {
    registerMonokStepperNav();
    const el = document.createElement(MONOK_STEPPER_NAV_TAG) as MonokStepperNavElement;
    el.setAttribute('linear', '');

    const s0 = document.createElement('button');
    s0.type = 'button';
    s0.setAttribute('data-part', 'step');
    s0.setAttribute('data-step-id', 'one');
    const s1 = document.createElement('button');
    s1.type = 'button';
    s1.setAttribute('data-part', 'step');
    s1.setAttribute('data-step-id', 'two');
    s1.disabled = true;
    const s2 = document.createElement('button');
    s2.type = 'button';
    s2.setAttribute('data-part', 'step');
    s2.setAttribute('data-step-id', 'three');

    el.append(s0, s1, s2);
    document.body.appendChild(el);

    // Next enabled step after 0 skips disabled s1 -> s2 is unlocked
    expect(s1.disabled).toBe(true);
    expect(s2.disabled).toBe(false);
    expect(el.goTo(1)).toBe(false);
    expect(el.goTo(2)).toBe(true);
    expect(el.currentIndex).toBe(2);

    // Host disable/re-enable preserves s1 disabled
    el.setAttribute('disabled', '');
    expect(s0.disabled).toBe(true);
    expect(s1.disabled).toBe(true);
    expect(s2.disabled).toBe(true);

    el.removeAttribute('disabled');
    expect(s0.disabled).toBe(false);
    expect(s1.disabled).toBe(true);
    expect(s2.disabled).toBe(false);
  });

  it('guards disconnected attributeChangedCallback and registers idempotently on mk-wc-stepper-nav', () => {
    expect(registerMonokStepperNav()).toBe(false);
    const el = document.createElement(MONOK_STEPPER_NAV_TAG) as MonokStepperNavElement;
    el.setAttribute('current-index', '2');
    expect(el.getAttribute('data-scope')).toBeNull();
    expect(el.getAttribute('data-current-index')).toBeNull();

    document.body.appendChild(el);
    expect(el.getAttribute('data-scope')).toBe('stepper-nav');
    expect(el.getAttribute('data-current-index')).toBe('0');

    el.remove();
    el.setAttribute('current-index', '3');
    expect(el.getAttribute('data-current-index')).toBe('0');
  });

  it('formats IEC and SI byte counts with tabular numerals on mk-wc-file-size', () => {
    registerMonokFileSize();
    const el = document.createElement(MONOK_FILE_SIZE_TAG) as MonokFileSizeElement;
    el.setAttribute('bytes', '1536');
    document.body.appendChild(el);

    expect(el.getAttribute('data-scope')).toBe('file-size');
    expect(el.getAttribute('data-standard')).toBe('iec');
    expect(el.style.fontVariantNumeric).toBe('tabular-nums');
    expect(el.textContent).toBe('1.5 KiB');
    expect(el.getAttribute('data-formatted')).toBe('1.5 KiB');

    el.setAttribute('standard', 'si');
    el.setAttribute('bytes', '1500');
    el.setAttribute('decimals', '2');
    expect(el.textContent).toBe('1.50 KB');
    expect(el.formatted).toBe('1.50 KB');
  });

  it('guards non-finite and negative values and preserves host children when bytes is missing on mk-wc-file-size', () => {
    registerMonokFileSize();
    const el = document.createElement(MONOK_FILE_SIZE_TAG) as MonokFileSizeElement;
    const fallback = document.createElement('span');
    fallback.textContent = 'Unknown size';
    el.appendChild(fallback);
    document.body.appendChild(el);

    // Missing bytes preserves host child node
    expect(el.firstChild).toBe(fallback);
    expect(fallback.textContent).toBe('Unknown size');
    expect(el.hasAttribute('data-formatted')).toBe(false);

    // Invalid/negative bytes ignored and do not wipe fallback child
    el.setAttribute('bytes', '-100');
    expect(el.bytes).toBeNull();
    expect(el.firstChild).toBe(fallback);
    el.setAttribute('bytes', 'NaN');
    expect(el.bytes).toBeNull();
    expect(el.firstChild).toBe(fallback);

    // Helper returns empty string on invalid inputs and promotes boundary rounding
    expect(formatMonokFileSize(-1)).toBe('');
    expect(formatMonokFileSize(Number.POSITIVE_INFINITY)).toBe('');
    expect(formatMonokFileSize(1024 * 1024 - 1, 'iec', 1)).toBe('1.0 MiB');
  });

  it('updates [data-part="value"] non-destructively and clamps decimals on mk-wc-file-size', () => {
    registerMonokFileSize();
    const el = document.createElement(MONOK_FILE_SIZE_TAG) as MonokFileSizeElement;
    const label = document.createElement('span');
    label.setAttribute('data-part', 'label');
    label.textContent = 'Bundle: ';
    const value = document.createElement('span');
    value.setAttribute('data-part', 'value');
    el.append(label, value);
    el.setAttribute('bytes', '512');
    el.setAttribute('decimals', '12');
    document.body.appendChild(el);

    expect(el.children[0]).toBe(label);
    expect(el.children[1]).toBe(value);
    expect(el.decimals).toBe(6);
    expect(value.textContent).toBe('512 B');

    el.setAttribute('bytes', '2097152');
    el.setAttribute('decimals', '0');
    expect(value.textContent).toBe('2 MiB');
  });

  it('guards disconnected attributeChangedCallback and registers idempotently on mk-wc-file-size', () => {
    expect(registerMonokFileSize()).toBe(false);
    const el = document.createElement(MONOK_FILE_SIZE_TAG) as MonokFileSizeElement;
    el.setAttribute('bytes', '1024');
    expect(el.getAttribute('data-scope')).toBeNull();
    expect(el.textContent).toBe('');

    document.body.appendChild(el);
    expect(el.getAttribute('data-scope')).toBe('file-size');
    expect(el.textContent).toBe('1.0 KiB');

    el.remove();
    el.setAttribute('bytes', '2048');
    expect(el.textContent).toBe('1.0 KiB');
  });

  it('formats Mod+Shift+K for mac and other platforms on mk-wc-shortcut-chord', () => {
    registerMonokShortcutChord();
    const el = document.createElement(MONOK_SHORTCUT_CHORD_TAG) as MonokShortcutChordElement;
    el.setAttribute('chord', 'Mod+Shift+K');
    el.setAttribute('platform', 'mac');
    document.body.appendChild(el);

    expect(el.getAttribute('data-scope')).toBe('shortcut-chord');
    expect(el.getAttribute('data-platform')).toBe('mac');
    expect(el.textContent).toBe('⇧⌘K');
    expect(el.formatted).toBe('⇧⌘K');

    el.setAttribute('platform', 'other');
    expect(el.textContent).toBe('Ctrl+Shift+K');
    expect(el.getAttribute('data-formatted')).toBe('Ctrl+Shift+K');
  });

  it('updates [data-part="label"] non-destructively without replacing sibling icons on mk-wc-shortcut-chord', () => {
    registerMonokShortcutChord();
    const el = document.createElement(MONOK_SHORTCUT_CHORD_TAG) as MonokShortcutChordElement;
    el.setAttribute('chord', 'Alt+Enter');
    el.setAttribute('platform', 'mac');
    const icon = document.createElement('span');
    icon.setAttribute('data-part', 'icon');
    icon.textContent = '⌨';
    const label = document.createElement('span');
    label.setAttribute('data-part', 'label');
    el.append(icon, label);
    document.body.appendChild(el);

    expect(el.children[0]).toBe(icon);
    expect(el.children[1]).toBe(label);
    expect(label.textContent).toBe('⌥↵');

    el.setAttribute('platform', 'other');
    expect(label.textContent).toBe('Alt+Enter');
    expect(el.children[0]).toBe(icon);
  });

  it('preserves existing host children when chord is empty or invalid and supports helper formatting on mk-wc-shortcut-chord', () => {
    registerMonokShortcutChord();
    const el = document.createElement(MONOK_SHORTCUT_CHORD_TAG) as MonokShortcutChordElement;
    const preset = document.createElement('kbd');
    preset.textContent = 'Custom';
    el.appendChild(preset);
    document.body.appendChild(el);

    expect(el.firstChild).toBe(preset);
    expect(el.hasAttribute('data-formatted')).toBe(false);

    // Modifier-only chord produces empty string and does not overwrite host
    el.setAttribute('chord', 'Shift+');
    expect(el.formatted).toBe('');
    expect(el.firstChild).toBe(preset);
    expect(formatMonokShortcutChord('Ctrl+Alt+Delete', 'mac')).toBe('⌃⌥⌦');
    expect(formatMonokShortcutChord('Mod+Space', 'other')).toBe('Ctrl+Space');
  });

  it('guards disconnected attributeChangedCallback and registers idempotently on mk-wc-shortcut-chord', () => {
    expect(registerMonokShortcutChord()).toBe(false);
    const el = document.createElement(MONOK_SHORTCUT_CHORD_TAG) as MonokShortcutChordElement;
    el.setAttribute('chord', 'Mod+K');
    el.setAttribute('platform', 'mac');
    expect(el.getAttribute('data-scope')).toBeNull();
    expect(el.textContent).toBe('');

    document.body.appendChild(el);
    expect(el.getAttribute('data-scope')).toBe('shortcut-chord');
    expect(el.textContent).toBe('⌘K');

    el.remove();
    el.setAttribute('platform', 'other');
    expect(el.textContent).toBe('⌘K');
  });

  it('redacts last4, email, and secret identically to MonokPrivacyMaskService on mk-wc-masked-value', () => {
    registerMonokMaskedValue();
    expect(maskMonokLast4('4242 1234 5678 9012')).toBe('•••• 9012');
    expect(maskMonokLast4('1234')).toBe('••••');
    expect(maskMonokEmail('alice@example.com')).toBe('a***@example.com');
    expect(maskMonokEmail('a@example.com')).toBe('*@example.com');
    expect(maskMonokEmail('not-an-email')).toBe('••••');
    expect(maskMonokSecret('sk_live_1234567890')).toBe('sk_••••7890');
    expect(maskMonokSecret('short')).toBe('•••••');
    expect(formatMonokMaskedValue('4111 1111 1111 1111', 'last4')).toBe('•••• 1111');

    const el = document.createElement(MONOK_MASKED_VALUE_TAG) as MonokMaskedValueElement;
    el.setAttribute('value', 'sk_live_1234567890');
    document.body.appendChild(el);

    expect(el.getAttribute('data-scope')).toBe('masked-value');
    expect(el.getAttribute('data-kind')).toBe('secret');
    expect(el.getAttribute('data-masked')).toBe('true');
    expect(el.getAttribute('data-revealed')).toBe('false');
    expect(el.textContent).toBe('sk_••••7890');
  });

  it('toggles raw vs masked text inside [data-part="display"] non-destructively on mk-wc-masked-value', () => {
    registerMonokMaskedValue();
    const el = document.createElement(MONOK_MASKED_VALUE_TAG) as MonokMaskedValueElement;
    el.setAttribute('kind', 'email');
    el.setAttribute('value', 'dev@monok.ui');

    const icon = document.createElement('span');
    icon.setAttribute('data-part', 'icon');
    icon.textContent = '🔒';
    const display = document.createElement('span');
    display.setAttribute('data-part', 'display');
    el.append(icon, display);
    document.body.appendChild(el);

    expect(el.children[0]).toBe(icon);
    expect(el.children[1]).toBe(display);
    expect(display.textContent).toBe('d***@monok.ui');
    expect(el.displayValue).toBe('d***@monok.ui');

    el.setAttribute('revealed', '');
    expect(el.revealed).toBe(true);
    expect(el.getAttribute('data-masked')).toBe('false');
    expect(el.getAttribute('data-revealed')).toBe('true');
    expect(display.textContent).toBe('dev@monok.ui');

    el.setAttribute('revealed', 'false');
    expect(el.revealed).toBe(false);
    expect(display.textContent).toBe('d***@monok.ui');
    expect(el.children[0]).toBe(icon);
  });

  it('preserves existing host children when value is empty and switches kind dynamically on mk-wc-masked-value', () => {
    registerMonokMaskedValue();
    const el = document.createElement(MONOK_MASKED_VALUE_TAG) as MonokMaskedValueElement;
    const fallback = document.createElement('span');
    fallback.textContent = 'Unset';
    el.appendChild(fallback);
    document.body.appendChild(el);

    expect(el.firstChild).toBe(fallback);
    expect(el.hasAttribute('data-masked')).toBe(false);

    const host = document.createElement(MONOK_MASKED_VALUE_TAG) as MonokMaskedValueElement;
    host.setAttribute('value', '4242 0000 0000 8888');
    host.setAttribute('kind', 'last4');
    document.body.appendChild(host);
    expect(host.textContent).toBe('•••• 8888');

    host.setAttribute('kind', 'secret');
    expect(host.textContent).toBe('424••••8888');
  });

  it('guards disconnected attributeChangedCallback and registers idempotently on mk-wc-masked-value', () => {
    expect(registerMonokMaskedValue()).toBe(false);
    const el = document.createElement(MONOK_MASKED_VALUE_TAG) as MonokMaskedValueElement;
    el.setAttribute('value', 'sk_test_123456');
    el.setAttribute('kind', 'secret');
    expect(el.getAttribute('data-scope')).toBeNull();
    expect(el.textContent).toBe('');

    document.body.appendChild(el);
    expect(el.getAttribute('data-scope')).toBe('masked-value');
    expect(el.textContent).toBe('sk_••••3456');

    el.remove();
    el.setAttribute('revealed', '');
    expect(el.textContent).toBe('sk_••••3456');
  });

  it('sets role="status", data-has-failures, and formats label on mk-wc-queue-status', () => {
    registerMonokQueueStatus();
    expect(formatMonokQueueStatus(2, 5, 0)).toBe('2/5 completed');
    expect(formatMonokQueueStatus(2, 5, 1)).toBe('2/5 completed · 1 failed');

    const el = document.createElement(MONOK_QUEUE_STATUS_TAG) as MonokQueueStatusElement;
    el.setAttribute('completed', '2');
    el.setAttribute('total', '5');
    el.setAttribute('failed', '0');
    document.body.appendChild(el);

    expect(el.getAttribute('data-scope')).toBe('queue-status');
    expect(el.getAttribute('role')).toBe('status');
    expect(el.getAttribute('data-has-failures')).toBe('false');
    expect(el.hasFailures).toBe(false);
    expect(el.textContent).toBe('2/5 completed');

    el.setAttribute('failed', '1');
    expect(el.getAttribute('data-has-failures')).toBe('true');
    expect(el.hasFailures).toBe(true);
    expect(el.textContent).toBe('2/5 completed · 1 failed');
  });

  it('clamps non-finite, negative, and out-of-range counts on mk-wc-queue-status', () => {
    registerMonokQueueStatus();
    const el = document.createElement(MONOK_QUEUE_STATUS_TAG) as MonokQueueStatusElement;
    el.setAttribute('total', '4');
    el.setAttribute('completed', '99');
    el.setAttribute('failed', '-3');
    document.body.appendChild(el);

    expect(el.total).toBe(4);
    expect(el.completed).toBe(4);
    expect(el.failed).toBe(0);
    expect(el.getAttribute('data-has-failures')).toBe('false');
    expect(el.textContent).toBe('4/4 completed');

    el.setAttribute('total', 'NaN');
    el.setAttribute('completed', 'Infinity');
    el.setAttribute('failed', '2');
    expect(el.total).toBe(0);
    expect(el.completed).toBe(0);
    expect(el.failed).toBe(2);
    expect(el.getAttribute('data-has-failures')).toBe('true');
    expect(el.textContent).toBe('0/0 completed · 2 failed');
  });

  it('updates [data-part="label"] non-destructively and preserves hand-authored role on mk-wc-queue-status', () => {
    registerMonokQueueStatus();
    const el = document.createElement(MONOK_QUEUE_STATUS_TAG) as MonokQueueStatusElement;
    el.setAttribute('role', 'region');
    el.setAttribute('total', '3');
    el.setAttribute('completed', '1');

    const dot = document.createElement('span');
    dot.setAttribute('data-part', 'dot');
    const label = document.createElement('span');
    label.setAttribute('data-part', 'label');
    el.append(dot, label);
    document.body.appendChild(el);

    expect(el.getAttribute('role')).toBe('region');
    expect(el.children[0]).toBe(dot);
    expect(el.children[1]).toBe(label);
    expect(label.textContent).toBe('1/3 completed');

    el.setAttribute('completed', '3');
    expect(label.textContent).toBe('3/3 completed');
    expect(el.children[0]).toBe(dot);
  });

  it('guards disconnected attributeChangedCallback and registers idempotently on mk-wc-queue-status', () => {
    expect(registerMonokQueueStatus()).toBe(false);
    const el = document.createElement(MONOK_QUEUE_STATUS_TAG) as MonokQueueStatusElement;
    el.setAttribute('completed', '1');
    el.setAttribute('total', '3');
    el.setAttribute('failed', '1');
    expect(el.getAttribute('data-scope')).toBeNull();
    expect(el.textContent).toBe('');

    document.body.appendChild(el);
    expect(el.getAttribute('data-scope')).toBe('queue-status');
    expect(el.textContent).toBe('1/3 completed · 1 failed');

    el.remove();
    el.setAttribute('completed', '2');
    expect(el.textContent).toBe('1/3 completed · 1 failed');
  });

  it('slugifies source and mirrors MonokSlugService helpers on mk-wc-slug-preview', () => {
    registerMonokSlugPreview();
    expect(slugifyMonok('  Hello, Monok UI! v2.0  ')).toBe('hello-monok-ui-v2-0');
    expect(slugifyMonok('alpha-beta-gamma', 11)).toBe('alpha-beta');
    expect(slugifyMonok('abc', Number.NaN)).toBe('abc');
    expect(sanitizeMonokFilename('CON.txt')).toBe('_CON.txt');
    expect(sanitizeMonokFilename('a/b:c*?.md  ')).toBe('abc.md');
    expect(sanitizeMonokFilename('   ', 'report')).toBe('report');
    expect(formatMonokSlugPreview('Hello World!', '/docs/', 64)).toBe('/docs/hello-world');
    expect(formatMonokSlugPreview('!!!', '/')).toBe('');

    const el = document.createElement(MONOK_SLUG_PREVIEW_TAG) as MonokSlugPreviewElement;
    el.setAttribute('source', 'Release Notes 2026');
    document.body.appendChild(el);

    expect(el.getAttribute('data-scope')).toBe('slug-preview');
    expect(el.getAttribute('data-prefix')).toBe('/');
    expect(el.getAttribute('data-max-length')).toBe('64');
    expect(el.getAttribute('data-slug')).toBe('release-notes-2026');
    expect(el.getAttribute('data-empty')).toBe('false');
    expect(el.textContent).toBe('/release-notes-2026');
  });

  it('applies custom prefix/max-length and updates [data-part="value"] non-destructively on mk-wc-slug-preview', () => {
    registerMonokSlugPreview();
    const el = document.createElement(MONOK_SLUG_PREVIEW_TAG) as MonokSlugPreviewElement;
    el.setAttribute('source', 'Quick Start Guide');
    el.setAttribute('prefix', '/blog/');
    el.setAttribute('max-length', '12');

    const icon = document.createElement('span');
    icon.setAttribute('data-part', 'icon');
    icon.textContent = '#';
    const val = document.createElement('span');
    val.setAttribute('data-part', 'value');
    el.append(icon, val);
    document.body.appendChild(el);

    expect(el.children[0]).toBe(icon);
    expect(el.children[1]).toBe(val);
    expect(el.slug).toBe('quick-start');
    expect(el.preview).toBe('/blog/quick-start');
    expect(val.textContent).toBe('/blog/quick-start');

    el.setAttribute('prefix', '');
    expect(el.prefix).toBe('');
    expect(val.textContent).toBe('quick-start');

    el.setAttribute('max-length', '0');
    expect(el.maxLength).toBe(1);
    expect(val.textContent).toBe('q');
    expect(el.children[0]).toBe(icon);
  });

  it('preserves existing host children when source is empty and clears stale text for non-alphanumeric source on mk-wc-slug-preview', () => {
    registerMonokSlugPreview();
    const el = document.createElement(MONOK_SLUG_PREVIEW_TAG) as MonokSlugPreviewElement;
    const fallback = document.createElement('span');
    fallback.textContent = 'No slug';
    el.appendChild(fallback);
    document.body.appendChild(el);

    expect(el.firstChild).toBe(fallback);
    expect(el.getAttribute('data-empty')).toBe('true');
    expect(el.hasAttribute('data-slug')).toBe(false);

    const host = document.createElement(MONOK_SLUG_PREVIEW_TAG) as MonokSlugPreviewElement;
    host.setAttribute('source', 'Hello');
    document.body.appendChild(host);
    expect(host.textContent).toBe('/hello');

    host.setAttribute('source', '---');
    expect(host.getAttribute('data-empty')).toBe('true');
    expect(host.getAttribute('data-slug')).toBe('');
    expect(host.textContent).toBe('');
  });

  it('guards disconnected attributeChangedCallback and registers idempotently on mk-wc-slug-preview', () => {
    expect(registerMonokSlugPreview()).toBe(false);
    const el = document.createElement(MONOK_SLUG_PREVIEW_TAG) as MonokSlugPreviewElement;
    el.setAttribute('source', 'Design Tokens');
    el.setAttribute('prefix', '/docs/');
    expect(el.getAttribute('data-scope')).toBeNull();
    expect(el.textContent).toBe('');

    document.body.appendChild(el);
    expect(el.getAttribute('data-scope')).toBe('slug-preview');
    expect(el.textContent).toBe('/docs/design-tokens');

    el.remove();
    el.setAttribute('source', 'Updated Slug');
    expect(el.textContent).toBe('/docs/design-tokens');
  });

  it('computes and formats page slices with default role="status" on mk-wc-page-slice', () => {
    registerMonokPageSlice();
    expect(computeMonokPageSlice({ total: 42, page: 2, pageSize: 10 })).toEqual({
      page: 2,
      pageSize: 10,
      totalPages: 5,
      startIndex: 10,
      endIndexExclusive: 20,
      rangeStart: 11,
      rangeEnd: 20,
    });
    expect(formatMonokPageSlice({ total: 42, page: 2, pageSize: 10 })).toBe('11–20 of 42');
    expect(formatMonokPageSlice({ total: 0, page: 1, pageSize: 10 })).toBe('0 of 0');

    const el = document.createElement(MONOK_PAGE_SLICE_TAG) as MonokPageSliceElement;
    el.setAttribute('total', '42');
    el.setAttribute('page', '2');
    el.setAttribute('page-size', '10');
    document.body.appendChild(el);

    expect(el.getAttribute('data-scope')).toBe('page-slice');
    expect(el.getAttribute('role')).toBe('status');
    expect(el.getAttribute('data-total-pages')).toBe('5');
    expect(el.getAttribute('data-empty')).toBe('false');
    expect(el.textContent).toBe('11–20 of 42');
  });

  it('clamps non-finite, negative, and out-of-range page attributes on mk-wc-page-slice', () => {
    registerMonokPageSlice();
    const el = document.createElement(MONOK_PAGE_SLICE_TAG) as MonokPageSliceElement;
    el.setAttribute('total', '42');
    el.setAttribute('page', '99');
    el.setAttribute('page-size', '10');
    document.body.appendChild(el);

    expect(el.page).toBe(5);
    expect(el.textContent).toBe('41–42 of 42');

    el.setAttribute('total', '-5');
    el.setAttribute('page', 'NaN');
    el.setAttribute('page-size', '0');
    expect(el.total).toBe(0);
    expect(el.page).toBe(1);
    expect(el.pageSize).toBe(10);
    expect(el.getAttribute('data-empty')).toBe('true');
    expect(el.textContent).toBe('0 of 0');

    el.setAttribute('total', 'Infinity');
    expect(el.textContent).toBe('0 of 0');
  });

  it('updates [data-part="label"] non-destructively and preserves hand-authored role on mk-wc-page-slice', () => {
    registerMonokPageSlice();
    const el = document.createElement(MONOK_PAGE_SLICE_TAG) as MonokPageSliceElement;
    el.setAttribute('role', 'region');
    el.setAttribute('total', '25');
    el.setAttribute('page', '1');
    el.setAttribute('page-size', '10');

    const icon = document.createElement('span');
    icon.setAttribute('data-part', 'icon');
    const label = document.createElement('span');
    label.setAttribute('data-part', 'label');
    el.append(icon, label);
    document.body.appendChild(el);

    expect(el.getAttribute('role')).toBe('region');
    expect(el.children[0]).toBe(icon);
    expect(el.children[1]).toBe(label);
    expect(label.textContent).toBe('1–10 of 25');

    el.setAttribute('page', '3');
    expect(label.textContent).toBe('21–25 of 25');
    expect(el.children[0]).toBe(icon);
  });

  it('guards disconnected attributeChangedCallback and registers idempotently on mk-wc-page-slice', () => {
    expect(registerMonokPageSlice()).toBe(false);
    const el = document.createElement(MONOK_PAGE_SLICE_TAG) as MonokPageSliceElement;
    el.setAttribute('total', '42');
    el.setAttribute('page', '2');
    el.setAttribute('page-size', '10');
    expect(el.getAttribute('data-scope')).toBeNull();
    expect(el.textContent).toBe('');

    document.body.appendChild(el);
    expect(el.getAttribute('data-scope')).toBe('page-slice');
    expect(el.textContent).toBe('11–20 of 42');

    el.remove();
    el.setAttribute('page', '3');
    expect(el.textContent).toBe('11–20 of 42');
  });

  it('neutralizes OWASP ASCII and full-width formula leads and RFC 4180 quotes on mk-wc-csv-preview', () => {
    registerMonokCsvPreview();
    expect(needsMonokCsvFormulaNeutralization('=SUM(A1:A2)')).toBe(true);
    expect(needsMonokCsvFormulaNeutralization('plain')).toBe(false);
    expect(escapeMonokCsvCell('=SUM(A1:A2)')).toBe('"\'=SUM(A1:A2)"');
    expect(escapeMonokCsvCell('+cmd')).toBe('"\'+cmd"');
    expect(escapeMonokCsvCell('-1+2')).toBe('"\'-1+2"');
    expect(escapeMonokCsvCell('@SUM')).toBe('"\'@SUM"');
    expect(escapeMonokCsvCell('\t=1')).toBe('"\'\t=1"');
    expect(escapeMonokCsvCell('\r=1')).toBe('"\'\r=1"');
    expect(escapeMonokCsvCell('\n=1')).toBe('"\'\n=1"');
    expect(escapeMonokCsvCell('＝1+1')).toBe('"\'＝1+1"');
    expect(escapeMonokCsvCell('＋1')).toBe('"\'＋1"');
    expect(escapeMonokCsvCell('－1')).toBe('"\'－1"');
    expect(escapeMonokCsvCell('＠a')).toBe('"\'＠a"');
    expect(escapeMonokCsvCell('a,"b"\nc')).toBe('"a,""b""\nc"');
    expect(serializeMonokCsvRow(['safe', '=1+1', null, 42])).toBe('safe,"\'=1+1",,42');
    expect(serializeMonokCsvTable(['k', 'v'], [['a', '=1']])).toBe('k,v\r\na,"\'=1"');

    const el = document.createElement(MONOK_CSV_PREVIEW_TAG) as MonokCsvPreviewElement;
    el.setAttribute('value', '=HYPERLINK("https://evil.example","x")');
    document.body.appendChild(el);

    expect(el.getAttribute('data-scope')).toBe('csv-preview');
    expect(el.getAttribute('data-neutralize')).toBe('true');
    expect(el.getAttribute('data-neutralized')).toBe('true');
    expect(el.getAttribute('data-empty')).toBe('false');
    expect(el.textContent).toBe('"\'=HYPERLINK(""https://evil.example"",""x"")"');
  });

  it('respects neutralize="false" and updates [data-part="output"] non-destructively on mk-wc-csv-preview', () => {
    registerMonokCsvPreview();
    const el = document.createElement(MONOK_CSV_PREVIEW_TAG) as MonokCsvPreviewElement;
    el.setAttribute('value', '=1+1');

    const badge = document.createElement('span');
    badge.setAttribute('data-part', 'badge');
    badge.textContent = 'CSV';
    const output = document.createElement('span');
    output.setAttribute('data-part', 'output');
    el.append(badge, output);
    document.body.appendChild(el);

    expect(el.children[0]).toBe(badge);
    expect(el.children[1]).toBe(output);
    expect(output.textContent).toBe('"\'=1+1"');

    el.setAttribute('neutralize', 'false');
    expect(el.neutralize).toBe(false);
    expect(el.neutralized).toBe(false);
    expect(el.getAttribute('data-neutralize')).toBe('false');
    expect(el.getAttribute('data-neutralized')).toBe('false');
    expect(output.textContent).toBe('=1+1');

    el.setAttribute('value', '');
    expect(el.getAttribute('data-empty')).toBe('true');
    expect(output.textContent).toBe('');
    expect(el.children[0]).toBe(badge);
  });

  it('preserves existing host children when value attribute is absent on mk-wc-csv-preview', () => {
    registerMonokCsvPreview();
    const el = document.createElement(MONOK_CSV_PREVIEW_TAG) as MonokCsvPreviewElement;
    const fallback = document.createElement('span');
    fallback.textContent = 'No CSV cell';
    el.appendChild(fallback);
    document.body.appendChild(el);

    expect(el.firstChild).toBe(fallback);
    expect(el.getAttribute('data-empty')).toBe('true');
    expect(el.hasAttribute('data-escaped')).toBe(false);
    expect(el.getAttribute('data-neutralized')).toBe('false');
  });

  it('guards disconnected attributeChangedCallback and registers idempotently on mk-wc-csv-preview', () => {
    expect(registerMonokCsvPreview()).toBe(false);
    const el = document.createElement(MONOK_CSV_PREVIEW_TAG) as MonokCsvPreviewElement;
    el.setAttribute('value', '+cmd');
    expect(el.getAttribute('data-scope')).toBeNull();
    expect(el.textContent).toBe('');

    document.body.appendChild(el);
    expect(el.getAttribute('data-scope')).toBe('csv-preview');
    expect(el.textContent).toBe('"\'+cmd"');

    el.remove();
    el.setAttribute('value', '=2+2');
    expect(el.textContent).toBe('"\'+cmd"');
  });

  it('clamps finite/non-finite/inverted bounds and sets role="meter" and --mk-ratio-pct on mk-wc-quota-ratio', () => {
    registerMonokQuotaRatio();
    expect(clampMonokRatio({ value: 25, min: 0, max: 50 })).toEqual({
      value: 25,
      ratio: 0.5,
      percent: 50,
    });
    expect(clampMonokRatio({ value: Number.NaN, min: 10, max: 50 })).toEqual({
      value: 10,
      ratio: 0,
      percent: 0,
    });
    expect(clampMonokRatio({ value: 99, min: 10, max: 5 })).toEqual({
      value: 11,
      ratio: 1,
      percent: 100,
    });

    const el = document.createElement(MONOK_QUOTA_RATIO_TAG) as MonokQuotaRatioElement;
    el.setAttribute('value', '120');
    el.setAttribute('min', '0');
    el.setAttribute('max', '100');
    document.body.appendChild(el);

    expect(el.getAttribute('data-scope')).toBe('quota-ratio');
    expect(el.getAttribute('role')).toBe('meter');
    expect(el.getAttribute('aria-valuemin')).toBe('0');
    expect(el.getAttribute('aria-valuemax')).toBe('100');
    expect(el.getAttribute('aria-valuenow')).toBe('100');
    expect(el.getAttribute('data-percent')).toBe('100');
    expect(el.style.getPropertyValue('--mk-ratio-pct')).toBe('100%');

    el.setAttribute('value', 'NaN');
    expect(el.value).toBe(0);
    expect(el.percent).toBe(0);
    expect(el.style.getPropertyValue('--mk-ratio-pct')).toBe('0%');
  });

  it('classifies optimum, suboptimum, and even-less-good WHATWG meter regions on mk-wc-quota-ratio', () => {
    registerMonokQuotaRatio();
    expect(computeMonokMeterStatus({ value: 50, low: 20, high: 80, optimum: 50 })).toBe('optimum');
    expect(computeMonokMeterStatus({ value: 90, low: 20, high: 80, optimum: 50 })).toBe('suboptimum');
    expect(computeMonokMeterStatus({ value: 10, low: 20, high: 80, optimum: 10 })).toBe('optimum');
    expect(computeMonokMeterStatus({ value: 50, low: 20, high: 80, optimum: 10 })).toBe('suboptimum');
    expect(computeMonokMeterStatus({ value: 95, low: 20, high: 80, optimum: 10 })).toBe('even-less-good');
    expect(computeMonokMeterStatus({ value: 95, low: 20, high: 80, optimum: 95 })).toBe('optimum');
    expect(computeMonokMeterStatus({ value: 50, low: 20, high: 80, optimum: 95 })).toBe('suboptimum');
    expect(computeMonokMeterStatus({ value: 10, low: 20, high: 80, optimum: 95 })).toBe('even-less-good');

    const el = document.createElement(MONOK_QUOTA_RATIO_TAG) as MonokQuotaRatioElement;
    el.setAttribute('low', '25');
    el.setAttribute('high', '75');
    el.setAttribute('optimum', '10');
    el.setAttribute('value', '15');
    document.body.appendChild(el);
    expect(el.getAttribute('data-status')).toBe('optimum');

    el.setAttribute('value', '50');
    expect(el.getAttribute('data-status')).toBe('suboptimum');

    el.setAttribute('value', '90');
    expect(el.getAttribute('data-status')).toBe('even-less-good');
  });

  it('preserves hand-authored role and updates [data-part="fill"] and empty [data-part="value"] non-destructively on mk-wc-quota-ratio', () => {
    registerMonokQuotaRatio();
    const el = document.createElement(MONOK_QUOTA_RATIO_TAG) as MonokQuotaRatioElement;
    el.setAttribute('role', 'region');
    el.setAttribute('value', '35');

    const track = document.createElement('div');
    track.setAttribute('data-part', 'track');
    const fill = document.createElement('div');
    fill.setAttribute('data-part', 'fill');
    track.appendChild(fill);
    const valueEl = document.createElement('span');
    valueEl.setAttribute('data-part', 'value');
    el.append(track, valueEl);
    document.body.appendChild(el);

    expect(el.getAttribute('role')).toBe('region');
    expect(el.children[0]).toBe(track);
    expect(track.firstChild).toBe(fill);
    expect(fill.style.inlineSize).toBe('35%');
    expect(valueEl.textContent).toBe('35%');

    el.setAttribute('value', '68');
    expect(fill.style.inlineSize).toBe('68%');
    expect(valueEl.textContent).toBe('68%');

    const custom = document.createElement(MONOK_QUOTA_RATIO_TAG) as MonokQuotaRatioElement;
    custom.setAttribute('value', '50');
    const customText = document.createElement('span');
    customText.setAttribute('data-part', 'value');
    customText.textContent = '50 / 100 GB';
    custom.appendChild(customText);
    document.body.appendChild(custom);
    expect(customText.textContent).toBe('50 / 100 GB');
  });

  it('guards disconnected attributeChangedCallback and registers idempotently on mk-wc-quota-ratio', () => {
    expect(registerMonokQuotaRatio()).toBe(false);
    const el = document.createElement(MONOK_QUOTA_RATIO_TAG) as MonokQuotaRatioElement;
    el.setAttribute('value', '40');
    expect(el.getAttribute('data-scope')).toBeNull();
    expect(el.hasAttribute('role')).toBe(false);

    document.body.appendChild(el);
    expect(el.getAttribute('data-scope')).toBe('quota-ratio');
    expect(el.getAttribute('data-percent')).toBe('40');

    el.remove();
    el.setAttribute('value', '85');
    expect(el.getAttribute('data-percent')).toBe('40');
  });

  it('formats humanized millisecond durations with compact/verbose modes and max-units on mk-wc-duration-badge', () => {
    registerMonokDurationBadge();
    expect(formatMonokDurationMs(0)).toBe('0ms');
    expect(formatMonokDurationMs(0, { compact: false })).toBe('0 ms');
    expect(formatMonokDurationMs(90_500)).toBe('1m 30s');
    expect(formatMonokDurationMs(90_500, { maxUnits: 3 })).toBe('1m 30s 500ms');
    expect(formatMonokDurationMs(90_500, { compact: false, maxUnits: 2 })).toBe('1 min 30 sec');
    expect(formatMonokDurationMs(90_061_000, { maxUnits: 2 })).toBe('1d 1h');

    const el = document.createElement(MONOK_DURATION_BADGE_TAG) as MonokDurationBadgeElement;
    el.setAttribute('ms', '90500');
    document.body.appendChild(el);

    expect(el.getAttribute('data-scope')).toBe('duration-badge');
    expect(el.getAttribute('data-compact')).toBe('true');
    expect(el.getAttribute('data-max-units')).toBe('2');
    expect(el.getAttribute('data-ms')).toBe('90500');
    expect(el.getAttribute('data-valid')).toBe('true');
    expect(el.getAttribute('title')).toBe('90500 ms');
    expect(el.getAttribute('aria-label')).toBe('1m 30s (90500 ms)');
    expect(el.textContent).toBe('1m 30s');

    el.setAttribute('compact', 'false');
    el.setAttribute('max-units', '3');
    expect(el.compact).toBe(false);
    expect(el.maxUnits).toBe(3);
    expect(el.textContent).toBe('1 min 30 sec 500 ms');
    expect(el.getAttribute('aria-label')).toBe('1 min 30 sec 500 ms (90500 ms)');
  });

  it('guards non-finite and negative durations cleanly on mk-wc-duration-badge', () => {
    registerMonokDurationBadge();
    expect(formatMonokDurationMs(Number.NaN)).toBe('0ms');
    expect(formatMonokDurationMs(Number.POSITIVE_INFINITY)).toBe('0ms');
    expect(formatMonokDurationMs(-5_200)).toBe('5s 200ms');

    const el = document.createElement(MONOK_DURATION_BADGE_TAG) as MonokDurationBadgeElement;
    el.setAttribute('ms', 'NaN');
    document.body.appendChild(el);

    expect(el.getAttribute('data-valid')).toBe('false');
    expect(el.getAttribute('data-ms')).toBe('0');
    expect(el.getAttribute('title')).toBe('0 ms');
    expect(el.getAttribute('aria-label')).toBe('0ms (0 ms)');
    expect(el.textContent).toBe('0ms');

    el.setAttribute('ms', '-5200.9');
    expect(el.ms).toBe(5200);
    expect(el.getAttribute('data-valid')).toBe('true');
    expect(el.getAttribute('title')).toBe('5200 ms');
    expect(el.textContent).toBe('5s 200ms');

    el.setAttribute('ms', 'Infinity');
    expect(el.getAttribute('data-valid')).toBe('false');
    expect(el.textContent).toBe('0ms');
  });

  it('updates [data-part="label"] non-destructively and preserves hand-authored title/aria-label and empty host children on mk-wc-duration-badge', () => {
    registerMonokDurationBadge();
    const el = document.createElement(MONOK_DURATION_BADGE_TAG) as MonokDurationBadgeElement;
    el.setAttribute('ms', '125000');
    el.setAttribute('title', 'Custom latency tooltip');
    el.setAttribute('aria-label', 'Request latency');

    const icon = document.createElement('span');
    icon.setAttribute('data-part', 'icon');
    const label = document.createElement('span');
    label.setAttribute('data-part', 'label');
    el.append(icon, label);
    document.body.appendChild(el);

    expect(el.children[0]).toBe(icon);
    expect(el.children[1]).toBe(label);
    expect(el.getAttribute('title')).toBe('Custom latency tooltip');
    expect(el.getAttribute('aria-label')).toBe('Request latency');
    expect(label.textContent).toBe('2m 5s');

    el.setAttribute('ms', '3600000');
    expect(label.textContent).toBe('1h');

    const fallbackHost = document.createElement(
      MONOK_DURATION_BADGE_TAG
    ) as MonokDurationBadgeElement;
    const fallback = document.createElement('span');
    fallback.textContent = 'No duration';
    fallbackHost.appendChild(fallback);
    document.body.appendChild(fallbackHost);
    expect(fallbackHost.firstChild).toBe(fallback);
    expect(fallbackHost.getAttribute('data-empty')).toBe('true');
    expect(fallbackHost.hasAttribute('title')).toBe(false);
  });

  it('guards disconnected attributeChangedCallback and registers idempotently on mk-wc-duration-badge', () => {
    expect(registerMonokDurationBadge()).toBe(false);
    const el = document.createElement(MONOK_DURATION_BADGE_TAG) as MonokDurationBadgeElement;
    el.setAttribute('ms', '65000');
    expect(el.getAttribute('data-scope')).toBeNull();
    expect(el.hasAttribute('title')).toBe(false);
    expect(el.textContent).toBe('');

    document.body.appendChild(el);
    expect(el.getAttribute('data-scope')).toBe('duration-badge');
    expect(el.textContent).toBe('1m 5s');

    el.remove();
    el.setAttribute('ms', '120000');
    expect(el.textContent).toBe('1m 5s');
  });

  it('parses and compares SemVer 2.0.0 strings and stamps data-prerelease and aria-label on mk-wc-version-badge', () => {
    registerMonokVersionBadge();
    const parsed = parseMonokSemver2('v2.1.0-beta.10+sha.abc123');
    expect(parsed).toEqual({
      major: 2,
      minor: 1,
      patch: 0,
      core: '2.1.0',
      prerelease: ['beta', '10'],
      build: 'sha.abc123',
      isPrerelease: true,
    });
    expect(formatMonokSemver2(parsed!)).toBe('2.1.0-beta.10+sha.abc123');
    expect(compareMonokSemver2('1.0.0-alpha.2', '1.0.0-alpha.10')).toBe(-1);
    expect(compareMonokSemver2('1.0.0-1', '1.0.0-alpha')).toBe(-1);
    expect(compareMonokSemver2('1.0.0-rc.1', '1.0.0')).toBe(-1);
    expect(compareMonokSemver2('1.0.0+build.1', '1.0.0+build.2')).toBe(0);
    expect(compareMonokSemver2('invalid', '1.0.0')).toBeNull();

    const el = document.createElement(MONOK_VERSION_BADGE_TAG) as MonokVersionBadgeElement;
    el.setAttribute('version', 'v2.1.0-beta.10+sha.abc123');
    document.body.appendChild(el);

    expect(el.getAttribute('data-scope')).toBe('version-badge');
    expect(el.getAttribute('data-prerelease')).toBe('true');
    expect(el.getAttribute('data-valid')).toBe('true');
    expect(el.getAttribute('data-core')).toBe('2.1.0');
    expect(el.getAttribute('data-build')).toBe('sha.abc123');
    expect(el.getAttribute('aria-label')).toBe('Version 2.1.0, prerelease beta.10, build sha.abc123');
    expect(el.textContent).toBe('2.1.0-beta.10+sha.abc123');

    el.setAttribute('version', '2.1.0');
    expect(el.getAttribute('data-prerelease')).toBe('false');
    expect(el.hasAttribute('data-build')).toBe(false);
    expect(el.getAttribute('aria-label')).toBe('Version 2.1.0');
    expect(el.textContent).toBe('2.1.0');
  });

  it('splits dimmed +build metadata into [data-part="build"] when present on mk-wc-version-badge', () => {
    registerMonokVersionBadge();
    const el = document.createElement(MONOK_VERSION_BADGE_TAG) as MonokVersionBadgeElement;
    el.setAttribute('version', '1.4.0-rc.1+20261226');

    const label = document.createElement('span');
    label.setAttribute('data-part', 'label');
    const build = document.createElement('span');
    build.setAttribute('data-part', 'build');
    el.append(label, build);
    document.body.appendChild(el);

    expect(el.children[0]).toBe(label);
    expect(el.children[1]).toBe(build);
    expect(label.textContent).toBe('1.4.0-rc.1');
    expect(build.textContent).toBe('+20261226');
    expect(build.hidden).toBe(false);
    expect(build.getAttribute('data-dimmed')).toBe('true');

    el.setAttribute('version', '1.4.0');
    expect(label.textContent).toBe('1.4.0');
    expect(build.textContent).toBe('');
    expect(build.hidden).toBe(true);
    expect(build.hasAttribute('data-dimmed')).toBe(false);

    const singleLabel = document.createElement(
      MONOK_VERSION_BADGE_TAG
    ) as MonokVersionBadgeElement;
    singleLabel.setAttribute('version', '3.0.0+exp.5114f85');
    const onlyLabel = document.createElement('span');
    onlyLabel.setAttribute('data-part', 'label');
    singleLabel.appendChild(onlyLabel);
    document.body.appendChild(singleLabel);
    expect(onlyLabel.textContent).toBe('3.0.0+exp.5114f85');
  });

  it('handles invalid SemVer strings and preserves host children when version is absent on mk-wc-version-badge', () => {
    registerMonokVersionBadge();
    const fallbackHost = document.createElement(
      MONOK_VERSION_BADGE_TAG
    ) as MonokVersionBadgeElement;
    const fallback = document.createElement('span');
    fallback.textContent = 'Unversioned';
    fallbackHost.appendChild(fallback);
    document.body.appendChild(fallbackHost);

    expect(fallbackHost.firstChild).toBe(fallback);
    expect(fallbackHost.getAttribute('data-empty')).toBe('true');
    expect(fallbackHost.hasAttribute('data-prerelease')).toBe(false);

    const invalid = document.createElement(MONOK_VERSION_BADGE_TAG) as MonokVersionBadgeElement;
    invalid.setAttribute('version', 'not-a-semver');
    invalid.setAttribute('aria-label', 'Custom release tag');
    document.body.appendChild(invalid);

    expect(invalid.getAttribute('data-valid')).toBe('false');
    expect(invalid.getAttribute('data-prerelease')).toBe('false');
    expect(invalid.getAttribute('aria-label')).toBe('Custom release tag');
    expect(invalid.textContent).toBe('not-a-semver');
  });

  it('guards disconnected attributeChangedCallback and registers idempotently on mk-wc-version-badge', () => {
    expect(registerMonokVersionBadge()).toBe(false);
    const el = document.createElement(MONOK_VERSION_BADGE_TAG) as MonokVersionBadgeElement;
    el.setAttribute('version', '1.2.3-alpha.1');
    expect(el.getAttribute('data-scope')).toBeNull();
    expect(el.hasAttribute('data-prerelease')).toBe(false);
    expect(el.textContent).toBe('');

    document.body.appendChild(el);
    expect(el.getAttribute('data-scope')).toBe('version-badge');
    expect(el.getAttribute('data-prerelease')).toBe('true');
    expect(el.textContent).toBe('1.2.3-alpha.1');

    el.remove();
    el.setAttribute('version', '2.0.0');
    expect(el.textContent).toBe('1.2.3-alpha.1');
  });

  it('rejects trailing dash/plus and empty prerelease or build identifiers in parseMonokSemver2 (MUI-P-343)', () => {
    registerMonokVersionBadge();
    expect(parseMonokSemver2('1.2.3-')).toBeNull();
    expect(parseMonokSemver2('1.2.3+')).toBeNull();
    expect(parseMonokSemver2('1.2.3-+build')).toBeNull();
    expect(parseMonokSemver2('V0.0.0-rc.1+')).toBeNull();
    expect(parseMonokSemver2('1.2.3-alpha.')).toBeNull();
    expect(parseMonokSemver2('1.2.3-alpha..1')).toBeNull();
    expect(parseMonokSemver2('1.2.3+build.')).toBeNull();
    expect(parseMonokSemver2('1.2.3+build..1')).toBeNull();
    expect(parseMonokSemver2('1.2.3+.build')).toBeNull();
    expect(compareMonokSemver2('1.2.3-', '1.2.3')).toBeNull();
    expect(compareMonokSemver2('1.2.3+', '1.2.3')).toBeNull();

    const el = document.createElement(MONOK_VERSION_BADGE_TAG) as MonokVersionBadgeElement;
    el.setAttribute('version', '1.2.3-');
    document.body.appendChild(el);
    expect(el.getAttribute('data-valid')).toBe('false');
    expect(el.getAttribute('data-prerelease')).toBe('false');
    expect(el.getAttribute('aria-label')).toBe('Invalid version 1.2.3-');

    el.setAttribute('version', '1.2.3+');
    expect(el.getAttribute('data-valid')).toBe('false');
    expect(el.hasAttribute('data-build')).toBe(false);
    expect(el.getAttribute('aria-label')).toBe('Invalid version 1.2.3+');
  });

  it('parses, unescapes, and formats RFC 6901 JSON Pointers on mk-wc-json-path-pill', () => {
    registerMonokJsonPathPill();
    expect(escapeMonokJsonPointerToken('a/b~c')).toBe('a~1b~0c');
    expect(unescapeMonokJsonPointerToken('a~1b~0c')).toBe('a/b~c');
    expect(unescapeMonokJsonPointerToken('~01')).toBe('~1');
    expect(unescapeMonokJsonPointerToken('a~2b')).toBeNull();
    expect(unescapeMonokJsonPointerToken('trailing~')).toBeNull();

    expect(parseMonokJsonPointer('')).toEqual([]);
    expect(parseMonokJsonPointer('/users/0/a~1b/~01')).toEqual(['users', '0', 'a/b', '~1']);
    expect(parseMonokJsonPointer('users/0')).toBeNull();
    expect(parseMonokJsonPointer('/a~2b')).toBeNull();
    expect(parseMonokJsonPointer('/a~')).toBeNull();
    expect(parseMonokJsonPointer('/__proto__/polluted')).toBeNull();
    expect(parseMonokJsonPointer('/constructor/name')).toBeNull();
    expect(parseMonokJsonPointer('/prototype/x')).toBeNull();
    expect(formatMonokJsonPointer('')).toBe('(root)');
    expect(formatMonokJsonPointer('/users/0/a~1b', ' / ')).toBe('users / 0 / a/b');

    const el = document.createElement(MONOK_JSON_PATH_PILL_TAG) as MonokJsonPathPillElement;
    el.setAttribute('pointer', '/items/0/a~1b/~01');
    document.body.appendChild(el);
    expect(el.getAttribute('data-scope')).toBe('json-path-pill');
    expect(el.getAttribute('data-valid')).toBe('true');
    expect(el.getAttribute('data-root')).toBe('false');
    expect(el.getAttribute('data-depth')).toBe('4');
    expect(el.getAttribute('data-formatted')).toBe('items › 0 › a/b › ~1');
    expect(el.textContent).toBe('items › 0 › a/b › ~1');

    el.setAttribute('separator', ' / ');
    expect(el.textContent).toBe('items / 0 / a/b / ~1');

    el.setAttribute('pointer', '');
    expect(el.getAttribute('data-valid')).toBe('true');
    expect(el.getAttribute('data-root')).toBe('true');
    expect(el.getAttribute('data-depth')).toBe('0');
    expect(el.textContent).toBe('(root)');
  });

  it('rejects invalid tilde escapes and preserves framework-owned children on mk-wc-json-path-pill', () => {
    registerMonokJsonPathPill();
    const invalid = document.createElement(MONOK_JSON_PATH_PILL_TAG) as MonokJsonPathPillElement;
    invalid.setAttribute('pointer', '/bad~2escape');
    const icon = document.createElement('span');
    icon.setAttribute('data-part', 'icon');
    const label = document.createElement('span');
    label.setAttribute('data-part', 'label');
    invalid.append(icon, label);
    document.body.appendChild(invalid);

    expect(invalid.children[0]).toBe(icon);
    expect(invalid.children[1]).toBe(label);
    expect(invalid.isValid).toBe(false);
    expect(invalid.getAttribute('data-valid')).toBe('false');
    expect(invalid.getAttribute('aria-label')).toBe('Invalid JSON Pointer /bad~2escape');
    expect(label.textContent).toBe('/bad~2escape');

    const emptyHost = document.createElement(MONOK_JSON_PATH_PILL_TAG) as MonokJsonPathPillElement;
    const custom = document.createElement('span');
    custom.textContent = 'Custom path';
    emptyHost.appendChild(custom);
    document.body.appendChild(emptyHost);
    expect(emptyHost.firstChild).toBe(custom);
    expect(emptyHost.getAttribute('data-empty')).toBe('true');
  });

  it('guards disconnected attributeChangedCallback and registers idempotently on mk-wc-json-path-pill', () => {
    expect(registerMonokJsonPathPill()).toBe(false);
    const el = document.createElement(MONOK_JSON_PATH_PILL_TAG) as MonokJsonPathPillElement;
    el.setAttribute('pointer', '/a/b');
    expect(el.getAttribute('data-scope')).toBeNull();
    expect(el.textContent).toBe('');

    document.body.appendChild(el);
    expect(el.getAttribute('data-scope')).toBe('json-path-pill');
    expect(el.textContent).toBe('a › b');

    el.remove();
    el.setAttribute('pointer', '/x/y');
    expect(el.textContent).toBe('a › b');
  });

  it('enhances anchor rel="noopener noreferrer", opt-out strip-referrer, and external detection on mk-wc-external-link', () => {
    registerMonokExternalLink();
    expect(resolveMonokExternalLinkRel({ target: '_blank' })).toBe('noopener noreferrer');
    expect(resolveMonokExternalLinkRel({ target: '_blank', stripReferrer: false })).toBe('noopener');
    expect(resolveMonokExternalLinkRel({ target: '_blank', existingRel: 'Author', ugc: true })).toBe(
      'author noopener noreferrer ugc'
    );
    expect(isExternalMonokUrl('https://docs.example.com/guide', 'https://app.monok.dev')).toBe(true);
    expect(isExternalMonokUrl('https://app.monok.dev/docs', 'https://app.monok.dev')).toBe(false);
    expect(isExternalMonokUrl('/relative/path', 'https://app.monok.dev')).toBe(false);
    expect(isExternalMonokUrl('#section', 'https://app.monok.dev')).toBe(false);
    expect(isExternalMonokUrl('mailto:hi@example.com', 'https://app.monok.dev')).toBe(false);
    expect(isExternalMonokUrl('javascript:alert(1)', 'https://app.monok.dev')).toBe(false);

    const wrap = document.createElement(MONOK_EXTERNAL_LINK_TAG) as MonokExternalLinkElement;
    wrap.setAttribute('base-origin', 'https://app.monok.dev');
    wrap.setAttribute('target', '_blank');
    const a = document.createElement('a');
    a.setAttribute('data-part', 'anchor');
    a.setAttribute('href', 'https://monok.dev/docs');
    a.setAttribute('rel', 'author');
    a.textContent = 'Docs';
    const indicator = document.createElement('span');
    indicator.setAttribute('data-part', 'indicator');
    indicator.textContent = '↗';
    wrap.append(a, indicator);
    document.body.appendChild(wrap);

    expect(wrap.children[0]).toBe(a);
    expect(wrap.children[1]).toBe(indicator);
    expect(wrap.isExternal).toBe(true);
    expect(wrap.isBlocked).toBe(false);
    expect(a.getAttribute('target')).toBe('_blank');
    expect(a.getAttribute('rel')).toBe('author noopener noreferrer');
    expect(indicator.hidden).toBe(false);

    wrap.setAttribute('strip-referrer', 'false');
    expect(a.getAttribute('rel')).toBe('author noopener');

    wrap.setAttribute('ugc', '');
    expect(a.getAttribute('rel')).toBe('author noopener ugc');

    wrap.setAttribute('href', 'https://app.monok.dev/settings');
    expect(wrap.isExternal).toBe(false);
    expect(indicator.hidden).toBe(true);
  });

  it('blocks javascript:, data:, and vbscript: URLs cleanly and restores when updated to safe href on mk-wc-external-link', () => {
    registerMonokExternalLink();
    expect(isBlockedMonokHref('javascript:alert(1)')).toBe(true);
    expect(isBlockedMonokHref('  java\tscript:alert(1)')).toBe(true);
    expect(isBlockedMonokHref('DATA:text/html,<script>alert(1)</script>')).toBe(true);
    expect(isBlockedMonokHref('vbscript:msgbox(1)')).toBe(true);
    expect(isBlockedMonokHref('https://example.com')).toBe(false);

    const wrap = document.createElement(MONOK_EXTERNAL_LINK_TAG) as MonokExternalLinkElement;
    wrap.setAttribute('base-origin', 'https://app.monok.dev');
    wrap.setAttribute('href', 'javascript:alert(1)');
    const a = document.createElement('a');
    a.setAttribute('data-part', 'anchor');
    a.setAttribute('href', 'javascript:alert(1)');
    a.textContent = 'Unsafe';
    const indicator = document.createElement('span');
    indicator.setAttribute('data-part', 'indicator');
    wrap.append(a, indicator);
    document.body.appendChild(wrap);

    expect(wrap.isBlocked).toBe(true);
    expect(wrap.getAttribute('data-valid')).toBe('false');
    expect(a.hasAttribute('href')).toBe(false);
    expect(a.getAttribute('aria-disabled')).toBe('true');
    expect(a.getAttribute('tabindex')).toBe('-1');
    expect(indicator.hidden).toBe(true);

    const clickEvent = new MouseEvent('click', { bubbles: true, cancelable: true });
    a.dispatchEvent(clickEvent);
    expect(clickEvent.defaultPrevented).toBe(true);

    wrap.setAttribute('href', 'https://example.org/safe');
    expect(wrap.isBlocked).toBe(false);
    expect(wrap.isExternal).toBe(true);
    expect(a.getAttribute('href')).toBe('https://example.org/safe');
    expect(a.hasAttribute('aria-disabled')).toBe(false);
    expect(a.hasAttribute('tabindex')).toBe(false);
    expect(indicator.hidden).toBe(false);
  });

  it('guards disconnected attributeChangedCallback and registers idempotently on mk-wc-external-link', () => {
    expect(registerMonokExternalLink()).toBe(false);
    const wrap = document.createElement(MONOK_EXTERNAL_LINK_TAG) as MonokExternalLinkElement;
    wrap.setAttribute('href', 'https://example.com');
    wrap.setAttribute('target', '_blank');
    expect(wrap.getAttribute('data-scope')).toBeNull();

    document.body.appendChild(wrap);
    expect(wrap.getAttribute('data-scope')).toBe('external-link');
    expect(wrap.getAttribute('data-external')).toBe('true');

    wrap.remove();
    wrap.setAttribute('href', 'javascript:alert(1)');
    expect(wrap.getAttribute('data-blocked')).toBe('false');
  });

  it('blocks uppercase JAVASCRIPT:, CRLF/whitespace-padded schemes, and merges host+anchor rel in resolvedRel getter on mk-wc-external-link', () => {
    registerMonokExternalLink();
    expect(isBlockedMonokHref('JAVASCRIPT:alert(1)')).toBe(true);
    expect(isBlockedMonokHref('   javascript:alert(1)')).toBe(true);
    expect(isBlockedMonokHref('\r\n\t java\nscript:alert(1)')).toBe(true);
    expect(isBlockedMonokHref('\u0000VbScRiPt:msgbox(1)')).toBe(true);
    expect(isBlockedMonokHref('  DATA:text/html,hi')).toBe(true);
    // Intentional default difference vs core external-link-rel.ts: WC defaults noreferrer ON for _blank
    expect(resolveMonokExternalLinkRel({ target: '_blank' })).toBe('noopener noreferrer');
    expect(resolveMonokExternalLinkRel({ target: '_blank', stripReferrer: false })).toBe('noopener');

    const wrap = document.createElement(MONOK_EXTERNAL_LINK_TAG) as MonokExternalLinkElement;
    wrap.setAttribute('target', '_blank');
    wrap.setAttribute('rel', 'ugc');
    const a = document.createElement('a');
    a.setAttribute('data-part', 'anchor');
    a.setAttribute('href', 'https://example.org');
    a.setAttribute('rel', 'author');
    wrap.appendChild(a);
    // Getter must merge anchor + host rel even before connectedCallback
    expect(wrap.resolvedRel).toBe('author ugc noopener noreferrer');

    document.body.appendChild(wrap);
    expect(a.getAttribute('rel')).toBe('author ugc noopener noreferrer');
    expect(wrap.resolvedRel).toBe('author ugc noopener noreferrer');

    // Dynamic anchor update with padded uppercase JAVASCRIPT: must be stripped & blocked
    wrap.setAttribute('href', '   JAVASCRIPT:void(0)');
    expect(wrap.isBlocked).toBe(true);
    expect(a.hasAttribute('href')).toBe(false);
  });

  it('encodes and decodes RFC 4648 Base64URL UTF-8 without Buffer and preserves children on mk-wc-encoded-token-pill', () => {
    registerMonokEncodedTokenPill();
    expect(encodeMonokBase64UrlUtf8('')).toBe('');
    expect(decodeMonokBase64UrlUtf8('')).toBe('');
    expect(encodeMonokBase64UrlUtf8('subjects?_d=1')).toBe('c3ViamVjdHM_X2Q9MQ');
    expect(encodeMonokBase64UrlUtf8('Monok 🚀 中文')).not.toMatch(/[+/=]/);
    expect(decodeMonokBase64UrlUtf8(encodeMonokBase64UrlUtf8('Monok 🚀 中文'))).toBe('Monok 🚀 中文');
    expect(decodeMonokBase64UrlUtf8('a')).toBeNull();
    expect(decodeMonokBase64UrlUtf8('ab+c')).toBeNull();
    expect(decodeMonokBase64UrlUtf8('ab/c')).toBeNull();

    const pill = document.createElement(
      MONOK_ENCODED_TOKEN_PILL_TAG
    ) as MonokEncodedTokenPillElement;
    pill.setAttribute('label', 'token');
    pill.setAttribute('value', 'subjects?_d=1');
    const keyEl = document.createElement('span');
    keyEl.setAttribute('data-part', 'key');
    const valEl = document.createElement('span');
    valEl.setAttribute('data-part', 'value');
    pill.append(keyEl, valEl);
    document.body.appendChild(pill);

    expect(pill.children[0]).toBe(keyEl);
    expect(pill.children[1]).toBe(valEl);
    expect(keyEl.textContent).toBe('token');
    expect(valEl.textContent).toBe('c3ViamVjdHM_X2Q9MQ');
    expect(pill.getAttribute('data-scope')).toBe('encoded-token-pill');
    expect(pill.getAttribute('data-mode')).toBe('encode');
    expect(pill.getAttribute('data-valid')).toBe('true');
    expect(pill.output).toBe('c3ViamVjdHM_X2Q9MQ');
    expect(pill.getAttribute('aria-label')).toBe('token: Encoded token c3ViamVjdHM_X2Q9MQ');

    pill.setAttribute('mode', 'decode');
    pill.setAttribute('value', 'c3ViamVjdHM_X2Q9MQ');
    expect(pill.isValid).toBe(true);
    expect(valEl.textContent).toBe('subjects?_d=1');

    pill.setAttribute('value', 'bad+token!');
    expect(pill.isValid).toBe(false);
    expect(pill.output).toBeNull();
    expect(pill.getAttribute('data-valid')).toBe('false');
    expect(pill.hasAttribute('data-output')).toBe(false);
    expect(valEl.textContent).toBe('Invalid Base64URL');

    // Preserves hand-authored host content when value attribute is absent
    const empty = document.createElement(
      MONOK_ENCODED_TOKEN_PILL_TAG
    ) as MonokEncodedTokenPillElement;
    const custom = document.createElement('span');
    custom.textContent = 'Custom token';
    empty.appendChild(custom);
    document.body.appendChild(empty);
    expect(empty.firstChild).toBe(custom);
    expect(empty.getAttribute('data-empty')).toBe('true');
  });

  it('guards disconnected attributeChangedCallback and registers idempotently on mk-wc-encoded-token-pill', () => {
    expect(registerMonokEncodedTokenPill()).toBe(false);
    const el = document.createElement(
      MONOK_ENCODED_TOKEN_PILL_TAG
    ) as MonokEncodedTokenPillElement;
    el.setAttribute('value', 'hello');
    expect(el.getAttribute('data-scope')).toBeNull();
    expect(el.textContent).toBe('');

    document.body.appendChild(el);
    expect(el.getAttribute('data-scope')).toBe('encoded-token-pill');
    expect(el.textContent).toBe('aGVsbG8');

    el.remove();
    el.setAttribute('value', 'world');
    expect(el.textContent).toBe('aGVsbG8');
  });

  it('validates 128-bit W3C CSP Level 3 nonces and preserves children on mk-wc-csp-nonce-badge', () => {
    registerMonokCspNonceBadge();
    expect(validateMonokCspNonce('AAAAAAAAAAAAAAAAAAAAAA')).toEqual({
      isValid: true,
      rawByteLength: 16,
      reason: null,
    });
    expect(validateMonokCspNonce('shortnonce==')).toEqual({
      isValid: false,
      rawByteLength: 7,
      reason: 'insufficient_entropy',
    });
    expect(validateMonokCspNonce('bad space!')).toEqual({
      isValid: false,
      rawByteLength: 0,
      reason: 'invalid_charset',
    });
    expect(validateMonokCspNonce('')).toEqual({
      isValid: false,
      rawByteLength: 0,
      reason: 'empty',
    });
    expect(validateMonokCspNonce('AAAAAAAAAAAAAAAAAAAAA')).toEqual({
      isValid: false,
      rawByteLength: 0,
      reason: 'invalid_charset',
    });

    const badge = document.createElement(MONOK_CSP_NONCE_BADGE_TAG) as MonokCspNonceBadgeElement;
    badge.setAttribute('nonce', 'AbCdEfGhIjKlMnOpQrStUv==');
    const statusEl = document.createElement('span');
    statusEl.setAttribute('data-part', 'status');
    const entropyEl = document.createElement('span');
    entropyEl.setAttribute('data-part', 'entropy');
    badge.append(statusEl, entropyEl);
    document.body.appendChild(badge);

    expect(badge.children[0]).toBe(statusEl);
    expect(badge.children[1]).toBe(entropyEl);
    expect(badge.isValid).toBe(true);
    expect(badge.getAttribute('role')).toBe('status');
    expect(badge.getAttribute('data-valid')).toBe('true');
    expect(badge.getAttribute('data-bytes')).toBe('16');
    expect(badge.getAttribute('data-bits')).toBe('128');
    expect(badge.hasAttribute('data-reason')).toBe(false);
    expect(statusEl.textContent).toBe('Valid CSP nonce');
    expect(entropyEl.textContent).toBe('128b');

    badge.setAttribute('min-raw-bytes', '24');
    expect(badge.isValid).toBe(false);
    expect(badge.getAttribute('data-reason')).toBe('insufficient_entropy');
    expect(statusEl.textContent).toBe('Low entropy');

    badge.setAttribute('min-raw-bytes', 'not-a-number');
    expect(badge.minRawBytes).toBe(16);
    expect(badge.isValid).toBe(true);

    badge.setAttribute('nonce', '   ');
    expect(badge.getAttribute('data-reason')).toBe('empty');
    expect(statusEl.textContent).toBe('Missing nonce');
    expect(entropyEl.textContent).toBe('0b');
  });

  it('guards disconnected attributeChangedCallback and registers idempotently on mk-wc-csp-nonce-badge', () => {
    expect(registerMonokCspNonceBadge()).toBe(false);
    const el = document.createElement(MONOK_CSP_NONCE_BADGE_TAG) as MonokCspNonceBadgeElement;
    el.setAttribute('nonce', 'AAAAAAAAAAAAAAAAAAAAAA');
    expect(el.getAttribute('data-scope')).toBeNull();
    expect(el.textContent).toBe('');

    document.body.appendChild(el);
    expect(el.getAttribute('data-scope')).toBe('csp-nonce-badge');
    expect(el.getAttribute('data-valid')).toBe('true');
    expect(el.textContent).toBe('Valid CSP nonce · 128b');

    el.remove();
    el.setAttribute('nonce', 'bad!');
    expect(el.getAttribute('data-valid')).toBe('true');
  });

  it('enhances child input, clear button, prefix/suffix, and focus/invalid/disabled state without moving DOM on mk-wc-input-group', () => {
    registerMonokInputGroup();
    const group = document.createElement(MONOK_INPUT_GROUP_TAG) as MonokInputGroupElement;
    group.setAttribute('value', 'monok.dev');

    const prefix = document.createElement('span');
    prefix.setAttribute('data-part', 'prefix');
    prefix.textContent = 'https://';
    const input = document.createElement('input');
    input.type = 'text';
    const clearBtn = document.createElement('button');
    clearBtn.setAttribute('data-part', 'clear');
    clearBtn.textContent = '×';
    const suffix = document.createElement('span');
    suffix.setAttribute('data-part', 'suffix');
    suffix.textContent = '/docs';
    group.append(prefix, input, clearBtn, suffix);
    document.body.appendChild(group);

    // Preserves framework-owned child identity and order
    expect(Array.from(group.children)).toEqual([prefix, input, clearBtn, suffix]);
    expect(group.getAttribute('data-scope')).toBe('input-group');
    expect(group.getAttribute('data-part')).toBe('root');
    expect(group.getAttribute('data-focused')).toBe('false');
    expect(group.getAttribute('data-filled')).toBe('true');
    expect(group.getAttribute('data-disabled')).toBe('false');
    expect(group.getAttribute('data-invalid')).toBe('false');
    expect(group.getAttribute('data-has-prefix')).toBe('true');
    expect(group.getAttribute('data-has-suffix')).toBe('true');
    expect(input.value).toBe('monok.dev');
    expect(input.getAttribute('data-part')).toBe('input');
    expect(clearBtn.hidden).toBe(false);
    expect(clearBtn.type).toBe('button');

    // Focus tracking keeps data-focused=true when moving focus inside the group
    input.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    expect(group.focused).toBe(true);
    expect(group.getAttribute('data-focused')).toBe('true');
    input.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: clearBtn }));
    expect(group.getAttribute('data-focused')).toBe('true');
    clearBtn.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: document.body }));
    expect(group.getAttribute('data-focused')).toBe('false');

    // Invalid and disabled propagation
    group.setAttribute('invalid', '');
    expect(group.getAttribute('data-invalid')).toBe('true');
    expect(input.getAttribute('aria-invalid')).toBe('true');

    input.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    expect(group.getAttribute('data-focused')).toBe('true');
    group.setAttribute('disabled', '');
    expect(group.getAttribute('data-disabled')).toBe('true');
    expect(group.getAttribute('data-focused')).toBe('false');
    expect(input.disabled).toBe(true);
    expect(clearBtn.hidden).toBe(true);
    expect(group.clear()).toBe(false);

    // Re-enable and clear via clear button click
    group.removeAttribute('disabled');
    const clears: MonokInputGroupClearDetail[] = [];
    const changes: MonokInputGroupValueChangeDetail[] = [];
    group.addEventListener('mk-clear', (ev) => {
      clears.push((ev as CustomEvent<MonokInputGroupClearDetail>).detail);
    });
    group.addEventListener('mk-value-change', (ev) => {
      changes.push((ev as CustomEvent<MonokInputGroupValueChangeDetail>).detail);
    });

    clearBtn.click();
    expect(input.value).toBe('');
    expect(group.getAttribute('data-filled')).toBe('false');
    expect(clearBtn.hidden).toBe(true);
    expect(clears).toEqual([{ previousValue: 'monok.dev' }]);
    expect(changes).toEqual([{ value: '' }]);
    expect(document.activeElement).toBe(input);

    // Typing emits mk-value-change and shows clear button again
    input.value = 'docs.monok.dev';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    expect(group.getAttribute('data-filled')).toBe('true');
    expect(clearBtn.hidden).toBe(false);
    expect(changes).toEqual([{ value: '' }, { value: 'docs.monok.dev' }]);
  });

  it('guards disconnected attributeChangedCallback, clearable=false, listener cleanup, and idempotent registration on mk-wc-input-group', () => {
    expect(registerMonokInputGroup()).toBe(false);
    const group = document.createElement(MONOK_INPUT_GROUP_TAG) as MonokInputGroupElement;
    group.setAttribute('value', 'abc');
    group.setAttribute('invalid', '');
    expect(group.getAttribute('data-scope')).toBeNull();

    const input = document.createElement('input');
    const clearBtn = document.createElement('button');
    clearBtn.setAttribute('data-part', 'clear');
    group.append(input, clearBtn);
    document.body.appendChild(group);

    expect(group.getAttribute('data-filled')).toBe('true');
    group.setAttribute('clearable', 'false');
    expect(clearBtn.hidden).toBe(true);

    const changes: string[] = [];
    group.addEventListener('mk-value-change', (ev) => {
      changes.push((ev as CustomEvent<MonokInputGroupValueChangeDetail>).detail.value);
    });

    group.remove();
    // Disconnected attribute mutation is ignored
    group.setAttribute('invalid', 'false');
    expect(group.getAttribute('data-invalid')).toBe('true');
    // Listeners were removed on disconnect
    input.value = 'after-disconnect';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    expect(changes).toEqual([]);
  });

  it('honors delay-ms, sets role="status"/aria-live="polite" only when visible, and updates label non-destructively on mk-wc-spinner', () => {
    vi.useFakeTimers();
    try {
      registerMonokSpinner();
      const spinner = document.createElement(MONOK_SPINNER_TAG) as MonokSpinnerElement;
      spinner.setAttribute('delay-ms', '250');
      spinner.setAttribute('label', 'Saving changes');
      const ring = document.createElement('span');
      ring.setAttribute('data-part', 'ring');
      const label = document.createElement('span');
      label.setAttribute('data-part', 'label');
      spinner.append(ring, label);
      document.body.appendChild(spinner);

      const events: MonokSpinnerVisibilityDetail[] = [];
      spinner.addEventListener('mk-visibility-change', (ev) => {
        events.push((ev as CustomEvent<MonokSpinnerVisibilityDetail>).detail);
      });

      // Idle: no role/aria-live, children preserved
      expect(Array.from(spinner.children)).toEqual([ring, label]);
      expect(spinner.currentPhase).toBe('idle');
      expect(spinner.visible).toBe(false);
      expect(spinner.hasAttribute('role')).toBe(false);
      expect(spinner.hasAttribute('aria-live')).toBe(false);
      expect(label.textContent).toBe('Saving changes');

      // Toggle loading ON -> waiting (still hidden from AT)
      spinner.setAttribute('loading', '');
      expect(spinner.currentPhase).toBe('waiting');
      expect(spinner.visible).toBe(false);
      expect(spinner.hasPendingTimer).toBe(true);
      expect(spinner.hasAttribute('role')).toBe(false);
      expect(spinner.hasAttribute('aria-live')).toBe(false);

      vi.advanceTimersByTime(249);
      expect(spinner.visible).toBe(false);
      expect(spinner.hasAttribute('role')).toBe(false);

      vi.advanceTimersByTime(1);
      expect(spinner.currentPhase).toBe('visible');
      expect(spinner.visible).toBe(true);
      expect(spinner.hasPendingTimer).toBe(false);
      expect(spinner.getAttribute('role')).toBe('status');
      expect(spinner.getAttribute('aria-live')).toBe('polite');
      expect(spinner.getAttribute('aria-label')).toBe('Saving changes');
      expect(events).toEqual([{ visible: true, phase: 'visible' }]);

      // Toggling loading OFF removes role & aria-live immediately
      spinner.removeAttribute('loading');
      expect(spinner.currentPhase).toBe('idle');
      expect(spinner.visible).toBe(false);
      expect(spinner.hasAttribute('role')).toBe(false);
      expect(spinner.hasAttribute('aria-live')).toBe(false);
      expect(events).toEqual([
        { visible: true, phase: 'visible' },
        { visible: false, phase: 'idle' },
      ]);
    } finally {
      vi.useRealTimers();
    }
  });

  it('cancels pending timers immediately on loading off, delay-ms change, and disconnectedCallback (MUI-H-162) on mk-wc-spinner', () => {
    vi.useFakeTimers();
    try {
      expect(registerMonokSpinner()).toBe(false);
      const spinner = document.createElement(MONOK_SPINNER_TAG) as MonokSpinnerElement;
      spinner.setAttribute('delay-ms', '200');
      spinner.setAttribute('loading', '');
      // Disconnected before connect: no attributes stamped, no timer scheduled
      expect(spinner.getAttribute('data-scope')).toBeNull();
      expect(spinner.hasPendingTimer).toBe(false);

      document.body.appendChild(spinner);
      expect(spinner.currentPhase).toBe('waiting');
      expect(spinner.hasPendingTimer).toBe(true);

      // Edge 1: loading toggle off cancels timer immediately
      vi.advanceTimersByTime(100);
      spinner.setAttribute('loading', 'false');
      expect(spinner.hasPendingTimer).toBe(false);
      expect(spinner.currentPhase).toBe('idle');
      vi.advanceTimersByTime(500);
      expect(spinner.visible).toBe(false);
      expect(spinner.hasAttribute('role')).toBe(false);

      // Edge 2: delay-ms change cancels previous pending timer and reschedules with new delay
      spinner.setAttribute('loading', '');
      vi.advanceTimersByTime(150);
      expect(spinner.visible).toBe(false);
      spinner.setAttribute('delay-ms', '600');
      expect(spinner.hasPendingTimer).toBe(true);
      // Old 200ms mark (50ms later) must NOT fire!
      vi.advanceTimersByTime(100);
      expect(spinner.visible).toBe(false);
      expect(spinner.hasAttribute('role')).toBe(false);
      // Changing delay-ms to 0 while waiting cancels timer and shows immediately
      spinner.setAttribute('delay-ms', '0');
      expect(spinner.hasPendingTimer).toBe(false);
      expect(spinner.visible).toBe(true);
      expect(spinner.getAttribute('role')).toBe('status');

      // Edge 3: disconnectedCallback cancels pending timer immediately
      spinner.removeAttribute('loading');
      spinner.setAttribute('delay-ms', '400');
      spinner.setAttribute('loading', '');
      expect(spinner.hasPendingTimer).toBe(true);
      const events: MonokSpinnerVisibilityDetail[] = [];
      spinner.addEventListener('mk-visibility-change', (ev) => {
        events.push((ev as CustomEvent<MonokSpinnerVisibilityDetail>).detail);
      });
      spinner.remove();
      expect(spinner.hasPendingTimer).toBe(false);
      vi.advanceTimersByTime(1000);
      expect(spinner.visible).toBe(false);
      expect(spinner.hasAttribute('role')).toBe(false);
      expect(events).toEqual([]);
    } finally {
      vi.useRealTimers();
    }
  });

  it('guards clearable=false click and preserves host-authored disabled/readonly on child input (MUI-H-168) on mk-wc-input-group', () => {
    registerMonokInputGroup();
    const group = document.createElement(MONOK_INPUT_GROUP_TAG) as MonokInputGroupElement;
    group.setAttribute('clearable', 'false');
    group.setAttribute('value', 'keep-me');
    const input = document.createElement('input');
    input.disabled = true;
    input.readOnly = true;
    const clearBtn = document.createElement('button');
    clearBtn.setAttribute('data-part', 'clear');
    group.append(input, clearBtn);
    document.body.appendChild(group);

    // Group is not disabled/readonly, so child native flags must NOT be wiped
    expect(input.disabled).toBe(true);
    expect(input.readOnly).toBe(true);
    // Programmatic click on clear button must be ignored when clearable="false"
    clearBtn.click();
    expect(input.value).toBe('keep-me');
    expect(group.getAttribute('data-filled')).toBe('true');

    // Toggling group disabled on/off must still preserve the host-authored input.disabled
    group.setAttribute('disabled', '');
    expect(input.disabled).toBe(true);
    group.removeAttribute('disabled');
    expect(input.disabled).toBe(true);
  });

  it('enhances Light DOM buttons with roving Arrow/Home/End focus, RTL mirroring, WCAG >=24px floor, and non-destructive disabled propagation on mk-wc-button-group', () => {
    registerMonokButtonGroup();
    const group = document.createElement(MONOK_BUTTON_GROUP_TAG) as MonokButtonGroupElement;
    group.setAttribute('min-target-px', '16');

    const b1 = document.createElement('button');
    b1.textContent = 'Day';
    const b2 = document.createElement('button');
    b2.textContent = 'Week';
    b2.disabled = true;
    const b3 = document.createElement('button');
    b3.textContent = 'Month';
    group.append(b1, b2, b3);
    document.body.appendChild(group);

    // Non-destructive child identity & order preserved
    expect(Array.from(group.children)).toEqual([b1, b2, b3]);
    expect(group.getAttribute('data-scope')).toBe('button-group');
    expect(group.getAttribute('data-part')).toBe('root');
    expect(group.getAttribute('role')).toBe('group');
    expect(group.getAttribute('data-orientation')).toBe('horizontal');
    expect(group.getAttribute('data-attached')).toBe('true');
    expect(group.getAttribute('data-min-target-px')).toBe('24');
    expect(b1.getAttribute('data-min-target-px')).toBe('24');
    expect(b1.getAttribute('tabindex')).toBe('0');
    expect(b2.getAttribute('tabindex')).toBe('-1');
    expect(b3.getAttribute('tabindex')).toBe('-1');

    const events: MonokButtonGroupActiveChangeDetail[] = [];
    group.addEventListener('mk-active-change', (ev) => {
      events.push((ev as CustomEvent<MonokButtonGroupActiveChangeDetail>).detail);
    });

    // ArrowRight skips disabled b2 and lands on b3
    b1.focus();
    b1.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(group.activeIndex).toBe(2);
    expect(document.activeElement).toBe(b3);
    expect(b1.getAttribute('tabindex')).toBe('-1');
    expect(b3.getAttribute('tabindex')).toBe('0');

    // Home returns to b1, End moves to b3
    b3.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
    expect(document.activeElement).toBe(b1);
    b1.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
    expect(document.activeElement).toBe(b3);

    // RTL mirrors ArrowRight to move backwards (skipping b2 -> b1)
    group.setAttribute('dir', 'rtl');
    b3.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(document.activeElement).toBe(b1);

    // Vertical orientation responds to ArrowDown/ArrowUp
    group.setAttribute('orientation', 'vertical');
    b1.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    expect(document.activeElement).toBe(b3);
    b3.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));
    expect(document.activeElement).toBe(b1);

    // Group disabled disables all, then restores ONLY group-disabled buttons (b2 stays disabled!)
    group.setAttribute('disabled', '');
    expect(b1.disabled).toBe(true);
    expect(b2.disabled).toBe(true);
    expect(b3.disabled).toBe(true);
    expect(b1.getAttribute('tabindex')).toBe('-1');
    b1.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    expect(events.length).toBe(6);

    group.removeAttribute('disabled');
    expect(b1.disabled).toBe(false);
    expect(b2.disabled).toBe(true);
    expect(b3.disabled).toBe(false);
    expect(b1.getAttribute('tabindex')).toBe('0');

    // Idempotent registration & disconnected guard
    expect(registerMonokButtonGroup()).toBe(false);
    group.remove();
    group.setAttribute('orientation', 'horizontal');
    expect(group.getAttribute('data-orientation')).toBe('vertical');
  });

  it('uses directive-list no-store detection, strict RFC 9110 validation, and non-destructive parts on mk-wc-http-cache-badge', () => {
    registerMonokHttpCacheBadge();
    expect(isValidMonokHttpHeaderName('Cache-Control')).toBe(true);
    expect(isValidMonokHttpHeaderName('Bad Name')).toBe(false);
    expect(isValidMonokHttpHeaderValue('public, max-age=60')).toBe(true);
    expect(isValidMonokHttpHeaderValue('a\r\nb')).toBe(false);

    // Directive-list no-store: substring "no-store" in another token MUST NOT trigger no-store
    expect(hasMonokCacheControlNoStore('x-no-store, max-age=60')).toBe(false);
    expect(parseMonokCacheControlMaxAge('x-no-store, max-age=60')).toBe(60);
    expect(parseMonokCacheControlMaxAge('public, no-store-hint, max-age=120')).toBe(120);
    // Real no-store directive wins even when max-age precedes it
    expect(hasMonokCacheControlNoStore('max-age=3600, NO-STORE')).toBe(true);
    expect(parseMonokCacheControlMaxAge('max-age=3600, NO-STORE')).toBeNull();

    // Content-Disposition edge cases (MUI-H-162 parity)
    expect(parseMonokContentDispositionFilename("attachment; filename*=UTF-8''bad%ZZ.pdf; filename=\"fallback.pdf\"")).toBeNull();
    expect(parseMonokContentDispositionFilename("attachment; filename*=UTF-8''; filename=\"fallback.pdf\"")).toBeNull();
    expect(parseMonokContentDispositionFilename("attachment; filename*=UTF-8''a%0d%0ab.txt")).toBeNull();
    expect(parseMonokContentDispositionFilename('attachment; filename="../../secret.txt"')).toBe('secret.txt');

    const badge = document.createElement(MONOK_HTTP_CACHE_BADGE_TAG) as MonokHttpCacheBadgeElement;
    badge.setAttribute('cache-control', 'x-no-store, max-age=60');
    badge.setAttribute('content-disposition', 'attachment; filename="report.csv"');
    const label = document.createElement('span');
    label.setAttribute('data-part', 'label');
    const filename = document.createElement('span');
    filename.setAttribute('data-part', 'filename');
    badge.append(label, filename);
    document.body.appendChild(badge);

    expect(Array.from(badge.children)).toEqual([label, filename]);
    expect(badge.getAttribute('data-scope')).toBe('http-cache-badge');
    expect(badge.getAttribute('data-state')).toBe('cacheable');
    expect(badge.getAttribute('data-cacheable')).toBe('true');
    expect(badge.getAttribute('data-no-store')).toBe('false');
    expect(badge.getAttribute('data-max-age')).toBe('60');
    expect(badge.getAttribute('data-has-filename')).toBe('true');
    expect(label.textContent).toBe('max-age=60s');
    expect(filename.textContent).toBe('report.csv');
    expect(filename.hidden).toBe(false);

    // Switching to real no-store directive hides max-age
    badge.setAttribute('cache-control', 'max-age=3600, no-store');
    expect(badge.getAttribute('data-state')).toBe('no-store');
    expect(badge.getAttribute('data-no-store')).toBe('true');
    expect(badge.getAttribute('data-cacheable')).toBe('false');
    expect(badge.hasAttribute('data-max-age')).toBe(false);
    expect(label.textContent).toBe('No store');

    // Empty filename*=UTF-8'' clears filename part cleanly without fallback
    badge.setAttribute('content-disposition', "attachment; filename*=UTF-8''; filename=\"fallback.csv\"");
    expect(badge.getAttribute('data-has-filename')).toBe('false');
    expect(filename.hidden).toBe(true);

    // CRLF header injection flagged invalid
    badge.setAttribute('cache-control', 'max-age=60\r\nX-Inject: 1');
    expect(badge.getAttribute('data-state')).toBe('invalid');
    expect(badge.getAttribute('data-valid')).toBe('false');
    expect(label.textContent).toBe('Invalid header');

    // Idempotent registration & disconnected guard
    expect(registerMonokHttpCacheBadge()).toBe(false);
    badge.remove();
    badge.setAttribute('cache-control', 'public, max-age=120');
    expect(badge.getAttribute('data-state')).toBe('invalid');
  });

  it('rejects lookalike filename parameters in mk-wc-http-cache-badge (MUI-H-174)', () => {
    expect(parseMonokContentDispositionFilename('attachment; x-filename="evil.txt"')).toBeNull();
    expect(parseMonokContentDispositionFilename("attachment; x-filename*=UTF-8''evil.txt")).toBeNull();
    expect(parseMonokContentDispositionFilename('filename="direct.txt"')).toBe('direct.txt');
    expect(parseMonokContentDispositionFilename('attachment; x-filename="ignore.txt"; filename="real.txt"')).toBe('real.txt');
  });

  it('parses RFC 9110 ETags with quote-aware If-None-Match lists in mk-wc-etag-status-pill', () => {
    registerMonokETagStatusPill();

    expect(parseMonokETag('"abc123"')).toEqual({ opaqueTag: 'abc123', isWeak: false });
    expect(parseMonokETag('W/"a,b"')).toEqual({ opaqueTag: 'a,b', isWeak: true });
    expect(parseMonokETag('w/"abc"')).toBeNull();
    expect(parseMonokETag('W/ "abc"')).toBeNull();
    expect(parseMonokETag('W /"abc"')).toBeNull();
    expect(parseMonokETag('"bad\\slash"')).toBeNull();
    expect(parseMonokETag('"bad space"')).toBeNull();
    expect(parseMonokETag('"bad\x7f"')).toBeNull();
    expect(parseMonokETag('"bad\u0100"')).toBeNull();

    // Quote-aware comma splitting preserves opaque tags containing commas
    expect(splitMonokIfNoneMatchList('"a,b", W/"c,d", "e"')).toEqual(['"a,b"', 'W/"c,d"', '"e"']);
    expect(matchesMonokIfNoneMatch('"a,b", "c"', '"a,b"')).toBe(true);
    expect(matchesMonokIfNoneMatch('"a,b", "c"', 'W/"a,b"')).toBe(true);
    expect(matchesMonokIfNoneMatch('*', 'not-an-etag')).toBe(false);
    expect(matchesMonokETagWeak('"v1"', 'W/"v1"')).toBe(true);

    const pill = document.createElement(MONOK_ETAG_STATUS_PILL_TAG) as MonokETagStatusPillElement;
    pill.setAttribute('etag', 'W/"a,b"');
    pill.setAttribute('if-none-match', '"a,b", "c"');
    const tagPart = document.createElement('span');
    tagPart.setAttribute('data-part', 'tag');
    const statusPart = document.createElement('span');
    statusPart.setAttribute('data-part', 'status');
    pill.append(tagPart, statusPart);
    document.body.appendChild(pill);

    expect(Array.from(pill.children)).toEqual([tagPart, statusPart]);
    expect(pill.getAttribute('data-scope')).toBe('etag-status-pill');
    expect(pill.getAttribute('data-valid')).toBe('true');
    expect(pill.getAttribute('data-weak')).toBe('true');
    expect(pill.getAttribute('data-matched')).toBe('true');
    expect(pill.getAttribute('data-state')).toBe('match');
    expect(tagPart.textContent).toBe('W/"a,b"');
    expect(statusPart.textContent).toBe('304 Match');
    expect(statusPart.hidden).toBe(false);

    pill.setAttribute('if-none-match', '"other"');
    expect(pill.getAttribute('data-matched')).toBe('false');
    expect(pill.getAttribute('data-state')).toBe('stale');
    expect(statusPart.textContent).toBe('200 Stale');

    pill.removeAttribute('if-none-match');
    expect(pill.hasAttribute('data-matched')).toBe(false);
    expect(pill.getAttribute('data-state')).toBe('weak');
    expect(statusPart.textContent).toBe('Weak');

    pill.setAttribute('etag', 'invalid');
    expect(pill.getAttribute('data-valid')).toBe('false');
    expect(pill.getAttribute('data-state')).toBe('invalid');
    expect(tagPart.textContent).toBe('Invalid ETag');
    expect(statusPart.hidden).toBe(true);

    // Idempotent registration & disconnected guard
    expect(registerMonokETagStatusPill()).toBe(false);
    pill.remove();
    pill.setAttribute('etag', '"v1"');
    expect(pill.getAttribute('data-state')).toBe('invalid');
  });

  it('guards active-content MIME types inline and preserves Light DOM parts in mk-wc-mime-type-badge', () => {
    registerMonokMimeTypeBadge();

    expect(parseMonokMimeType('text/html; charset=utf-8')?.isSafeInline).toBe(false);
    expect(parseMonokMimeType('image/svg+xml')?.isSafeInline).toBe(false);
    expect(parseMonokMimeType('application/xhtml+xml')?.isSafeInline).toBe(false);
    expect(parseMonokMimeType('application/javascript')?.isSafeInline).toBe(false);
    expect(parseMonokMimeType('text/javascript')?.isSafeInline).toBe(false);
    expect(parseMonokMimeType('text/ecmascript')?.isSafeInline).toBe(false);
    expect(parseMonokMimeType('application/ecmascript')?.isSafeInline).toBe(false);
    expect(parseMonokMimeType('text/plain; charset="utf-8\r\nX-Inject: 1"')?.charset).toBeNull();
    expect(matchesMonokMimePattern('image/png', 'image/*; q=0.8')).toBe(true);
    expect(matchesMonokMimePattern('image/png', 'text/*')).toBe(false);

    const badge = document.createElement(MONOK_MIME_TYPE_BADGE_TAG) as MonokMimeTypeBadgeElement;
    badge.setAttribute('mime-type', 'image/svg+xml');
    badge.setAttribute('accept', 'image/*; q=0.9');
    const essencePart = document.createElement('span');
    essencePart.setAttribute('data-part', 'essence');
    const charsetPart = document.createElement('span');
    charsetPart.setAttribute('data-part', 'charset');
    const safetyPart = document.createElement('span');
    safetyPart.setAttribute('data-part', 'safety');
    badge.append(essencePart, charsetPart, safetyPart);
    document.body.appendChild(badge);

    expect(Array.from(badge.children)).toEqual([essencePart, charsetPart, safetyPart]);
    expect(badge.getAttribute('data-scope')).toBe('mime-type-badge');
    expect(badge.getAttribute('data-valid')).toBe('true');
    expect(badge.getAttribute('data-safe-inline')).toBe('false');
    expect(badge.getAttribute('data-state')).toBe('unsafe');
    expect(badge.getAttribute('data-essence')).toBe('image/svg+xml');
    expect(badge.getAttribute('data-accepted')).toBe('true');
    expect(essencePart.textContent).toBe('image/svg+xml');
    expect(charsetPart.hidden).toBe(true);
    expect(safetyPart.textContent).toBe('Download only');

    badge.setAttribute('mime-type', 'application/json; charset="UTF-8"');
    expect(badge.getAttribute('data-safe-inline')).toBe('true');
    expect(badge.getAttribute('data-state')).toBe('safe');
    expect(badge.getAttribute('data-charset')).toBe('utf-8');
    expect(badge.getAttribute('data-accepted')).toBe('false');
    expect(charsetPart.textContent).toBe('utf-8');
    expect(charsetPart.hidden).toBe(false);
    expect(safetyPart.textContent).toBe('Inline safe');

    badge.setAttribute('mime-type', 'not-a-mime');
    expect(badge.getAttribute('data-valid')).toBe('false');
    expect(badge.getAttribute('data-state')).toBe('invalid');
    expect(badge.hasAttribute('data-essence')).toBe(false);
    expect(essencePart.textContent).toBe('invalid/mime');
    expect(safetyPart.hidden).toBe(true);

    // Idempotent registration & disconnected guard
    expect(registerMonokMimeTypeBadge()).toBe(false);
    badge.remove();
    badge.setAttribute('mime-type', 'image/png');
    expect(badge.getAttribute('data-state')).toBe('invalid');
  });

  it('hardens MIME parsing with quote-aware params, no slash whitespace, and first-wins charset (MUI-H-180)', () => {
    expect(parseMonokMimeType('text/plain; title="a;charset=evil"; charset=utf-8')?.charset).toBe(
      'utf-8'
    );
    expect(parseMonokMimeType('text/plain; title="a;charset=evil"')?.charset).toBeNull();
    expect(parseMonokMimeType('text / html')).toBeNull();
    expect(parseMonokMimeType('text/plain; charset=utf-8; charset=latin1')?.charset).toBe('utf-8');
  });

  it('negotiates RFC 9110 Accept-Language headers with q=0 exclusions before * in mk-wc-accept-language-badge', () => {
    registerMonokAcceptLanguageBadge();

    expect(parseMonokAcceptLanguage('en-US, fr;q=0.8, de;q=0')).toEqual([
      { tag: 'en-us', quality: 1 },
      { tag: 'fr', quality: 0.8 },
      { tag: 'de', quality: 0 },
    ]);
    // Duplicate q= parameter is rejected
    expect(parseMonokAcceptLanguage('fr;q=0.9;q=0.1, en;q=0.5')).toEqual([
      { tag: 'en', quality: 0.5 },
    ]);
    // Exact and ancestor q=0 exclusions block candidates before wildcard `*`
    expect(negotiateMonokLanguage('*, de;q=0', ['de', 'ja'])).toBe('ja');
    expect(negotiateMonokLanguage('*, zh-Hant;q=0', ['zh-Hant-TW', 'fr'])).toBe('fr');
    expect(negotiateMonokLanguage('*, zh-Hant;q=0, zh-Hant-TW;q=0.8', ['zh-Hant-TW'])).toBe(
      'zh-Hant-TW'
    );
    // Equal q + specificity breaks ties by header order
    expect(negotiateMonokLanguage('en-US;q=0.7, fr-FR;q=0.7', ['fr-FR', 'en-US'])).toBe('en-US');

    const badge = document.createElement(
      MONOK_ACCEPT_LANGUAGE_BADGE_TAG
    ) as MonokAcceptLanguageBadgeElement;
    badge.setAttribute('header', 'fr-CA;q=0.9, en-US;q=0.8');
    badge.setAttribute('supported', 'en-US, fr, de');
    const langPart = document.createElement('span');
    langPart.setAttribute('data-part', 'lang');
    const qualityPart = document.createElement('span');
    qualityPart.setAttribute('data-part', 'quality');
    const statusPart = document.createElement('span');
    statusPart.setAttribute('data-part', 'status');
    badge.append(langPart, qualityPart, statusPart);
    document.body.appendChild(badge);

    expect(Array.from(badge.children)).toEqual([langPart, qualityPart, statusPart]);
    expect(badge.getAttribute('data-scope')).toBe('accept-language-badge');
    expect(badge.getAttribute('data-resolved')).toBe('true');
    expect(badge.getAttribute('data-state')).toBe('matched');
    expect(badge.getAttribute('data-lang')).toBe('fr');
    expect(badge.getAttribute('data-quality')).toBe('0.9');
    expect(badge.getAttribute('data-range-count')).toBe('2');
    expect(langPart.textContent).toBe('fr');
    expect(qualityPart.textContent).toBe('q=0.9');
    expect(qualityPart.hidden).toBe(false);
    expect(statusPart.textContent).toBe('Matched');
    expect(statusPart.hidden).toBe(false);

    // Ancestor q=0 falls back cleanly when fallback attr is set
    badge.setAttribute('header', '*, zh-Hant;q=0');
    badge.setAttribute('supported', 'zh-Hant-TW');
    badge.setAttribute('fallback', 'en-US');
    expect(badge.getAttribute('data-state')).toBe('fallback');
    expect(badge.getAttribute('data-lang')).toBe('en-US');
    expect(statusPart.textContent).toBe('Fallback');

    // No match and no fallback
    badge.removeAttribute('fallback');
    badge.setAttribute('header', 'en;q=0, *;q=0');
    badge.setAttribute('supported', 'en');
    expect(badge.getAttribute('data-resolved')).toBe('false');
    expect(badge.getAttribute('data-state')).toBe('none');
    expect(badge.hasAttribute('data-lang')).toBe(false);
    expect(langPart.textContent).toBe('No match');
    expect(qualityPart.hidden).toBe(true);
    expect(statusPart.hidden).toBe(true);

    // Idempotent registration & disconnected guard
    expect(registerMonokAcceptLanguageBadge()).toBe(false);
    badge.remove();
    badge.setAttribute('header', 'en-US');
    expect(badge.getAttribute('data-state')).toBe('none');
  });

  it('enforces strict W3C Origin matching, IPv6 syntax, and anti-spoof guards in mk-wc-origin-trust-badge', () => {
    registerMonokOriginTrustBadge();

    expect(parseMonokSafeOrigin('HTTPS://Example.COM:443')).toEqual({
      scheme: 'https',
      host: 'example.com',
      port: null,
      canonical: 'https://example.com',
    });
    expect(parseMonokSafeOrigin('http://localhost:80')?.canonical).toBe('http://localhost');
    expect(parseMonokSafeOrigin('https://[::1]:8443')?.canonical).toBe('https://[::1]:8443');
    expect(parseMonokSafeOrigin('https://[2001:db8::1]')?.canonical).toBe('https://[2001:db8::1]');
    // Strict rejections
    expect(parseMonokSafeOrigin('null')).toBeNull();
    expect(parseMonokSafeOrigin('https://[::::]')).toBeNull();
    expect(parseMonokSafeOrigin('https://[1::2::3]')).toBeNull();
    expect(parseMonokSafeOrigin('https://[1:2:3:4:5:6:7:8:9]')).toBeNull();
    expect(parseMonokSafeOrigin('https://example.com.')).toBeNull();
    expect(parseMonokSafeOrigin('https://example.com:0443')).toBeNull();
    expect(parseMonokSafeOrigin('http://example.com:00080')).toBeNull();
    expect(parseMonokSafeOrigin('https://-bad.example.com')).toBeNull();
    expect(parseMonokSafeOrigin('https://999.999.999.999')).toBeNull();
    expect(parseMonokSafeOrigin('https://user:pass@example.com')).toBeNull();
    expect(parseMonokSafeOrigin('https://example.com/path')).toBeNull();
    expect(isMonokAllowedOrigin('https://example.com.evil.test', ['https://example.com'])).toBe(
      false
    );
    expect(isMonokAllowedOrigin('null', ['null', 'https://example.com'])).toBe(false);

    const badge = document.createElement(
      MONOK_ORIGIN_TRUST_BADGE_TAG
    ) as MonokOriginTrustBadgeElement;
    badge.setAttribute('origin', 'HTTPS://Example.COM:443');
    badge.setAttribute('allowlist', 'https://example.com, http://localhost:3000');
    const originPart = document.createElement('span');
    originPart.setAttribute('data-part', 'origin');
    const statusPart = document.createElement('span');
    statusPart.setAttribute('data-part', 'status');
    badge.append(originPart, statusPart);
    document.body.appendChild(badge);

    expect(Array.from(badge.children)).toEqual([originPart, statusPart]);
    expect(badge.getAttribute('data-scope')).toBe('origin-trust-badge');
    expect(badge.getAttribute('data-valid')).toBe('true');
    expect(badge.getAttribute('data-allowed')).toBe('true');
    expect(badge.getAttribute('data-scheme')).toBe('https');
    expect(badge.getAttribute('data-state')).toBe('trusted');
    expect(originPart.textContent).toBe('https://example.com');
    expect(statusPart.textContent).toBe('Trusted');

    // Prefix spoof blocked
    badge.setAttribute('origin', 'https://example.com.evil.test');
    expect(badge.getAttribute('data-valid')).toBe('true');
    expect(badge.getAttribute('data-allowed')).toBe('false');
    expect(badge.getAttribute('data-state')).toBe('untrusted');
    expect(statusPart.textContent).toBe('Untrusted');

    // Opaque null / malformed IPv6 blocked as invalid
    badge.setAttribute('origin', 'https://[::::]');
    expect(badge.getAttribute('data-valid')).toBe('false');
    expect(badge.getAttribute('data-allowed')).toBe('false');
    expect(badge.getAttribute('data-state')).toBe('invalid');
    expect(badge.hasAttribute('data-scheme')).toBe(false);
    expect(originPart.textContent).toBe('Invalid origin');
    expect(statusPart.textContent).toBe('Blocked');

    // Idempotent registration & disconnected guard
    expect(registerMonokOriginTrustBadge()).toBe(false);
    badge.remove();
    badge.setAttribute('origin', 'https://example.com');
    expect(badge.getAttribute('data-state')).toBe('invalid');
  });

  it('hardens CRLF/C0 rejection and per-candidate specificity in accept-language & origin-trust badges (MUI-H-186)', () => {
    // Reject C0/CRLF/DEL control chars before trimming
    expect(parseMonokAcceptLanguage('en-US\r\nX-Inject: 1')).toEqual([]);
    expect(parseMonokAcceptLanguage('en-US\x0b')).toEqual([]);
    expect(parseMonokSafeOrigin('https://example.com\r\n')).toBeNull();
    expect(parseMonokSafeOrigin('https://example.com\x00')).toBeNull();
    expect(parseMonokSafeOrigin('https://example.com\x7f')).toBeNull();

    // Candidate's own most-specific weight (zh-Hant-TW;q=0.8) must NOT be shadowed by wildcard `*` (q=1)
    expect(
      negotiateMonokLanguage('*, zh-Hant;q=0, zh-Hant-TW;q=0.8', ['zh-Hant-TW', 'de'])
    ).toBe('de');
    expect(
      negotiateMonokLanguage('en-US;q=0.5, en;q=0.9', ['en-US', 'en-GB'])
    ).toBe('en-GB');
  });

  it('audits W3C CSP Level 3 directives and script-src-elem/attr in mk-wc-csp-audit-badge', () => {
    registerMonokCspAuditBadge();

    const strict = "default-src 'self'; script-src 'self' 'nonce-abc'; object-src 'none'";
    expect(parseMonokCspPolicy(strict)).toEqual([
      { name: 'default-src', values: ["'self'"] },
      { name: 'script-src', values: ["'self'", "'nonce-abc'"] },
      { name: 'object-src', values: ["'none'"] },
    ]);
    expect(auditMonokCspPolicy(strict).isStrictSafe).toBe(true);

    // First-wins duplicate handling per CSP Level 3 §2.2.1
    const dup = "default-src 'self'; script-src 'none'; script-src 'unsafe-inline'";
    expect(parseMonokCspPolicy(dup)).toEqual([
      { name: 'default-src', values: ["'self'"] },
      { name: 'script-src', values: ["'none'"] },
    ]);
    expect(auditMonokCspPolicy(dup).findings).toEqual([
      { code: 'duplicate-directive', directive: 'script-src' },
    ]);

    // script-src-elem and script-src-attr bypass detection
    const elemBypass = "default-src 'none'; script-src 'none'; script-src-elem 'unsafe-inline'";
    expect(auditMonokCspPolicy(elemBypass).isStrictSafe).toBe(false);
    expect(auditMonokCspPolicy(elemBypass).findings).toEqual([
      { code: 'unsafe-inline-script', directive: 'script-src-elem' },
    ]);
    const attrBypass = "default-src 'none'; script-src-attr 'unsafe-eval' data:";
    expect(auditMonokCspPolicy(attrBypass).findings.map((f) => `${f.directive}:${f.code}`)).toEqual(
      ['script-src-attr:unsafe-eval-script', 'script-src-attr:data-script']
    );

    // Reject CRLF/NUL/DEL/C0 controls
    expect(parseMonokCspPolicy("default-src 'self'\r\nX-Inject: 1")).toEqual([]);
    expect(auditMonokCspPolicy("default-src 'self'\x00").isStrictSafe).toBe(false);
    expect(auditMonokCspPolicy("default-src 'self'\x7f").isStrictSafe).toBe(false);

    const badge = document.createElement(
      MONOK_CSP_AUDIT_BADGE_TAG
    ) as MonokCspAuditBadgeElement;
    badge.setAttribute('policy', strict);
    const statusPart = document.createElement('span');
    statusPart.setAttribute('data-part', 'status');
    const summaryPart = document.createElement('span');
    summaryPart.setAttribute('data-part', 'summary');
    badge.append(statusPart, summaryPart);
    document.body.appendChild(badge);

    expect(Array.from(badge.children)).toEqual([statusPart, summaryPart]);
    expect(badge.getAttribute('data-scope')).toBe('csp-audit-badge');
    expect(badge.getAttribute('data-state')).toBe('safe');
    expect(badge.getAttribute('data-safe')).toBe('true');
    expect(badge.getAttribute('data-finding-count')).toBe('0');
    expect(badge.getAttribute('data-directive-count')).toBe('3');
    expect(statusPart.textContent).toBe('Strict CSP');
    expect(summaryPart.textContent).toBe('3 dirs');
    expect(summaryPart.hidden).toBe(false);

    badge.setAttribute('policy', "script-src 'unsafe-inline' * data:");
    expect(badge.getAttribute('data-state')).toBe('unsafe');
    expect(badge.getAttribute('data-safe')).toBe('false');
    expect(badge.getAttribute('data-finding-count')).toBe('4');
    expect(statusPart.textContent).toBe('4 findings');

    // Singular grammar & empty host fallback
    const emptyHost = document.createElement(
      MONOK_CSP_AUDIT_BADGE_TAG
    ) as MonokCspAuditBadgeElement;
    emptyHost.setAttribute('policy', '');
    document.body.appendChild(emptyHost);
    expect(emptyHost.textContent).toBe('1 finding');

    // Idempotent registration & disconnected guard
    expect(registerMonokCspAuditBadge()).toBe(false);
    badge.remove();
    badge.setAttribute('policy', strict);
    expect(badge.getAttribute('data-state')).toBe('unsafe');
  });

  it('parses RFC 9110 byte ranges and rejects invalid specs in mk-wc-range-header-badge', () => {
    registerMonokRangeHeaderBadge();

    expect(parseMonokByteRangeHeader('bytes=0-99', 1000)).toEqual({
      start: 0,
      end: 99,
      length: 100,
      contentRange: 'bytes 0-99/1000',
    });
    expect(parseMonokByteRangeHeader('bytes=500-', 1000)).toEqual({
      start: 500,
      end: 999,
      length: 500,
      contentRange: 'bytes 500-999/1000',
    });
    expect(parseMonokByteRangeHeader('bytes=-200', 1000)).toEqual({
      start: 800,
      end: 999,
      length: 200,
      contentRange: 'bytes 800-999/1000',
    });
    expect(parseMonokByteRangeHeader('bytes=900-5000', 1000)).toEqual({
      start: 900,
      end: 999,
      length: 100,
      contentRange: 'bytes 900-999/1000',
    });
    expect(parseMonokByteRangeHeader('bytes=-5000', 1000)).toEqual({
      start: 0,
      end: 999,
      length: 1000,
      contentRange: 'bytes 0-999/1000',
    });

    // Strict rejections
    expect(parseMonokByteRangeHeader('items=0-10', 1000)).toBeNull();
    expect(parseMonokByteRangeHeader('bytes=200-100', 1000)).toBeNull();
    expect(parseMonokByteRangeHeader('bytes=1000-1200', 1000)).toBeNull();
    expect(parseMonokByteRangeHeader('bytes=-', 1000)).toBeNull();
    expect(parseMonokByteRangeHeader('bytes=-0', 1000)).toBeNull();
    expect(parseMonokByteRangeHeader('bytes=0-99999999999999999999', 1000)).toBeNull();
    expect(parseMonokByteRangeHeader('bytes=0-1, 2-3', 1000)).toBeNull();
    expect(parseMonokByteRangeHeader('bytes=0-10\r\n', 1000)).toBeNull();
    expect(parseMonokByteRangeHeader('bytes=0-10', 0)).toBeNull();

    const badge = document.createElement(
      MONOK_RANGE_HEADER_BADGE_TAG
    ) as MonokRangeHeaderBadgeElement;
    badge.setAttribute('header', 'bytes=0-99');
    badge.setAttribute('total-length', '1000');
    const rangePart = document.createElement('span');
    rangePart.setAttribute('data-part', 'range');
    const lengthPart = document.createElement('span');
    lengthPart.setAttribute('data-part', 'length');
    badge.append(rangePart, lengthPart);
    document.body.appendChild(badge);

    expect(Array.from(badge.children)).toEqual([rangePart, lengthPart]);
    expect(badge.getAttribute('data-scope')).toBe('range-header-badge');
    expect(badge.getAttribute('data-state')).toBe('valid');
    expect(badge.getAttribute('data-valid')).toBe('true');
    expect(badge.getAttribute('data-start')).toBe('0');
    expect(badge.getAttribute('data-end')).toBe('99');
    expect(badge.getAttribute('data-length')).toBe('100');
    expect(rangePart.textContent).toBe('bytes 0-99/1000');
    expect(lengthPart.textContent).toBe('100 B');
    expect(lengthPart.hidden).toBe(false);

    badge.setAttribute('header', 'bytes=-');
    expect(badge.getAttribute('data-state')).toBe('invalid');
    expect(badge.getAttribute('data-valid')).toBe('false');
    expect(badge.hasAttribute('data-start')).toBe(false);
    expect(rangePart.textContent).toBe('Invalid range');
    expect(lengthPart.hidden).toBe(true);

    // Idempotent registration & disconnected guard
    expect(registerMonokRangeHeaderBadge()).toBe(false);
    badge.remove();
    badge.setAttribute('header', 'bytes=0-10');
    expect(badge.getAttribute('data-state')).toBe('invalid');
  });

  it('hardens HTTP OWS trimming and data: prefix detection in csp-audit-badge & range-header-badge (MUI-H-192)', () => {
    // Reject NBSP / non-ASCII whitespace rather than treating it as HTTP OWS
    expect(parseMonokCspPolicy("default-src\u00a0'self'")).toEqual([]);
    expect(auditMonokCspPolicy("default-src 'self'; script-src data:text/javascript,alert(1)").findings).toEqual([
      { code: 'data-script', directive: 'script-src' },
    ]);
    expect(parseMonokByteRangeHeader('\u00a0bytes=0-10', 1000)).toBeNull();
    expect(parseMonokByteRangeHeader('\ufeffbytes=0-10', 1000)).toBeNull();
    expect(parseMonokByteRangeHeader('\tbytes=0-10\t', 1000)).toEqual({
      start: 0,
      end: 10,
      length: 11,
      contentRange: 'bytes 0-10/1000',
    });
  });

  it('parses RFC 8288 Link headers with quote/angle awareness and scheme/control guards in mk-wc-link-rel-badge', () => {
    registerMonokLinkRelBadge();

    const header =
      '<https://api.example.com/items?page=2,a;b=1>; rel="next preload"; title="Next, page", ' +
      '<https://api.example.com/items?page=1>; rel="prev"; title="Back \\"1\\""';
    expect(parseMonokLinkHeader(header)).toEqual([
      { url: 'https://api.example.com/items?page=2,a;b=1', rel: 'next', title: 'Next, page' },
      { url: 'https://api.example.com/items?page=2,a;b=1', rel: 'preload', title: 'Next, page' },
      { url: 'https://api.example.com/items?page=1', rel: 'prev', title: 'Back "1"' },
    ]);
    expect(getMonokPaginationLinks(header)).toEqual({
      next: 'https://api.example.com/items?page=2,a;b=1',
      prev: 'https://api.example.com/items?page=1',
      first: null,
      last: null,
    });

    // Reject dangerous schemes (incl. obfuscated), CRLF/NUL/DEL, unclosed quotes, and nested angle brackets
    expect(parseMonokLinkHeader('<javascript:alert(1)>; rel="next"')).toEqual([]);
    expect(parseMonokLinkHeader('<java\tscript:alert(1)>; rel="next"')).toEqual([]);
    expect(parseMonokLinkHeader('<data:text/html,hi>; rel="next"')).toEqual([]);
    expect(parseMonokLinkHeader('<vbscript:msgbox(1)>; rel="next"')).toEqual([]);
    expect(parseMonokLinkHeader('<https://a><https://b>; rel="next"')).toEqual([]);
    expect(parseMonokLinkHeader('<https://example.com>; rel="next"\r\nX-Inject: 1')).toEqual([]);
    expect(parseMonokLinkHeader('<https://example.com>; rel="next"\x00')).toEqual([]);
    expect(parseMonokLinkHeader('<https://example.com>; rel="unterminated')).toEqual([]);
    expect(parseMonokLinkHeader('<https://example.com/a>; rel="next"; rel="evil"')).toEqual([
      { url: 'https://example.com/a', rel: 'next', title: null },
    ]);

    const badge = document.createElement(MONOK_LINK_REL_BADGE_TAG) as MonokLinkRelBadgeElement;
    badge.setAttribute('header', header);
    badge.setAttribute('rel', 'next');
    const statusPart = document.createElement('span');
    statusPart.setAttribute('data-part', 'status');
    const summaryPart = document.createElement('span');
    summaryPart.setAttribute('data-part', 'summary');
    badge.append(statusPart, summaryPart);
    document.body.appendChild(badge);

    expect(Array.from(badge.children)).toEqual([statusPart, summaryPart]);
    expect(badge.getAttribute('data-scope')).toBe('link-rel-badge');
    expect(badge.getAttribute('data-state')).toBe('valid');
    expect(badge.getAttribute('data-valid')).toBe('true');
    expect(badge.getAttribute('data-link-count')).toBe('1');
    expect(statusPart.textContent).toBe('rel=next');
    expect(summaryPart.textContent).toBe('https://api.example.com/items?page=2,a;b=1');
    expect(summaryPart.hidden).toBe(false);

    badge.setAttribute('header', '<javascript:alert(1)>; rel="next"');
    expect(badge.getAttribute('data-state')).toBe('invalid');
    expect(badge.getAttribute('data-valid')).toBe('false');
    expect(statusPart.textContent).toBe('Invalid link');
    expect(summaryPart.hidden).toBe(true);

    badge.setAttribute('header', '');
    expect(badge.getAttribute('data-state')).toBe('empty');
    expect(statusPart.textContent).toBe('No links');

    // Idempotent registration & disconnected guard
    expect(registerMonokLinkRelBadge()).toBe(false);
    badge.remove();
    badge.setAttribute('header', header);
    expect(badge.getAttribute('data-state')).toBe('empty');
  });

  it('negotiates RFC 9110 Accept-Encoding in mk-wc-encoding-badge', () => {
    registerMonokEncodingBadge();

    expect(parseMonokAcceptEncoding('br;q=1.0, gzip;q=0.8, *;q=0')).toEqual([
      { coding: 'br', quality: 1 },
      { coding: 'gzip', quality: 0.8 },
      { coding: '*', quality: 0 },
    ]);
    // Reject duplicate q=, CRLF/NUL, and non-empty malformed header fallback
    expect(parseMonokAcceptEncoding('gzip;q=0.9;q=0.1, br;q=0.5')).toEqual([
      { coding: 'br', quality: 0.5 },
    ]);
    expect(negotiateMonokContentEncoding('identity;q=0;q=0', ['br', 'gzip', 'identity'])).toBeNull();
    expect(negotiateMonokContentEncoding('gzip\r\nX-Inject: 1', ['gzip'])).toBeNull();
    expect(negotiateMonokContentEncoding('gzip\x00', ['gzip'])).toBeNull();
    // Honor q=0 before *
    expect(negotiateMonokContentEncoding('*, br;q=0', ['br', 'gzip'])).toBe('gzip');
    expect(negotiateMonokContentEncoding('gzip, br', ['br', 'gzip'])).toBe('br');
    expect(negotiateMonokContentEncoding('gzip, br', ['br', 'gzip'], { tieBreak: 'client' })).toBe('gzip');
    expect(negotiateMonokContentEncoding('', ['br', 'gzip'])).toBeNull();
    expect(negotiateMonokContentEncoding('', ['br', 'gzip', 'identity'])).toBe('identity');

    const badge = document.createElement(MONOK_ENCODING_BADGE_TAG) as MonokEncodingBadgeElement;
    badge.setAttribute('header', '*, br;q=0, identity;q=0');
    badge.setAttribute('supported', 'br,gzip,identity');
    const encodingPart = document.createElement('span');
    encodingPart.setAttribute('data-part', 'encoding');
    const statusPart = document.createElement('span');
    statusPart.setAttribute('data-part', 'status');
    badge.append(encodingPart, statusPart);
    document.body.appendChild(badge);

    expect(Array.from(badge.children)).toEqual([encodingPart, statusPart]);
    expect(badge.getAttribute('data-scope')).toBe('encoding-badge');
    expect(badge.getAttribute('data-state')).toBe('matched');
    expect(badge.getAttribute('data-matched')).toBe('true');
    expect(badge.getAttribute('data-encoding')).toBe('gzip');
    expect(encodingPart.textContent).toBe('gzip');
    expect(statusPart.textContent).toBe('Negotiated');

    badge.setAttribute('header', 'br;q=0, gzip;q=0, identity;q=0');
    expect(badge.getAttribute('data-state')).toBe('none');
    expect(badge.getAttribute('data-matched')).toBe('false');
    expect(badge.hasAttribute('data-encoding')).toBe(false);
    expect(encodingPart.textContent).toBe('No match');
    expect(statusPart.textContent).toBe('406');

    // Idempotent registration & disconnected guard
    expect(registerMonokEncodingBadge()).toBe(false);
    badge.remove();
    badge.setAttribute('header', 'br');
    expect(badge.getAttribute('data-state')).toBe('none');
  });
});
