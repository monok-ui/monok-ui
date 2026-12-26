import { describe, expect, it } from 'vitest';
import {
  compareAppSemver,
  compareNativeSemver2,
  createHapticsService,
  createNativeBiometricService,
  createNativeBrightnessService,
  createNativeClipboardService,
  createNativeCryptoService,
  createNativeKeepAwakeService,
  createNativeOrientationService,
  createNativeScreenSecurityService,
  encodeNativeBase64UrlUtf8,
  escapeSafeCsvCell,
  formatNativeDurationMs,
  getNativeAccessibilitySnapshot,
  getNativeAppMetaSnapshot,
  getNativeBatterySnapshot,
  getNativeContrastReport,
  getNativeDeviceInfoSnapshot,
  getNativeDevicePowerThermalSnapshot,
  getNativeKeyboardInsetSnapshot,
  getNativeLocaleSnapshot,
  getNativeNetworkSnapshot,
  getNativePermissionStatus,
  isNativeServiceAvailable,
  maskPrivacyValue,
  openSafeExternalUrl,
  parseNativeRetryAfterSeconds,
  parseNativeJsonPointer,
  parseNativeCacheControlMaxAge,
  matchesNativeIfNoneMatch,
  isNativeSafeInlineMime,
  negotiateNativeLanguage,
  isNativeAllowedOrigin,
  isNativeStrictSafeCsp,
  parseNativeByteRange,
  getNativeNextLinkUrl,
  negotiateNativeEncoding,
  isNativeHstsPreloadEligible,
  mergeNativeVaryHeaders,
  isNativeRetryableHttpStatus,
  parseSafeDeepLink,
  parseStrictIsoDate,
  presentNativeActionSheet,
  presentNativeAlert,
  presentNativeDatePicker,
  presentNativeShare,
  sanitizeSafeFilename,
  serializeThemePayload,
  validateStorageEnvelope,
  type ActionSheetEvent,
  type ActionSheetRequest,
  type MonokRnNativeModuleInterface,
} from './index.js';

function createMockNativeBridge() {
  let listener: ((event: ActionSheetEvent) => void) | null = null;
  let lastRequest: ActionSheetRequest | null = null;
  const triggeredHaptics: string[] = [];

  const bridge: MonokRnNativeModuleInterface = {
    isAvailable: () => true,
    triggerHaptic(style) {
      triggeredHaptics.push(style);
      return true;
    },
    async presentActionSheet(request) {
      lastRequest = request;
      return true;
    },
    dismissActionSheet(presentationId) {
      listener?.({ type: 'willDismiss', presentationId, reason: 'programmatic' });
      listener?.({ type: 'didDismiss', presentationId, reason: 'programmatic' });
    },
    addListener(_eventName, cb) {
      listener = cb;
      return {
        remove() {
          listener = null;
        },
      };
    },
  };

  return {
    bridge,
    emit(event: ActionSheetEvent) {
      listener?.(event);
    },
    getLastRequest: () => lastRequest,
    triggeredHaptics,
  };
}

describe('@monok-ui/rn-native', () => {
  it('gracefully degrades without throwing when native bridge is absent', async () => {
    expect(isNativeServiceAvailable(null)).toBe(false);

    const haptics = createHapticsService(null);
    expect(haptics.available).toBe(false);
    expect(haptics.impactLight()).toBe(false);
    expect(haptics.notificationSuccess()).toBe(false);

    const events: ActionSheetEvent[] = [];
    let fallbackCalled = false;
    const handle = await presentNativeActionSheet(
      {
        presentationId: 'sheet-fallback-1',
        title: 'Export',
        items: [{ id: 'pdf', label: 'Save as PDF' }],
      },
      {
        bridge: null,
        onEvent: (event) => events.push(event),
        onFallback: () => {
          fallbackCalled = true;
        },
      }
    );

    expect(fallbackCalled).toBe(true);
    expect(handle.usedNative).toBe(false);
    expect(handle.selectItem('pdf')).toBe(true);
    expect(events.map((e) => e.type)).toEqual([
      'select',
      'requestClose',
      'willDismiss',
      'didDismiss',
    ]);
  });

  it('tracks 3-phase lifecycle tagged with presentationId and ignores foreign IDs', async () => {
    const mock = createMockNativeBridge();
    const events: ActionSheetEvent[] = [];

    const handle = await presentNativeActionSheet(
      {
        presentationId: 'sheet-native-1',
        title: 'Options',
        items: [
          { id: 'share', label: 'Share' },
          { id: 'delete', label: 'Delete', style: 'destructive' },
          { id: 'cancel', label: 'Cancel', style: 'cancel' },
        ],
        allowInteractiveDismiss: true,
      },
      {
        bridge: mock.bridge,
        onEvent: (event) => events.push(event),
      }
    );

    expect(handle.usedNative).toBe(true);
    // Foreign presentationId must be ignored
    mock.emit({ type: 'select', presentationId: 'sheet-other', itemId: 'share' });
    expect(events).toHaveLength(0);

    // Real 3-phase close lifecycle
    mock.emit({ type: 'requestClose', presentationId: 'sheet-native-1', reason: 'backdrop' });
    mock.emit({ type: 'willDismiss', presentationId: 'sheet-native-1', reason: 'backdrop' });
    mock.emit({ type: 'didDismiss', presentationId: 'sheet-native-1', reason: 'backdrop' });
    // After didDismiss, further events are ignored
    mock.emit({ type: 'select', presentationId: 'sheet-native-1', itemId: 'delete' });

    expect(events).toEqual([
      { type: 'requestClose', presentationId: 'sheet-native-1', reason: 'backdrop' },
      { type: 'willDismiss', presentationId: 'sheet-native-1', reason: 'backdrop' },
      { type: 'didDismiss', presentationId: 'sheet-native-1', reason: 'backdrop' },
    ]);
  });

  it('rejects interactive dismiss when allowInteractiveDismiss is false', async () => {
    const mock = createMockNativeBridge();
    const events: ActionSheetEvent[] = [];

    const handle = await presentNativeActionSheet(
      {
        presentationId: 'sheet-locked-1',
        title: 'Unsaved Changes',
        items: [{ id: 'discard', label: 'Discard', style: 'destructive' }],
        allowInteractiveDismiss: false,
      },
      {
        bridge: mock.bridge,
        onEvent: (event) => events.push(event),
      }
    );

    expect(handle.requestInteractiveDismiss()).toBe(false);
    expect(events).toEqual([
      { type: 'requestClose', presentationId: 'sheet-locked-1', reason: 'backdrop' },
    ]);

    // Explicit programmatic dismiss still works
    expect(handle.dismiss('programmatic')).toBe(true);
    expect(events.map((e) => e.type)).toEqual(['requestClose', 'willDismiss', 'didDismiss']);
  });

  it('serializes compact MonokNativeThemePayload into the bridge request', async () => {
    const mock = createMockNativeBridge();
    const theme = serializeThemePayload({
      mode: 'dark',
      canvas: '#0C1018',
      surface: '#171C28',
      actionBackground: '#0A5BD3',
      radiusCard: 24,
    });

    await presentNativeActionSheet(
      {
        presentationId: 'sheet-themed-1',
        title: 'Theme Test',
        items: [{ id: 'ok', label: 'Confirm' }],
        theme,
      },
      { bridge: mock.bridge }
    );

    const sent = mock.getLastRequest();
    expect(sent?.theme).toEqual({
      mode: 'dark',
      isDark: true,
      canvas: '#0C1018',
      surface: '#171C28',
      fgPrimary: '#F5F7FC',
      fgSecondary: '#A0A7B8',
      actionBackground: '#0A5BD3',
      actionForeground: '#FFFFFF',
      destructive: '#DC2626',
      radiusCard: 24,
    });

    const haptics = createHapticsService(mock.bridge);
    expect(haptics.available).toBe(true);
    expect(haptics.selection()).toBe(true);
    expect(mock.triggeredHaptics).toEqual(['selection']);
  });

  it('supports presentNativeAlert and presentNativeDatePicker with safe fallbacks', async () => {
    expect(
      await presentNativeAlert({ presentationId: 'a1', title: 'Confirm' }, { bridge: null })
    ).toEqual({ outcome: 'unavailable', usedNative: false });
    expect(
      await presentNativeDatePicker({ presentationId: 'd1', mode: 'time' }, { bridge: null })
    ).toEqual({ outcome: 'unavailable', usedNative: false });

    let capturedMode: string | undefined;
    const bridge: MonokRnNativeModuleInterface = {
      isAvailable: () => true,
      triggerHaptic: () => true,
      presentActionSheet: async () => true,
      dismissActionSheet: () => {},
      presentAlert: async () => 'confirmed',
      presentDatePicker: async (req) => {
        capturedMode = req.mode;
        return { outcome: 'selected', valueIso: '14:30' };
      },
    };

    expect(
      await presentNativeAlert({ presentationId: 'a2', title: 'Delete?' }, { bridge })
    ).toEqual({ outcome: 'confirmed', usedNative: true });
    expect(
      await presentNativeDatePicker(
        { presentationId: 'd2', mode: 'time', valueIso: '09:00' },
        { bridge }
      )
    ).toEqual({ outcome: 'selected', valueIso: '14:30', usedNative: true });
    expect(capturedMode).toBe('time');
  });

  it('validates Share URL schemes and degrades gracefully without throwing', async () => {
    expect(
      await presentNativeShare({ presentationId: 'sh-1', url: 'javascript:alert(1)' }, { bridge: null })
    ).toEqual({ outcome: 'invalid', usedNative: false });
    expect(
      await presentNativeShare({ presentationId: 'sh-2', url: 'https://monok.ui' }, { bridge: null })
    ).toEqual({ outcome: 'unavailable', usedNative: false });

    const bridge: MonokRnNativeModuleInterface = {
      isAvailable: () => true,
      triggerHaptic: () => true,
      presentActionSheet: async () => true,
      dismissActionSheet: () => {},
      presentShare: async () => 'shared',
    };
    expect(
      await presentNativeShare(
        { presentationId: 'sh-3', text: 'Monok UI', url: 'https://monok.ui' },
        { bridge }
      )
    ).toEqual({ outcome: 'shared', usedNative: true });
  });

  it('validates clipboard TTL/limits, defaults sensitive localOnly, and degrades safely', () => {
    const fallback = createNativeClipboardService(null);
    expect(fallback.available).toBe(false);
    expect(fallback.hasString()).toBe(false);
    expect(fallback.getString()).toBeNull();
    expect(fallback.clear()).toBe(false);
    expect(fallback.setString({ text: 'hello' })).toEqual({
      outcome: 'unavailable',
      byteLength: 5,
      usedNative: false,
    });
    expect(fallback.setString({ text: '' }).outcome).toBe('empty');
    expect(fallback.setString({ text: '123456', maxUtf8Bytes: 4 }).outcome).toBe('payload_too_large');
    expect(fallback.setString({ text: 'ok', expiresInSeconds: -10 }).outcome).toBe('invalid_expiration');
    expect(fallback.setString({ text: 'ok', expiresInSeconds: Number.NaN }).outcome).toBe('invalid_expiration');

    let capturedLocalOnly: boolean | undefined;
    let stored: string | null = null;
    const bridge: MonokRnNativeModuleInterface = {
      isAvailable: () => true,
      triggerHaptic: () => true,
      presentActionSheet: async () => true,
      dismissActionSheet: () => {},
      clipboardHasString: () => stored !== null && stored.length > 0,
      clipboardSetString(req) {
        capturedLocalOnly = req.localOnly;
        stored = req.text;
        return {
          outcome: 'ok',
          byteLength: req.text.length,
          sensitiveApplied: req.isSensitive,
          localOnlyApplied: req.localOnly,
          expirationApplied: req.expiresInSeconds !== undefined,
        };
      },
      clipboardGetString: () => stored,
      clipboardClear() {
        stored = null;
        return true;
      },
    };

    const clipboard = createNativeClipboardService(bridge);
    expect(clipboard.hasString()).toBe(false);
    const res = clipboard.setString({ text: 'otp-984210', isSensitive: true, expiresInSeconds: 60 });
    expect(res.outcome).toBe('ok');
    expect(res.usedNative).toBe(true);
    expect(res.localOnlyApplied).toBe(true);
    expect(capturedLocalOnly).toBe(true);
    expect(clipboard.hasString()).toBe(true);
    expect(clipboard.getString()).toBe('otp-984210');
    expect(clipboard.clear()).toBe(true);
    expect(clipboard.hasString()).toBe(false);
  });

  it('validates biometric reason and safe external HTTPS allowlist with anti-spoof guards', async () => {
    const bioFallback = createNativeBiometricService(null);
    expect(bioFallback.checkAvailability().reasonIfUnavailable).toBe('unavailable');
    expect(await bioFallback.authenticate({ reason: '   ' })).toMatchObject({
      success: false,
      outcome: 'invalid_request',
      shouldRetry: false,
      usedNative: false,
    });
    expect(await bioFallback.authenticate({ reason: 'Unlock settings' })).toMatchObject({
      success: false,
      outcome: 'unavailable',
      shouldRetry: false,
      usedNative: false,
    });

    expect(
      await openSafeExternalUrl({ url: 'https://evil-monok.ui', allowedDomains: ['*.monok.ui'] }, { bridge: null })
    ).toEqual({ outcome: 'blocked_host', usedNative: false });
    expect(
      await openSafeExternalUrl({ url: 'javascript:alert(1)' }, { bridge: null })
    ).toEqual({ outcome: 'blocked_scheme', usedNative: false });
    expect(
      await openSafeExternalUrl({ url: 'https://user:pass@monok.ui' }, { bridge: null })
    ).toEqual({ outcome: 'invalid_url', usedNative: false });

    const bridge: MonokRnNativeModuleInterface = {
      isAvailable: () => true,
      triggerHaptic: () => true,
      presentActionSheet: async () => true,
      dismissActionSheet: () => {},
      biometricCheckAvailability: () => ({ hasHardware: true, isEnrolled: true, biometricType: 'face_id' }),
      biometricAuthenticate: async (req) => ({
        presentationId: req.presentationId ?? 'biometric',
        success: true,
        outcome: 'authenticated',
        shouldRetry: false,
      }),
      openExternalUrl: async () => 'opened',
    };
    const bio = createNativeBiometricService(bridge);
    expect(bio.checkAvailability().biometricType).toBe('face_id');
    expect((await bio.authenticate({ reason: 'Confirm transfer' })).success).toBe(true);
    expect(
      await openSafeExternalUrl({ url: 'https://docs.monok.ui', allowedDomains: ['*.monok.ui'] }, { bridge })
    ).toEqual({ outcome: 'opened', usedNative: true });
  });

  it('reads native network snapshot and degrades gracefully when absent', () => {
    expect(getNativeNetworkSnapshot(null)).toEqual({
      reachability: 'online',
      transport: 'other',
      isExpensive: false,
      isConstrained: false,
      shouldDegradeMedia: false,
      usedNative: false,
    });

    const bridge: MonokRnNativeModuleInterface = {
      isAvailable: () => true,
      triggerHaptic: () => true,
      presentActionSheet: async () => true,
      dismissActionSheet: () => {},
      getNetworkSnapshot: () => ({
        reachability: 'online',
        transport: 'cellular',
        isExpensive: true,
        isConstrained: true,
        shouldDegradeMedia: false, // helper enforces recompute!
      }),
    };
    expect(getNativeNetworkSnapshot(bridge)).toEqual({
      reachability: 'online',
      transport: 'cellular',
      isExpensive: true,
      isConstrained: true,
      shouldDegradeMedia: true,
      usedNative: true,
    });
  });

  it('manages ref-counted keep-awake tag leases and degrades safely when absent', () => {
    const fallback = createNativeKeepAwakeService(null);
    expect(fallback.available).toBe(false);
    expect(fallback.activate('video')).toEqual({ isActive: false, activeTags: [], usedNative: false });
    expect(fallback.deactivate('video')).toEqual({ isActive: false, activeTags: [], usedNative: false });
    expect(fallback.releaseAll()).toEqual({ isActive: false, activeTags: [], usedNative: false });
    expect(fallback.snapshot()).toEqual({ isActive: false, activeTags: [], usedNative: false });

    const tags = new Set<string>();
    const snap = () => ({ isActive: tags.size > 0, activeTags: [...tags].sort() });
    const bridge: MonokRnNativeModuleInterface = {
      isAvailable: () => true,
      triggerHaptic: () => true,
      presentActionSheet: async () => true,
      dismissActionSheet: () => {},
      activateKeepAwake: (tag = 'default') => {
        tags.add(tag.trim() || 'default');
        return snap();
      },
      deactivateKeepAwake: (tag = 'default') => {
        tags.delete(tag.trim() || 'default');
        return snap();
      },
      releaseAllKeepAwake: () => {
        tags.clear();
        return snap();
      },
      getKeepAwakeSnapshot: () => snap(),
    };

    const awake = createNativeKeepAwakeService(bridge);
    expect(awake.activate('video')).toEqual({ isActive: true, activeTags: ['video'], usedNative: true });
    expect(awake.activate('qr')).toEqual({ isActive: true, activeTags: ['qr', 'video'], usedNative: true });
    expect(awake.deactivate('video')).toEqual({ isActive: true, activeTags: ['qr'], usedNative: true });
    expect(awake.releaseAll()).toEqual({ isActive: false, activeTags: [], usedNative: true });
  });

  it('locks and unlocks semantic screen orientation safely with preferenceOnly fallback', () => {
    const fallback = createNativeOrientationService(null);
    expect(fallback.setLock('landscape')).toEqual({
      lock: 'landscape',
      preferenceOnly: true,
      usedNative: false,
    });
    expect(fallback.unlock().lock).toBe('unlocked');

    let current: 'unlocked' | 'portrait' | 'landscape' = 'unlocked';
    const bridge: MonokRnNativeModuleInterface = {
      isAvailable: () => true,
      triggerHaptic: () => true,
      presentActionSheet: async () => true,
      dismissActionSheet: () => {},
      setOrientationLock: (lock) => {
        current = lock === 'portrait' ? 'portrait' : lock === 'landscape' ? 'landscape' : 'unlocked';
        return { lock, preferenceOnly: false };
      },
      unlockOrientation: () => {
        current = 'unlocked';
        return { lock: 'unlocked', preferenceOnly: false };
      },
      getOrientationSnapshot: () => ({ lock: current, preferenceOnly: false }),
    };

    const orient = createNativeOrientationService(bridge);
    expect(orient.setLock('portrait')).toEqual({
      lock: 'portrait',
      preferenceOnly: false,
      usedNative: true,
    });
    expect(orient.snapshot().lock).toBe('portrait');
    expect(orient.unlock().lock).toBe('unlocked');
  });

  it('derives graded fallback flags from device power/thermal telemetry', () => {
    expect(getNativeDevicePowerThermalSnapshot(null)).toEqual({
      isLowPowerMode: false,
      thermalLevel: 'nominal',
      shouldThrottleMotion: false,
      shouldDisableOpticalBlur: false,
      usedNative: false,
    });

    const bridge: MonokRnNativeModuleInterface = {
      isAvailable: () => true,
      triggerHaptic: () => true,
      presentActionSheet: async () => true,
      dismissActionSheet: () => {},
      getDevicePowerThermalSnapshot: () => ({
        isLowPowerMode: false,
        thermalLevel: 'serious',
        shouldThrottleMotion: false,
        shouldDisableOpticalBlur: false,
      }),
    };
    expect(getNativeDevicePowerThermalSnapshot(bridge)).toEqual({
      isLowPowerMode: false,
      thermalLevel: 'serious',
      shouldThrottleMotion: true,
      shouldDisableOpticalBlur: true,
      usedNative: true,
    });
  });

  it('clamps brightness overrides and restores original baseline safely', () => {
    const fallback = createNativeBrightnessService(null);
    expect(fallback.setLevel(Number.NaN).isOverridden).toBe(false);
    expect(fallback.setLevel(1).usedNative).toBe(false);

    let saved: number | null = null;
    let current = 0.4;
    const bridge: MonokRnNativeModuleInterface = {
      isAvailable: () => true,
      triggerHaptic: () => true,
      presentActionSheet: async () => true,
      dismissActionSheet: () => {},
      setBrightness: (lvl) => {
        if (saved === null) saved = current;
        current = lvl;
        return { currentLevel: current, savedLevel: saved, isOverridden: true };
      },
      restoreBrightness: () => {
        current = saved ?? current;
        saved = null;
        return { currentLevel: current, savedLevel: null, isOverridden: false };
      },
      getBrightnessSnapshot: () => ({ currentLevel: current, savedLevel: saved, isOverridden: saved !== null }),
    };

    const svc = createNativeBrightnessService(bridge);
    expect(svc.setLevel(1.5)).toEqual({ currentLevel: 1, savedLevel: 0.4, isOverridden: true, usedNative: true });
    expect(svc.setLevel(0.75)).toEqual({ currentLevel: 0.75, savedLevel: 0.4, isOverridden: true, usedNative: true });
    expect(svc.restore()).toEqual({ currentLevel: 0.4, savedLevel: null, isOverridden: false, usedNative: true });
  });

  it('reads native locale/RTL/24h snapshot with safe en-US fallback', () => {
    expect(getNativeLocaleSnapshot(null)).toEqual({
      languageTag: 'en-US',
      languageCode: 'en',
      regionCode: 'US',
      isRTL: false,
      uses24HourClock: false,
      currencyCode: 'USD',
      usedNative: false,
    });
    const bridge: MonokRnNativeModuleInterface = {
      isAvailable: () => true,
      triggerHaptic: () => true,
      presentActionSheet: async () => true,
      dismissActionSheet: () => {},
      getLocaleSnapshot: () => ({
        languageTag: 'ar-SA',
        languageCode: 'ar',
        regionCode: 'SA',
        isRTL: true,
        uses24HourClock: true,
        currencyCode: 'SAR',
      }),
    };
    expect(getNativeLocaleSnapshot(bridge).isRTL).toBe(true);
  });

  it('manages ref-counted screen security tag leases safely', () => {
    expect(createNativeScreenSecurityService(null).enable('otp').isProtected).toBe(false);
    const tags = new Set<string>();
    const snap = () => ({ isProtected: tags.size > 0, activeTags: [...tags].sort(), isScreenCaptured: false });
    const bridge: MonokRnNativeModuleInterface = {
      isAvailable: () => true,
      triggerHaptic: () => true,
      presentActionSheet: async () => true,
      dismissActionSheet: () => {},
      enableScreenSecurity: (tag = 'default') => { tags.add(tag); return snap(); },
      disableScreenSecurity: (tag = 'default') => { tags.delete(tag); return snap(); },
      releaseAllScreenSecurity: () => { tags.clear(); return snap(); },
      getScreenSecuritySnapshot: () => snap(),
    };
    const svc = createNativeScreenSecurityService(bridge);
    expect(svc.enable('otp').activeTags).toEqual(['otp']);
    expect(svc.enable('card').activeTags).toEqual(['card', 'otp']);
    expect(svc.disable('otp').isProtected).toBe(true);
    expect(svc.releaseAll().isProtected).toBe(false);
  });

  it('reads native app meta snapshot and compares semver with iOS/Android parity', () => {
    expect(compareAppSemver('v1.2.3', '1.2.3')).toBe(0);
    expect(compareAppSemver('1.2.0', '1.10.0')).toBe(-1);
    expect(compareAppSemver('2.0.0-beta.1', '1.9.9')).toBe(1);
    expect(getNativeAppMetaSnapshot(null)).toEqual({
      appVersion: '0.0.0',
      buildNumber: '0',
      bundleId: 'unknown',
      installChannel: 'unknown',
      isDebugBuild: false,
      usedNative: false,
    });
    const bridge: MonokRnNativeModuleInterface = {
      isAvailable: () => true,
      triggerHaptic: () => true,
      presentActionSheet: async () => true,
      dismissActionSheet: () => {},
      getAppMetaSnapshot: () => ({
        appVersion: '2.4.1',
        buildNumber: '402',
        bundleId: 'ui.monok.app',
        installChannel: 'testflight',
        isDebugBuild: false,
      }),
    };
    expect(getNativeAppMetaSnapshot(bridge)).toMatchObject({
      appVersion: '2.4.1',
      installChannel: 'testflight',
      usedNative: true,
    });
  });

  it('reads native battery snapshot and recomputes low-battery threshold safely', () => {
    expect(getNativeBatterySnapshot(null)).toEqual({
      levelPercent: null,
      state: 'unknown',
      isCharging: false,
      isLowBattery: false,
      usedNative: false,
    });
    const bridge: MonokRnNativeModuleInterface = {
      isAvailable: () => true,
      triggerHaptic: () => true,
      presentActionSheet: async () => true,
      dismissActionSheet: () => {},
      getBatterySnapshot: () => ({
        levelPercent: 14,
        state: 'unplugged',
        isCharging: false,
        isLowBattery: false, // helper enforces recompute!
      }),
    };
    expect(getNativeBatterySnapshot(bridge)).toMatchObject({
      levelPercent: 14,
      isLowBattery: true,
      usedNative: true,
    });
  });

  it('delegates crypto digest & CSPRNG safely and clamps byte counts', () => {
    expect(createNativeCryptoService(null).sha256Hex('hello')).toBeNull();
    let seenCount = 0;
    const bridge: MonokRnNativeModuleInterface = {
      isAvailable: () => true,
      triggerHaptic: () => true,
      presentActionSheet: async () => true,
      dismissActionSheet: () => {},
      cryptoSha256Hex: (s) => `sha:${s}`,
      cryptoRandomUuid: () => '00000000-0000-4000-8000-000000000001',
      cryptoRandomHexBytes: (c) => {
        seenCount = c;
        return 'aa'.repeat(c);
      },
    };
    const svc = createNativeCryptoService(bridge);
    expect(svc.sha256Hex('hello')).toBe('sha:hello');
    expect(svc.randomUuid()).toHaveLength(36);
    expect(svc.randomHexBytes(999)).toHaveLength(512);
    expect(seenCount).toBe(256);
    expect(svc.randomHexBytes(Number.NaN)).toBeNull();
  });

  it('reads native device info snapshot with safe unknown fallback', () => {
    expect(getNativeDeviceInfoSnapshot(null).formFactor).toBe('unknown');
    const bridge: MonokRnNativeModuleInterface = {
      isAvailable: () => true,
      triggerHaptic: () => true,
      presentActionSheet: async () => true,
      dismissActionSheet: () => {},
      getDeviceInfoSnapshot: () => ({
        brand: 'Apple',
        model: 'iPhone 17',
        osName: 'iOS',
        osVersion: '26.5.0',
        isEmulator: true,
        formFactor: 'phone',
      }),
    };
    expect(getNativeDeviceInfoSnapshot(bridge)).toMatchObject({
      brand: 'Apple',
      formFactor: 'phone',
      isEmulator: true,
      usedNative: true,
    });
  });

  it('reads native accessibility preferences and recomputes prefersLargeText safely', () => {
    expect(getNativeAccessibilitySnapshot(null).prefersLargeText).toBe(false);
    const bridge: MonokRnNativeModuleInterface = {
      isAvailable: () => true,
      triggerHaptic: () => true,
      presentActionSheet: async () => true,
      dismissActionSheet: () => {},
      getAccessibilitySnapshot: () => ({
        screenReaderEnabled: true,
        reduceMotionEnabled: true,
        boldTextEnabled: false,
        fontScale: 1.45,
        prefersLargeText: false, // helper enforces recompute!
      }),
    };
    expect(getNativeAccessibilitySnapshot(bridge)).toMatchObject({
      screenReaderEnabled: true,
      reduceMotionEnabled: true,
      prefersLargeText: true,
      usedNative: true,
    });
  });

  it('reads native keyboard inset snapshot with finite height and duration clamping', () => {
    expect(getNativeKeyboardInsetSnapshot(null)).toEqual({
      isVisible: false,
      heightPx: 0,
      animationDurationMs: 250,
      usedNative: false,
    });
    const bridge: MonokRnNativeModuleInterface = {
      isAvailable: () => true,
      triggerHaptic: () => true,
      presentActionSheet: async () => true,
      dismissActionSheet: () => {},
      getKeyboardInsetSnapshot: () => ({
        isVisible: false, // helper enforces recompute from heightPx!
        heightPx: 320,
        animationDurationMs: 1800,
      }),
    };
    expect(getNativeKeyboardInsetSnapshot(bridge)).toEqual({
      isVisible: true,
      heightPx: 320,
      animationDurationMs: 1000,
      usedNative: true,
    });
    const badBridge: MonokRnNativeModuleInterface = {
      ...bridge,
      getKeyboardInsetSnapshot: () => ({
        isVisible: true,
        heightPx: Number.NaN,
        animationDurationMs: -10,
      }),
    };
    expect(getNativeKeyboardInsetSnapshot(badBridge)).toEqual({
      isVisible: false,
      heightPx: 0,
      animationDurationMs: 0,
      usedNative: true,
    });
  });

  it('reads permission status safely without prompting and recomputes action flags', () => {
    expect(getNativePermissionStatus('camera', null)).toEqual({
      capability: 'camera',
      state: 'unavailable',
      canRequestPrompt: false,
      shouldOpenSettings: false,
      usedNative: false,
    });
    const bridge: MonokRnNativeModuleInterface = {
      isAvailable: () => true,
      triggerHaptic: () => true,
      presentActionSheet: async () => true,
      dismissActionSheet: () => {},
      getPermissionStatus: (capability) => ({
        capability,
        state: capability === 'notifications' ? 'denied' : 'not_determined',
        canRequestPrompt: false,
        shouldOpenSettings: false,
      }),
    };
    expect(getNativePermissionStatus('notifications', bridge)).toMatchObject({
      state: 'denied',
      canRequestPrompt: false,
      shouldOpenSettings: true,
      usedNative: true,
    });
    expect(getNativePermissionStatus('camera', bridge)).toMatchObject({
      state: 'not_determined',
      canRequestPrompt: true,
      shouldOpenSettings: false,
      usedNative: true,
    });
  });

  it('parses safe deep links and blocks traversal, credentials, and unsafe schemes', () => {
    const ok = parseSafeDeepLink('monok://app/settings/security?tab=keys', ['monok', 'https'], null);
    expect(ok).toMatchObject({
      isValid: true,
      scheme: 'monok',
      host: 'app',
      path: '/settings/security',
      query: { tab: 'keys' },
      usedNative: false,
    });
    expect(parseSafeDeepLink('javascript:alert(1)', ['monok', 'https'], null).rejectionReason).toBe('blocked_scheme');
    expect(parseSafeDeepLink('https://monok.ui/a/../b', ['monok', 'https'], null).rejectionReason).toBe('path_traversal');
    expect(parseSafeDeepLink('https://user:pw@monok.ui/a', ['monok', 'https'], null).rejectionReason).toBe('credentials_blocked');
  });

  it('validates storage key charset, UTF-8 byte ceiling, and TTL expiration', () => {
    expect(
      validateStorageEnvelope('auth.token:v1', '{"ok":true}', {
        expiresAtEpochMs: 2000,
        nowEpochMs: 1000,
        bridge: null,
      })
    ).toMatchObject({ isValid: true, isExpired: false, usedNative: false });
    expect(validateStorageEnvelope('bad/key!', 'hi', { bridge: null }).rejectionReason).toBe('invalid_key');
    expect(validateStorageEnvelope('big', '123456', { maxUtf8Bytes: 4, bridge: null }).rejectionReason).toBe(
      'payload_too_large'
    );
    expect(
      validateStorageEnvelope('ttl', 'v', { expiresAtEpochMs: 1000, nowEpochMs: 1500, bridge: null })
    ).toMatchObject({ isValid: false, isExpired: true, rejectionReason: 'expired' });
  });

  it('computes exact WCAG 2.1 contrast ratios (0.04045 threshold) matching native core', () => {
    expect(getNativeContrastReport('#000000', '#FFFFFF', null)).toEqual({
      ratio: 21,
      meetsAA: true,
      meetsAALarge: true,
      meetsAAA: true,
      usedNative: false,
    });
    expect(getNativeContrastReport('#999999', '#AAAAAA', null)?.meetsAA).toBe(false);
    expect(getNativeContrastReport('#bad', '#FFFFFF', null)?.meetsAA).toBe(false);
    expect(getNativeContrastReport('not-a-color', '#FFFFFF', null)).toBeNull();
    expect(getNativeContrastReport('12345z', '#FFFFFF', null)).toBeNull();
  });

  it('validates strict Gregorian ISO dates without calendar rollover (#30 milestone)', () => {
    expect(parseStrictIsoDate('2024-02-29', null)).toMatchObject({ isValid: true, day: 29, usedNative: false });
    expect(parseStrictIsoDate('2026-02-29', null).isValid).toBe(false);
    expect(parseStrictIsoDate('2026-02-31', null).isValid).toBe(false);
    expect(parseStrictIsoDate('2026-12-26', null)).toMatchObject({ isValid: true, year: 2026, month: 12, day: 26 });
  });

  it('masks last4, email, and secret tokens consistently with MonokPrivacyMaskService', () => {
    expect(maskPrivacyValue('last4', '4242424242421234', null)).toBe('•••• 1234');
    expect(maskPrivacyValue('email', 'alice@monok.ui', null)).toBe('a***@monok.ui');
    expect(maskPrivacyValue('secret', 'sk_live_abcdefgh1234', null)).toBe('sk_••••1234');
    expect(maskPrivacyValue('secret', 'short', null)).toBe('•••••');
  });

  it('sanitizes cross-OS filenames and blocks Windows reserved device names', () => {
    expect(sanitizeSafeFilename('report:2026/Q4?.pdf', 'export', null)).toBe('report2026Q4.pdf');
    expect(sanitizeSafeFilename('CON.txt', 'export', null)).toBe('_CON.txt');
    expect(sanitizeSafeFilename('   ...  ', 'export', null)).toBe('export');
  });

  it('escapes RFC 4180 CSV cells and neutralizes OWASP formula prefixes incl. full-width Unicode', () => {
    expect(escapeSafeCsvCell('plain', true, null)).toBe('plain');
    expect(escapeSafeCsvCell('a,b"c', true, null)).toBe('"a,b""c"');
    expect(escapeSafeCsvCell('=SUM(A1:A2)', true, null)).toBe('"\'=SUM(A1:A2)"');
    expect(escapeSafeCsvCell('\t=cmd', true, null)).toBe('"\'\t=cmd"');
    expect(escapeSafeCsvCell('\uFF1D1+1', true, null)).toBe('"\'\uFF1D1+1"');
    expect(escapeSafeCsvCell('=1+1', false, null)).toBe('=1+1');
  });

  it('formats humanized millisecond durations identically to MonokDurationService (#34)', () => {
    expect(formatNativeDurationMs(0, 2, true, null)).toBe('0ms');
    expect(formatNativeDurationMs(420, 2, true, null)).toBe('420ms');
    expect(formatNativeDurationMs(3_661_000, 2, true, null)).toBe('1h 1m');
    expect(formatNativeDurationMs(3_661_000, 3, true, null)).toBe('1h 1m 1s');
    expect(formatNativeDurationMs(3_661_000, 2, false, null)).toBe('1 hr 1 min');
    expect(formatNativeDurationMs(Number.NaN, 2, true, null)).toBe('0ms');
  });

  it('compares SemVer 2.0.0 prerelease precedence identically to MonokSemverService (#35)', () => {
    expect(compareNativeSemver2('1.0.0-alpha', '1.0.0', null)).toBe(-1);
    expect(compareNativeSemver2('1.0.0-alpha.2', '1.0.0-alpha.10', null)).toBe(-1);
    expect(compareNativeSemver2('1.0.0-1', '1.0.0-alpha', null)).toBe(-1);
    expect(compareNativeSemver2('1.0.0+build.1', '1.0.0+build.2', null)).toBe(0);
    expect(compareNativeSemver2('bad', '1.0.0', null)).toBeNull();
    expect(compareNativeSemver2('1.2.3-', '1.2.3', null)).toBeNull();
    expect(compareNativeSemver2('1.2.3+', '1.2.3', null)).toBeNull();
  });

  it('parses and clamps RFC 9110 Retry-After delta-seconds identically to MonokRetryAfterService (#36)', () => {
    expect(parseNativeRetryAfterSeconds('120', 86_400, null)).toBe(120);
    expect(parseNativeRetryAfterSeconds('  0 ', 86_400, null)).toBe(0);
    expect(parseNativeRetryAfterSeconds('999999', 300, null)).toBe(300);
    expect(parseNativeRetryAfterSeconds('-5', 86_400, null)).toBeNull();
    expect(parseNativeRetryAfterSeconds('12s', 86_400, null)).toBeNull();
  });

  it('parses RFC 6901 JSON Pointers and rejects prototype-pollution keys (#37)', () => {
    expect(parseNativeJsonPointer('/a~1b/~01', null)).toEqual(['a/b', '~1']);
    expect(parseNativeJsonPointer('/__proto__/x', null)).toBeNull();
    expect(parseNativeJsonPointer('/constructor/prototype', null)).toBeNull();
    expect(parseNativeJsonPointer('bad', null)).toBeNull();
  });

  it('encodes RFC 4648 Base64URL UTF-8 identically to MonokBase64UrlService (#38)', () => {
    const out = encodeNativeBase64UrlUtf8('Hello, 世界! 👋', null);
    expect(out).toBe('SGVsbG8sIOS4lueVjCEg8J-Riw');
    expect(out).not.toMatch(/[=+/]/);
  });

  it('validates HTTP headers and parses Cache-Control max-age identically to MonokHttpHeaderService (#39)', () => {
    expect(parseNativeCacheControlMaxAge('public, max-age=300', null)).toBe(300);
    expect(parseNativeCacheControlMaxAge('private, no-store, max-age=60', null)).toBeNull();
    expect(parseNativeCacheControlMaxAge('max-age=60\r\nX-Evil: 1', null)).toBeNull();
    expect(parseNativeCacheControlMaxAge('max-age=-5', null)).toBeNull();
  });

  it('matches RFC 9110 ETags and If-None-Match headers identically to MonokETagService (#40)', () => {
    expect(matchesNativeIfNoneMatch('"x", W/"v1"', '"v1"', null)).toBe(true);
    expect(matchesNativeIfNoneMatch('*', '"v1"', null)).toBe(true);
    expect(matchesNativeIfNoneMatch('"x", "y"', '"v1"', null)).toBe(false);
    expect(matchesNativeIfNoneMatch('w/"v1"', '"v1"', null)).toBe(false);
  });

  it('guards active-content MIME types identically to MonokMimeService (#41)', () => {
    expect(isNativeSafeInlineMime('Application/JSON; charset="UTF-8"', null)).toBe(true);
    expect(isNativeSafeInlineMime('image/png', null)).toBe(true);
    expect(isNativeSafeInlineMime('text/html; charset=utf-8', null)).toBe(false);
    expect(isNativeSafeInlineMime('image/svg+xml', null)).toBe(false);
    expect(isNativeSafeInlineMime('application/xhtml+xml', null)).toBe(false);
    expect(isNativeSafeInlineMime('not-a-mime', null)).toBe(false);
    expect(isNativeSafeInlineMime('bad/type/extra', null)).toBe(false);
  });

  it('negotiates RFC 9110 Accept-Language identically to MonokAcceptLanguageService (#42)', () => {
    expect(negotiateNativeLanguage('zh-CN,zh;q=0.9,en;q=0.8', ['en', 'zh-Hans'], undefined, null)).toBe('zh-Hans');
    expect(negotiateNativeLanguage('en;q=0, *;q=0.5', ['en', 'ar'], undefined, null)).toBe('ar');
    expect(negotiateNativeLanguage('en;q=0, *;q=0', ['en'], undefined, null)).toBeNull();
    expect(negotiateNativeLanguage('bad;q=1.5, de;q=0.4', ['en', 'de'], undefined, null)).toBe('de');
    expect(negotiateNativeLanguage('ja-JP', ['en', 'fr'], 'en', null)).toBe('en');
  });

  it('matches exact W3C Origin triples and blocks prefix spoofs identically to MonokOriginService (#43)', () => {
    expect(isNativeAllowedOrigin('https://app.example.com:443', ['https://app.example.com'], null)).toBe(true);
    expect(isNativeAllowedOrigin('HTTPS://APP.EXAMPLE.COM', ['https://app.example.com'], null)).toBe(true);
    expect(isNativeAllowedOrigin('https://app.example.com.evil.test', ['https://app.example.com'], null)).toBe(false);
    expect(isNativeAllowedOrigin('null', ['https://app.example.com'], null)).toBe(false);
    expect(isNativeAllowedOrigin('https://user:pass@app.example.com', ['https://app.example.com'], null)).toBe(false);
    expect(isNativeAllowedOrigin('https://app.example.com/path', ['https://app.example.com'], null)).toBe(false);
  });

  it('audits W3C CSP Level 3 headers identically to MonokCspPolicyService (#44)', () => {
    expect(isNativeStrictSafeCsp("default-src 'self'; script-src 'nonce-abc123' 'strict-dynamic'", null)).toBe(true);
    expect(isNativeStrictSafeCsp("default-src 'self'; script-src 'unsafe-inline'", null)).toBe(false);
    expect(isNativeStrictSafeCsp("default-src 'self'; script-src data:", null)).toBe(false);
    expect(isNativeStrictSafeCsp("default-src 'self'; default-src 'none'", null)).toBe(false);
    expect(isNativeStrictSafeCsp("script-src 'self'", null)).toBe(false);
    expect(isNativeStrictSafeCsp("default-src 'self'\r\nX-Evil: 1", null)).toBe(false);
  });

  it('parses RFC 9110 single byte-ranges identically to MonokRangeHeaderService (#45)', () => {
    expect(parseNativeByteRange('bytes=0-99', 1000, null)?.contentRange).toBe('bytes 0-99/1000');
    expect(parseNativeByteRange('bytes=900-', 1000, null)?.contentRange).toBe('bytes 900-999/1000');
    expect(parseNativeByteRange('bytes=-250', 1000, null)?.contentRange).toBe('bytes 750-999/1000');
    expect(parseNativeByteRange('bytes=0-5000', 1000, null)?.end).toBe(999);
    expect(parseNativeByteRange('bytes=500-100', 1000, null)).toBeNull();
    expect(parseNativeByteRange('bytes=1000-1200', 1000, null)).toBeNull();
    expect(parseNativeByteRange('items=0-5', 1000, null)).toBeNull();
  });

  it('extracts RFC 8288 Link rel=next identically to MonokLinkHeaderService (#46)', () => {
    const hdr = '<https://api.example.com/items?page=2>; rel="next"; title="Page 2, Next", <https://api.example.com/items?page=5>; rel="last"';
    expect(getNativeNextLinkUrl(hdr, null)).toBe('https://api.example.com/items?page=2');
    expect(getNativeNextLinkUrl('<javascript:alert(1)>; rel="next"', null)).toBeNull();
    expect(getNativeNextLinkUrl('<https://a.test>; rel="next"\r\nX-Evil: 1', null)).toBeNull();
  });

  it('negotiates RFC 9110 Accept-Encoding identically to MonokEncodingService (#47)', () => {
    expect(negotiateNativeEncoding('gzip;q=0.8, br;q=1.0', ['gzip', 'br', 'identity'], null)).toBe('br');
    expect(negotiateNativeEncoding('br;q=0, gzip;q=0.5', ['br', 'gzip', 'identity'], null)).toBe('gzip');
    expect(negotiateNativeEncoding('*;q=0', ['br', 'gzip', 'identity'], null)).toBeNull();
    expect(negotiateNativeEncoding('', ['br', 'gzip', 'identity'], null)).toBe('identity');
    expect(negotiateNativeEncoding('br\r\nX-Evil: 1', ['br', 'identity'], null)).toBeNull();
  });

  it('checks RFC 6797 HSTS preload eligibility identically to MonokHstsService (#48)', () => {
    expect(isNativeHstsPreloadEligible('max-age=31536000; includeSubDomains; preload', null)).toBe(true);
    expect(isNativeHstsPreloadEligible('max-age="63072000"; includeSubDomains; preload', null)).toBe(true);
    expect(isNativeHstsPreloadEligible('max-age=3600; includeSubDomains; preload', null)).toBe(false);
    expect(isNativeHstsPreloadEligible('max-age=31536000; max-age=100; includeSubDomains; preload', null)).toBe(false);
    expect(isNativeHstsPreloadEligible('max-age=31536000\r\nX-Evil: 1', null)).toBe(false);
  });

  it('merges RFC 9110 Vary headers identically to MonokVaryService (#49)', () => {
    expect(mergeNativeVaryHeaders('Accept-Encoding, Origin', 'origin, Accept-Language', null)).toBe(
      'accept-encoding, origin, accept-language',
    );
    expect(mergeNativeVaryHeaders('Origin', '*', null)).toBe('*');
    expect(mergeNativeVaryHeaders('Origin\r\nX-Evil: 1', 'Accept', null)).toBeNull();
  });

  it('checks retryable RFC 9110 HTTP status codes identically to MonokHttpStatusService (#50)', () => {
    expect(isNativeRetryableHttpStatus(429, null)).toBe(true);
    expect(isNativeRetryableHttpStatus(503, null)).toBe(true);
    expect(isNativeRetryableHttpStatus(404, null)).toBe(false);
    expect(isNativeRetryableHttpStatus(99, null)).toBe(false);
  });
});
