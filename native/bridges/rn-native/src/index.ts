export type HapticStyle =
  | 'impactLight'
  | 'impactMedium'
  | 'selection'
  | 'notificationSuccess'
  | 'notificationWarning'
  | 'notificationError';

export type ActionSheetItemStyle = 'default' | 'cancel' | 'destructive';

export type ActionSheetDismissReason =
  | 'item_select'
  | 'cancel'
  | 'backdrop'
  | 'programmatic';

export interface MonokNativeThemePayload {
  mode: 'light' | 'dark';
  isDark: boolean;
  canvas: string;
  surface: string;
  fgPrimary: string;
  fgSecondary: string;
  actionBackground: string;
  actionForeground: string;
  destructive: string;
  radiusCard: number;
}

export interface ActionSheetItem {
  id: string;
  label: string;
  style?: ActionSheetItemStyle;
  disabled?: boolean;
}

export interface ActionSheetAnchor {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface ActionSheetRequest {
  presentationId: string;
  title?: string;
  message?: string;
  items: ActionSheetItem[];
  allowInteractiveDismiss?: boolean;
  theme?: MonokNativeThemePayload;
  anchor?: ActionSheetAnchor;
}

export type ActionSheetEvent =
  | { type: 'requestClose'; presentationId: string; reason: ActionSheetDismissReason }
  | { type: 'willDismiss'; presentationId: string; reason: ActionSheetDismissReason }
  | { type: 'didDismiss'; presentationId: string; reason: ActionSheetDismissReason }
  | { type: 'select'; presentationId: string; itemId: string };

export interface HapticsAdapter {
  readonly available: boolean;
  trigger(style: HapticStyle): boolean;
  impactLight(): boolean;
  impactMedium(): boolean;
  selection(): boolean;
  notificationSuccess(): boolean;
  notificationWarning(): boolean;
  notificationError(): boolean;
}

export interface NativeEventSubscription {
  remove(): void;
}

export interface AlertRequest {
  presentationId: string;
  title: string;
  message?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  theme?: MonokNativeThemePayload;
}

export type AlertOutcome = 'confirmed' | 'cancelled' | 'unavailable';

export type DatePickerMode = 'date' | 'time' | 'datetime';

export interface DatePickerRequest {
  presentationId: string;
  mode?: DatePickerMode;
  valueIso?: string;
  minIso?: string;
  maxIso?: string;
  title?: string;
  theme?: MonokNativeThemePayload;
}

export interface DatePickerResult {
  outcome: 'selected' | 'cancelled' | 'unavailable';
  valueIso?: string;
}

export interface ShareRequest {
  presentationId: string;
  title?: string;
  text?: string;
  url?: string;
  anchor?: ActionSheetAnchor;
}

export type ShareOutcome = 'shared' | 'dismissed' | 'invalid' | 'unavailable';

export type ClipboardOutcome =
  | 'ok'
  | 'empty'
  | 'payload_too_large'
  | 'invalid_expiration'
  | 'unavailable';

export interface ClipboardWriteRequest {
  presentationId?: string;
  text: string;
  /** Masks Android 13+ floating preview (`EXTRA_IS_SENSITIVE`) and defaults iOS `localOnly: true`. */
  isSensitive?: boolean;
  /** Skips iCloud Universal Clipboard sync when `true`. */
  localOnly?: boolean;
  /** Positive expiration TTL in seconds (max 7 days / 604800s). */
  expiresInSeconds?: number;
  maxUtf8Bytes?: number;
  label?: string;
}

export interface ClipboardWriteResult {
  outcome: ClipboardOutcome;
  byteLength: number;
  sensitiveApplied?: boolean;
  localOnlyApplied?: boolean;
  expirationApplied?: boolean;
}

export type BiometricOutcome =
  | 'authenticated'
  | 'user_cancel'
  | 'user_fallback'
  | 'lockout'
  | 'lockout_permanent'
  | 'not_enrolled'
  | 'no_hardware'
  | 'passcode_not_set'
  | 'invalid_request'
  | 'unavailable';

export interface BiometricAvailability {
  hasHardware: boolean;
  isEnrolled: boolean;
  biometricType?: 'none' | 'touch_id' | 'face_id' | 'optic_id' | 'unknown';
  reasonIfUnavailable?: BiometricOutcome | null;
}

export interface BiometricAuthRequest {
  presentationId?: string;
  reason: string;
  fallbackLabel?: string;
  cancelLabel?: string;
  allowDeviceFallback?: boolean;
}

export interface BiometricAuthResult {
  presentationId: string;
  success: boolean;
  outcome: BiometricOutcome;
  shouldRetry: false;
}

export type LinkingOutcome =
  | 'opened'
  | 'blocked_scheme'
  | 'blocked_host'
  | 'invalid_url'
  | 'unavailable';

export interface OpenExternalUrlRequest {
  url: string;
  allowedDomains?: string[];
  allowHttp?: boolean;
  allowMailtoTel?: boolean;
}

export type NetworkTransport = 'wifi' | 'cellular' | 'ethernet' | 'other' | 'none';
export type NetworkReachability = 'online' | 'unvalidated' | 'offline';

export interface NetworkSnapshot {
  reachability: NetworkReachability;
  transport: NetworkTransport;
  isExpensive: boolean;
  isConstrained: boolean;
  shouldDegradeMedia: boolean;
}

export interface KeepAwakeSnapshot {
  isActive: boolean;
  activeTags: string[];
}

export type OrientationLock =
  | 'unlocked'
  | 'portrait'
  | 'portrait_upside_down'
  | 'landscape'
  | 'landscape_left'
  | 'landscape_right'
  | 'all';

export interface OrientationSnapshot {
  lock: OrientationLock;
  preferenceOnly: boolean;
}

export type DeviceThermalLevel = 'nominal' | 'fair' | 'serious' | 'critical';

export interface DevicePowerThermalSnapshot {
  isLowPowerMode: boolean;
  thermalLevel: DeviceThermalLevel;
  shouldThrottleMotion: boolean;
  shouldDisableOpticalBlur: boolean;
}

export interface BrightnessSnapshot {
  currentLevel: number | null;
  savedLevel: number | null;
  isOverridden: boolean;
}

export interface LocaleSnapshot {
  languageTag: string;
  languageCode: string;
  regionCode: string | null;
  isRTL: boolean;
  uses24HourClock: boolean;
  currencyCode: string | null;
}

export interface ScreenSecuritySnapshot {
  isProtected: boolean;
  activeTags: string[];
  isScreenCaptured: boolean;
}

export type AppInstallChannel =
  | 'debug'
  | 'testflight'
  | 'appstore'
  | 'play'
  | 'sideload'
  | 'unknown';

export interface AppMetaSnapshot {
  appVersion: string;
  buildNumber: string;
  bundleId: string;
  installChannel: AppInstallChannel;
  isDebugBuild: boolean;
}

export type BatteryChargeState = 'unknown' | 'unplugged' | 'charging' | 'full';

export interface BatterySnapshot {
  levelPercent: number | null;
  state: BatteryChargeState;
  isCharging: boolean;
  isLowBattery: boolean;
}

export type DeviceFormFactor = 'phone' | 'tablet' | 'desktop' | 'tv' | 'unknown';

export interface DeviceInfoSnapshot {
  brand: string;
  model: string;
  osName: string;
  osVersion: string;
  isEmulator: boolean;
  formFactor: DeviceFormFactor;
}

export interface AccessibilityPreferencesSnapshot {
  screenReaderEnabled: boolean;
  reduceMotionEnabled: boolean;
  boldTextEnabled: boolean;
  fontScale: number;
  prefersLargeText: boolean;
}

export interface KeyboardInsetSnapshot {
  isVisible: boolean;
  heightPx: number;
  animationDurationMs: number;
}

export type PermissionCapability =
  | 'camera'
  | 'photos'
  | 'microphone'
  | 'location'
  | 'notifications'
  | 'contacts';

export type PermissionState =
  | 'granted'
  | 'denied'
  | 'not_determined'
  | 'restricted'
  | 'limited'
  | 'unavailable';

export interface PermissionStatusSnapshot {
  capability: PermissionCapability;
  state: PermissionState;
  canRequestPrompt: boolean;
  shouldOpenSettings: boolean;
}

export interface ParsedDeepLink {
  isValid: boolean;
  scheme: string;
  host: string;
  path: string;
  query: Record<string, string>;
  rejectionReason: string | null;
}

export interface StorageEnvelopeCheck {
  isValid: boolean;
  key: string;
  byteLength: number;
  isExpired: boolean;
  rejectionReason: string | null;
}

export interface ContrastReport {
  ratio: number;
  meetsAA: boolean;
  meetsAALarge: boolean;
  meetsAAA: boolean;
}

export interface ParsedIsoDate {
  isValid: boolean;
  year: number;
  month: number;
  day: number;
  canonical: string | null;
}

export interface MonokRnNativeModuleInterface {
  isAvailable(): boolean;
  triggerHaptic(style: HapticStyle): boolean;
  presentActionSheet(request: ActionSheetRequest): Promise<boolean>;
  dismissActionSheet(presentationId: string): void;
  presentAlert?(request: AlertRequest): Promise<AlertOutcome>;
  presentDatePicker?(request: DatePickerRequest): Promise<DatePickerResult>;
  presentShare?(request: ShareRequest): Promise<ShareOutcome>;
  clipboardHasString?(): boolean;
  clipboardSetString?(request: ClipboardWriteRequest): ClipboardWriteResult;
  clipboardGetString?(): string | null;
  clipboardClear?(): boolean;
  biometricCheckAvailability?(allowDeviceFallback?: boolean): BiometricAvailability;
  biometricAuthenticate?(request: BiometricAuthRequest): Promise<BiometricAuthResult>;
  openExternalUrl?(request: OpenExternalUrlRequest): Promise<LinkingOutcome>;
  getNetworkSnapshot?(): NetworkSnapshot;
  activateKeepAwake?(tag?: string): KeepAwakeSnapshot;
  deactivateKeepAwake?(tag?: string): KeepAwakeSnapshot;
  releaseAllKeepAwake?(): KeepAwakeSnapshot;
  getKeepAwakeSnapshot?(): KeepAwakeSnapshot;
  setOrientationLock?(lock: OrientationLock): OrientationSnapshot;
  unlockOrientation?(): OrientationSnapshot;
  getOrientationSnapshot?(): OrientationSnapshot;
  getDevicePowerThermalSnapshot?(): DevicePowerThermalSnapshot;
  setBrightness?(level: number): BrightnessSnapshot;
  restoreBrightness?(): BrightnessSnapshot;
  getBrightnessSnapshot?(): BrightnessSnapshot;
  getLocaleSnapshot?(): LocaleSnapshot;
  enableScreenSecurity?(tag?: string): ScreenSecuritySnapshot;
  disableScreenSecurity?(tag?: string): ScreenSecuritySnapshot;
  releaseAllScreenSecurity?(): ScreenSecuritySnapshot;
  getScreenSecuritySnapshot?(): ScreenSecuritySnapshot;
  getAppMetaSnapshot?(): AppMetaSnapshot;
  getBatterySnapshot?(): BatterySnapshot;
  cryptoSha256Hex?(input: string): string;
  cryptoRandomUuid?(): string;
  cryptoRandomHexBytes?(count: number): string;
  getDeviceInfoSnapshot?(): DeviceInfoSnapshot;
  getAccessibilitySnapshot?(): AccessibilityPreferencesSnapshot;
  getKeyboardInsetSnapshot?(): KeyboardInsetSnapshot;
  getPermissionStatus?(capability: PermissionCapability): PermissionStatusSnapshot;
  parseDeepLink?(rawUrl: string, allowedSchemes?: string[]): ParsedDeepLink;
  validateStorageEnvelope?(
    key: string,
    payload: string,
    expiresAtEpochMs?: number,
    maxUtf8Bytes?: number
  ): StorageEnvelopeCheck;
  computeContrastRatio?(fgHex: string, bgHex: string): ContrastReport | null;
  parseIsoDate?(raw: string): ParsedIsoDate;
  maskPrivacyValue?(kind: 'last4' | 'email' | 'secret', raw: string): string;
  sanitizeFilename?(raw: string, fallback?: string): string;
  escapeCsvCell?(raw: string, neutralizeFormulas?: boolean): string;
  formatDurationMs?(valueMs: number, maxUnits?: number, compact?: boolean): string;
  compareSemver2?(lhs: string, rhs: string): -1 | 0 | 1 | null;
  parseRetryAfterSeconds?(raw: string, maxSeconds?: number): number | null;
  parseJsonPointer?(pointer: string): string[] | null;
  encodeBase64UrlUtf8?(raw: string): string;
  parseCacheControlMaxAge?(headerValue: string): number | null;
  matchesIfNoneMatch?(header: string, currentETag: string): boolean;
  isSafeInlineMime?(raw: string): boolean;
  negotiateLanguage?(header: string, supported: string[], fallback?: string): string | null;
  isAllowedOrigin?(candidate: string, allowlist: string[]): boolean;
  isStrictSafeCsp?(header: string): boolean;
  parseByteRange?(header: string, totalLength: number): { start: number; end: number; length: number; contentRange: string } | null;
  getNextLinkUrl?(header: string): string | null;
  negotiateEncoding?(header: string, supported: string[]): string | null;
  isHstsPreloadEligible?(header: string): boolean;
  mergeVaryHeaders?(first: string, second: string): string | null;
  isRetryableHttpStatus?(code: number): boolean;
  addListener?(
    eventName: 'onActionSheetEvent',
    listener: (event: ActionSheetEvent) => void
  ): NativeEventSubscription;
}

export interface ActionSheetHandle {
  readonly presentationId: string;
  readonly usedNative: boolean;
  /** Attempts interactive dismiss; returns `false` if blocked by `allowInteractiveDismiss: false`. */
  requestInteractiveDismiss(): boolean;
  /** Selects an item programmatically or from a fallback sheet UI. */
  selectItem(itemId: string): boolean;
  /** Explicitly approves closing the active presentation across the 3-phase lifecycle. */
  dismiss(reason?: ActionSheetDismissReason): boolean;
}

export interface PresentActionSheetOptions {
  bridge?: MonokRnNativeModuleInterface | null;
  onEvent?: (event: ActionSheetEvent) => void;
  onFallback?: (request: ActionSheetRequest, handle: ActionSheetHandle) => void;
}

const DEFAULT_FALLBACK_DISMISS_REASON: ActionSheetDismissReason = 'programmatic';

let registeredBridge: MonokRnNativeModuleInterface | null = null;
let lastPresentationSeq = 0;

/**
 * Registers or clears the resolved Expo Native Module at app bootstrap.
 * Zero top-level `window`/`document` reads or dynamic require side effects.
 */
export function registerNativeBridge(bridge: MonokRnNativeModuleInterface | null): void {
  registeredBridge = bridge;
}

/** Resolves the registered native bridge without throwing in JS-only runtimes. */
export function isNativeServiceAvailable(
  bridge: MonokRnNativeModuleInterface | null = registeredBridge
): boolean {
  if (!bridge) return false;
  try {
    return Boolean(bridge.isAvailable());
  } catch {
    return false;
  }
}

/** Deterministic monotonic ID helper for callers that need unique `presentationId`s. */
export function createPresentationId(prefix = 'mk-sheet'): string {
  lastPresentationSeq += 1;
  return `${prefix}-${lastPresentationSeq}`;
}

/**
 * Serializes a Design Pack theme object into the compact `MonokNativeThemePayload` wire shape.
 */
export function serializeThemePayload(
  input: Partial<MonokNativeThemePayload> & Pick<MonokNativeThemePayload, 'mode'>
): MonokNativeThemePayload {
  const isDark = input.isDark ?? input.mode === 'dark';
  return {
    mode: input.mode,
    isDark,
    canvas: input.canvas ?? (isDark ? '#0B0D12' : '#F4F6FA'),
    surface: input.surface ?? (isDark ? '#161922' : '#FFFFFF'),
    fgPrimary: input.fgPrimary ?? (isDark ? '#F5F7FC' : '#10131A'),
    fgSecondary: input.fgSecondary ?? (isDark ? '#A0A7B8' : '#555E70'),
    actionBackground: input.actionBackground ?? '#005EC4',
    actionForeground: input.actionForeground ?? '#FFFFFF',
    destructive: input.destructive ?? '#DC2626',
    radiusCard: input.radiusCard ?? 20,
  };
}

/**
 * Creates a safe haptics service adapter that gracefully degrades to non-throwing no-ops
 * when the native bridge is absent or reports unavailable.
 */
export function createHapticsService(
  bridge: MonokRnNativeModuleInterface | null = registeredBridge
): HapticsAdapter {
  const available = isNativeServiceAvailable(bridge);

  const trigger = (style: HapticStyle): boolean => {
    if (!available || !bridge) return false;
    try {
      return Boolean(bridge.triggerHaptic(style));
    } catch {
      return false;
    }
  };

  return {
    available,
    trigger,
    impactLight: () => trigger('impactLight'),
    impactMedium: () => trigger('impactMedium'),
    selection: () => trigger('selection'),
    notificationSuccess: () => trigger('notificationSuccess'),
    notificationWarning: () => trigger('notificationWarning'),
    notificationError: () => trigger('notificationError'),
  };
}

/**
 * Presents a data-driven ActionSheet backed by shared Swift/Kotlin `MonokNativeCore`
 * when available, preserving controlled 3-phase dismissal (`requestClose` -> `willDismiss` -> `didDismiss`)
 * tagged with `presentationId`.
 */
export async function presentNativeActionSheet(
  request: ActionSheetRequest,
  options: PresentActionSheetOptions = {}
): Promise<ActionSheetHandle> {
  const bridge = options.bridge !== undefined ? options.bridge : registeredBridge;
  const allowInteractiveDismiss = request.allowInteractiveDismiss ?? true;
  const normalizedRequest: ActionSheetRequest = {
    presentationId: request.presentationId,
    title: request.title,
    message: request.message,
    items: request.items.map((item) => ({
      id: item.id,
      label: item.label,
      style: item.style ?? 'default',
      disabled: Boolean(item.disabled),
    })),
    allowInteractiveDismiss,
    theme: request.theme ? serializeThemePayload(request.theme) : undefined,
    anchor: request.anchor,
  };

  let closed = false;
  let subscription: NativeEventSubscription | undefined;

  const cleanup = () => {
    subscription?.remove();
    subscription = undefined;
  };

  const emit = (event: ActionSheetEvent) => {
    // Ignore stale/foreign presentation IDs to prevent cross-sheet races.
    if (event.presentationId !== normalizedRequest.presentationId) return;
    if (closed) return;
    options.onEvent?.(event);
    if (event.type === 'didDismiss') {
      closed = true;
      cleanup();
    }
  };

  const runCloseSequence = (reason: ActionSheetDismissReason, includeRequestClose: boolean): boolean => {
    if (closed) return false;
    if (includeRequestClose) {
      emit({ type: 'requestClose', presentationId: normalizedRequest.presentationId, reason });
    }
    emit({ type: 'willDismiss', presentationId: normalizedRequest.presentationId, reason });
    emit({ type: 'didDismiss', presentationId: normalizedRequest.presentationId, reason });
    return true;
  };

  const nativeAvailable = isNativeServiceAvailable(bridge);

  const handle: ActionSheetHandle = {
    presentationId: normalizedRequest.presentationId,
    usedNative: nativeAvailable,
    requestInteractiveDismiss(): boolean {
      if (closed) return false;
      emit({
        type: 'requestClose',
        presentationId: normalizedRequest.presentationId,
        reason: 'backdrop',
      });
      if (!allowInteractiveDismiss) {
        return false;
      }
      if (nativeAvailable && bridge) {
        try {
          bridge.dismissActionSheet(normalizedRequest.presentationId);
        } catch {
          return runCloseSequence('backdrop', false);
        }
        return true;
      }
      return runCloseSequence('backdrop', false);
    },
    selectItem(itemId: string): boolean {
      if (closed) return false;
      const item = normalizedRequest.items.find((entry) => entry.id === itemId);
      if (!item || item.disabled) return false;
      const reason: ActionSheetDismissReason =
        item.style === 'cancel' ? 'cancel' : 'item_select';
      if (item.style !== 'cancel') {
        emit({ type: 'select', presentationId: normalizedRequest.presentationId, itemId });
      }
      if (nativeAvailable && bridge) {
        try {
          bridge.dismissActionSheet(normalizedRequest.presentationId);
        } catch {
          return runCloseSequence(reason, true);
        }
        return true;
      }
      return runCloseSequence(reason, true);
    },
    dismiss(reason: ActionSheetDismissReason = DEFAULT_FALLBACK_DISMISS_REASON): boolean {
      if (closed) return false;
      if (nativeAvailable && bridge) {
        try {
          bridge.dismissActionSheet(normalizedRequest.presentationId);
        } catch {
          return runCloseSequence(reason, true);
        }
        return true;
      }
      return runCloseSequence(reason, true);
    },
  };

  if (nativeAvailable && bridge) {
    subscription = bridge.addListener?.('onActionSheetEvent', emit);
    try {
      const presented = await bridge.presentActionSheet(normalizedRequest);
      if (presented) {
        return handle;
      }
    } catch {
      // Fall through to safe fallback callback.
    }
    cleanup();
  }

  const fallbackHandle: ActionSheetHandle = {
    ...handle,
    usedNative: false,
    requestInteractiveDismiss(): boolean {
      if (closed) return false;
      emit({
        type: 'requestClose',
        presentationId: normalizedRequest.presentationId,
        reason: 'backdrop',
      });
      if (!allowInteractiveDismiss) {
        return false;
      }
      return runCloseSequence('backdrop', false);
    },
    selectItem(itemId: string): boolean {
      if (closed) return false;
      const item = normalizedRequest.items.find((entry) => entry.id === itemId);
      if (!item || item.disabled) return false;
      const reason: ActionSheetDismissReason =
        item.style === 'cancel' ? 'cancel' : 'item_select';
      if (item.style !== 'cancel') {
        emit({ type: 'select', presentationId: normalizedRequest.presentationId, itemId });
      }
      return runCloseSequence(reason, true);
    },
    dismiss(reason: ActionSheetDismissReason = DEFAULT_FALLBACK_DISMISS_REASON): boolean {
      return runCloseSequence(reason, true);
    },
  };

  options.onFallback?.(normalizedRequest, fallbackHandle);
  return fallbackHandle;
}

/**
 * Presents a native Alert backed by shared Swift/Kotlin `MonokAlertService`,
 * returning `{ outcome: 'unavailable', usedNative: false }` without throwing when absent.
 */
export async function presentNativeAlert(
  request: AlertRequest,
  options: { bridge?: MonokRnNativeModuleInterface | null } = {}
): Promise<{ outcome: AlertOutcome; usedNative: boolean }> {
  const bridge = options.bridge !== undefined ? options.bridge : registeredBridge;
  if (!isNativeServiceAvailable(bridge) || !bridge?.presentAlert) {
    return { outcome: 'unavailable', usedNative: false };
  }
  try {
    const normalized: AlertRequest = {
      ...request,
      theme: request.theme ? serializeThemePayload(request.theme) : undefined,
    };
    const outcome = await bridge.presentAlert(normalized);
    return { outcome, usedNative: true };
  } catch {
    return { outcome: 'unavailable', usedNative: false };
  }
}

/**
 * Presents a native Date/Time picker backed by shared Swift/Kotlin `MonokDatePickerService`
 * (`.date`, `.time`, `.datetime`), returning `'unavailable'` without throwing when absent.
 */
export async function presentNativeDatePicker(
  request: DatePickerRequest,
  options: { bridge?: MonokRnNativeModuleInterface | null } = {}
): Promise<DatePickerResult & { usedNative: boolean }> {
  const bridge = options.bridge !== undefined ? options.bridge : registeredBridge;
  if (!isNativeServiceAvailable(bridge) || !bridge?.presentDatePicker) {
    return { outcome: 'unavailable', usedNative: false };
  }
  try {
    const normalized: DatePickerRequest = {
      ...request,
      mode: request.mode ?? 'date',
      theme: request.theme ? serializeThemePayload(request.theme) : undefined,
    };
    const result = await bridge.presentDatePicker(normalized);
    return { ...result, usedNative: true };
  } catch {
    return { outcome: 'unavailable', usedNative: false };
  }
}

function isSafeHttpUrl(raw?: string): boolean {
  if (!raw) return false;
  const trimmed = raw.trim();
  return /^https?:\/\/[^\s]+$/i.test(trimmed);
}

/**
 * Presents a native OS Share Sheet backed by shared Swift/Kotlin `MonokShareService`.
 * Rejects unsafe URL schemes (`javascript:`, `file:`, `data:`) before touching native code.
 */
export async function presentNativeShare(
  request: ShareRequest,
  options: { bridge?: MonokRnNativeModuleInterface | null } = {}
): Promise<{ outcome: ShareOutcome; usedNative: boolean }> {
  const hasText = Boolean(request.text?.trim());
  const hasValidUrl = isSafeHttpUrl(request.url);
  if (!hasText && !hasValidUrl) {
    return { outcome: 'invalid', usedNative: false };
  }
  const bridge = options.bridge !== undefined ? options.bridge : registeredBridge;
  if (!isNativeServiceAvailable(bridge) || !bridge?.presentShare) {
    return { outcome: 'unavailable', usedNative: false };
  }
  try {
    const normalized: ShareRequest = {
      ...request,
      text: hasText ? request.text!.trim() : undefined,
      url: hasValidUrl ? request.url!.trim() : undefined,
    };
    const outcome = await bridge.presentShare(normalized);
    return { outcome, usedNative: true };
  } catch {
    return { outcome: 'unavailable', usedNative: false };
  }
}

const MAX_CLIPBOARD_BYTES = 1_048_576;
const MAX_CLIPBOARD_TTL_SECONDS = 604_800;

function utf8ByteLength(text: string): number {
  if (typeof TextEncoder !== 'undefined') {
    return new TextEncoder().encode(text).byteLength;
  }
  return unescape(encodeURIComponent(text)).length;
}

/**
 * Privacy-aware native clipboard helper wrapping `MonokClipboardService`.
 * Validates TTL & 1 MiB UTF-8 limit before calling native code and provides silent `hasString()`.
 */
export function createNativeClipboardService(
  bridge: MonokRnNativeModuleInterface | null = registeredBridge
) {
  const available = isNativeServiceAvailable(bridge);

  return {
    available,
    hasString(): boolean {
      if (!available || !bridge?.clipboardHasString) return false;
      try {
        return Boolean(bridge.clipboardHasString());
      } catch {
        return false;
      }
    },
    setString(request: ClipboardWriteRequest): ClipboardWriteResult & { usedNative: boolean } {
      const ttl = request.expiresInSeconds;
      if (ttl !== undefined && (!Number.isFinite(ttl) || ttl <= 0 || ttl > MAX_CLIPBOARD_TTL_SECONDS)) {
        return { outcome: 'invalid_expiration', byteLength: 0, usedNative: false };
      }
      const byteLength = utf8ByteLength(request.text);
      if (byteLength === 0) {
        return { outcome: 'empty', byteLength: 0, usedNative: false };
      }
      const safeLimit =
        request.maxUtf8Bytes !== undefined && Number.isFinite(request.maxUtf8Bytes) && request.maxUtf8Bytes > 0
          ? Math.floor(request.maxUtf8Bytes)
          : MAX_CLIPBOARD_BYTES;
      if (byteLength > safeLimit) {
        return { outcome: 'payload_too_large', byteLength, usedNative: false };
      }
      if (!available || !bridge?.clipboardSetString) {
        return { outcome: 'unavailable', byteLength, usedNative: false };
      }
      try {
        const res = bridge.clipboardSetString({
          presentationId: request.presentationId ?? 'clipboard',
          text: request.text,
          isSensitive: Boolean(request.isSensitive),
          localOnly: request.localOnly ?? Boolean(request.isSensitive),
          expiresInSeconds: ttl,
          maxUtf8Bytes: safeLimit,
          label: request.label,
        });
        return { ...res, usedNative: true };
      } catch {
        return { outcome: 'unavailable', byteLength, usedNative: false };
      }
    },
    getString(): string | null {
      if (!available || !bridge?.clipboardGetString) return null;
      try {
        return bridge.clipboardGetString();
      } catch {
        return null;
      }
    },
    clear(): boolean {
      if (!available || !bridge?.clipboardClear) return false;
      try {
        return Boolean(bridge.clipboardClear());
      } catch {
        return false;
      }
    },
  };
}

/**
 * Safe biometric auth helper wrapping `MonokBiometricService`.
 * Never auto-retries on lockout or cancellation and degrades gracefully when absent.
 */
export function createNativeBiometricService(
  bridge: MonokRnNativeModuleInterface | null = registeredBridge
) {
  const available = isNativeServiceAvailable(bridge);

  return {
    available,
    checkAvailability(allowDeviceFallback = true): BiometricAvailability {
      if (!available || !bridge?.biometricCheckAvailability) {
        return {
          hasHardware: false,
          isEnrolled: false,
          biometricType: 'none',
          reasonIfUnavailable: 'unavailable',
        };
      }
      try {
        return bridge.biometricCheckAvailability(allowDeviceFallback);
      } catch {
        return {
          hasHardware: false,
          isEnrolled: false,
          biometricType: 'none',
          reasonIfUnavailable: 'unavailable',
        };
      }
    },
    async authenticate(request: BiometricAuthRequest): Promise<BiometricAuthResult & { usedNative: boolean }> {
      const presentationId = request.presentationId ?? 'biometric';
      if (!request.reason.trim()) {
        return { presentationId, success: false, outcome: 'invalid_request', shouldRetry: false, usedNative: false };
      }
      if (!available || !bridge?.biometricAuthenticate) {
        return { presentationId, success: false, outcome: 'unavailable', shouldRetry: false, usedNative: false };
      }
      try {
        const res = await bridge.biometricAuthenticate({ ...request, presentationId });
        return { ...res, shouldRetry: false, usedNative: true };
      } catch {
        return { presentationId, success: false, outcome: 'unavailable', shouldRetry: false, usedNative: false };
      }
    },
  };
}

function hostMatchesAllowlist(host: string, allowlist: readonly string[]): boolean {
  if (allowlist.length === 0) return true;
  const norm = host.toLowerCase();
  for (const raw of allowlist) {
    const p = raw.trim().toLowerCase();
    if (!p) continue;
    if (p.startsWith('*.')) {
      const base = p.slice(2);
      if (base && (norm === base || norm.endsWith(`.${base}`))) return true;
    } else if (norm === p) {
      return true;
    }
  }
  return false;
}

/**
 * Safe external URL opener wrapping `MonokLinkingService`.
 * Enforces `https:` by default, `*.domain` anti-spoof allowlist, and blocks credentials/unsafe schemes.
 */
export async function openSafeExternalUrl(
  request: OpenExternalUrlRequest,
  options: { bridge?: MonokRnNativeModuleInterface | null } = {}
): Promise<{ outcome: LinkingOutcome; usedNative: boolean }> {
  const trimmed = request.url.trim();
  if (!trimmed || trimmed.length > 2048 || /[\u0000-\u001f\u007f]/.test(trimmed)) {
    return { outcome: 'invalid_url', usedNative: false };
  }
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { outcome: 'invalid_url', usedNative: false };
  }
  const scheme = parsed.protocol.replace(/:$/, '').toLowerCase();
  if (scheme === 'mailto' || scheme === 'tel') {
    if (!request.allowMailtoTel) return { outcome: 'blocked_scheme', usedNative: false };
  } else if (scheme === 'https' || (request.allowHttp && scheme === 'http')) {
    if (parsed.username || parsed.password || !parsed.hostname) {
      return { outcome: 'invalid_url', usedNative: false };
    }
    if (!hostMatchesAllowlist(parsed.hostname, request.allowedDomains ?? [])) {
      return { outcome: 'blocked_host', usedNative: false };
    }
  } else {
    return { outcome: 'blocked_scheme', usedNative: false };
  }

  const bridge = options.bridge !== undefined ? options.bridge : registeredBridge;
  if (!isNativeServiceAvailable(bridge) || !bridge?.openExternalUrl) {
    return { outcome: 'unavailable', usedNative: false };
  }
  try {
    const outcome = await bridge.openExternalUrl(request);
    return { outcome, usedNative: true };
  } catch {
    return { outcome: 'unavailable', usedNative: false };
  }
}

/**
 * Reads the current `MonokNetworkService` reachability snapshot (offline / unvalidated / online
 * plus `isExpensive` / `isConstrained` media-degradation flags) without throwing when absent.
 */
export function getNativeNetworkSnapshot(
  bridge: MonokRnNativeModuleInterface | null = registeredBridge
): NetworkSnapshot & { usedNative: boolean } {
  if (!isNativeServiceAvailable(bridge) || !bridge?.getNetworkSnapshot) {
    return {
      reachability: 'online',
      transport: 'other',
      isExpensive: false,
      isConstrained: false,
      shouldDegradeMedia: false,
      usedNative: false,
    };
  }
  try {
    const snap = bridge.getNetworkSnapshot();
    return {
      ...snap,
      shouldDegradeMedia:
        snap.reachability !== 'online' || snap.isExpensive || snap.isConstrained,
      usedNative: true,
    };
  } catch {
    return {
      reachability: 'online',
      transport: 'other',
      isExpensive: false,
      isConstrained: false,
      shouldDegradeMedia: false,
      usedNative: false,
    };
  }
}

/**
 * Tag-based ref-counted screen wake-lock helper wrapping `MonokKeepAwakeService`.
 * Safe no-op fallback in JS-only runtimes.
 */
export function createNativeKeepAwakeService(
  bridge: MonokRnNativeModuleInterface | null = registeredBridge
) {
  const available = isNativeServiceAvailable(bridge);
  const emptySnap = { isActive: false, activeTags: [] as string[], usedNative: false };

  return {
    available,
    activate(tag = 'default'): KeepAwakeSnapshot & { usedNative: boolean } {
      if (!available || !bridge?.activateKeepAwake) return emptySnap;
      try {
        return { ...bridge.activateKeepAwake(tag), usedNative: true };
      } catch {
        return emptySnap;
      }
    },
    deactivate(tag = 'default'): KeepAwakeSnapshot & { usedNative: boolean } {
      if (!available || !bridge?.deactivateKeepAwake) return emptySnap;
      try {
        return { ...bridge.deactivateKeepAwake(tag), usedNative: true };
      } catch {
        return emptySnap;
      }
    },
    releaseAll(): KeepAwakeSnapshot & { usedNative: boolean } {
      if (!available || !bridge?.releaseAllKeepAwake) return emptySnap;
      try {
        return { ...bridge.releaseAllKeepAwake(), usedNative: true };
      } catch {
        return emptySnap;
      }
    },
    snapshot(): KeepAwakeSnapshot & { usedNative: boolean } {
      if (!available || !bridge?.getKeepAwakeSnapshot) return emptySnap;
      try {
        return { ...bridge.getKeepAwakeSnapshot(), usedNative: true };
      } catch {
        return emptySnap;
      }
    },
  };
}

/**
 * Semantic screen orientation lock helper wrapping `MonokOrientationService`.
 * Safe no-op fallback returning `preferenceOnly: true` when native bridge is absent.
 */
export function createNativeOrientationService(
  bridge: MonokRnNativeModuleInterface | null = registeredBridge
) {
  const available = isNativeServiceAvailable(bridge);
  const fallback = (lock: OrientationLock): OrientationSnapshot & { usedNative: boolean } => ({
    lock,
    preferenceOnly: true,
    usedNative: false,
  });

  return {
    available,
    setLock(lock: OrientationLock): OrientationSnapshot & { usedNative: boolean } {
      if (!available || !bridge?.setOrientationLock) return fallback(lock);
      try {
        return { ...bridge.setOrientationLock(lock), usedNative: true };
      } catch {
        return fallback(lock);
      }
    },
    unlock(): OrientationSnapshot & { usedNative: boolean } {
      if (!available || !bridge?.unlockOrientation) return fallback('unlocked');
      try {
        return { ...bridge.unlockOrientation(), usedNative: true };
      } catch {
        return fallback('unlocked');
      }
    },
    snapshot(): OrientationSnapshot & { usedNative: boolean } {
      if (!available || !bridge?.getOrientationSnapshot) return fallback('unlocked');
      try {
        return { ...bridge.getOrientationSnapshot(), usedNative: true };
      } catch {
        return fallback('unlocked');
      }
    },
  };
}

/**
 * Reads `MonokDeviceStateService` power/thermal telemetry powering graded fallbacks
 * (`shouldThrottleMotion`, `shouldDisableOpticalBlur`). Safe no-op fallback when absent.
 */
export function getNativeDevicePowerThermalSnapshot(
  bridge: MonokRnNativeModuleInterface | null = registeredBridge
): DevicePowerThermalSnapshot & { usedNative: boolean } {
  if (!isNativeServiceAvailable(bridge) || !bridge?.getDevicePowerThermalSnapshot) {
    return {
      isLowPowerMode: false,
      thermalLevel: 'nominal',
      shouldThrottleMotion: false,
      shouldDisableOpticalBlur: false,
      usedNative: false,
    };
  }
  try {
    const snap = bridge.getDevicePowerThermalSnapshot();
    const pressure =
      snap.isLowPowerMode || snap.thermalLevel === 'serious' || snap.thermalLevel === 'critical';
    return {
      ...snap,
      shouldThrottleMotion: pressure,
      shouldDisableOpticalBlur: pressure,
      usedNative: true,
    };
  } catch {
    return {
      isLowPowerMode: false,
      thermalLevel: 'nominal',
      shouldThrottleMotion: false,
      shouldDisableOpticalBlur: false,
      usedNative: false,
    };
  }
}

/**
 * Clamped `0.0..1.0` screen-brightness override helper wrapping `MonokBrightnessService`
 * with original-baseline restoration (ideal for boarding passes / QR codes).
 */
export function createNativeBrightnessService(
  bridge: MonokRnNativeModuleInterface | null = registeredBridge
) {
  const available = isNativeServiceAvailable(bridge);
  const emptySnap = { currentLevel: null, savedLevel: null, isOverridden: false, usedNative: false };

  return {
    available,
    setLevel(raw: number): BrightnessSnapshot & { usedNative: boolean } {
      if (!Number.isFinite(raw)) return emptySnap;
      const clamped = Math.min(1, Math.max(0, raw));
      if (!available || !bridge?.setBrightness) return emptySnap;
      try {
        return { ...bridge.setBrightness(clamped), usedNative: true };
      } catch {
        return emptySnap;
      }
    },
    restore(): BrightnessSnapshot & { usedNative: boolean } {
      if (!available || !bridge?.restoreBrightness) return emptySnap;
      try {
        return { ...bridge.restoreBrightness(), usedNative: true };
      } catch {
        return emptySnap;
      }
    },
    snapshot(): BrightnessSnapshot & { usedNative: boolean } {
      if (!available || !bridge?.getBrightnessSnapshot) return emptySnap;
      try {
        return { ...bridge.getBrightnessSnapshot(), usedNative: true };
      } catch {
        return emptySnap;
      }
    },
  };
}

/**
 * Reads `MonokLocaleService` BCP-47 locale, RTL direction, 24h clock, and currency metadata.
 * Safe `en-US` LTR fallback when native bridge is absent.
 */
export function getNativeLocaleSnapshot(
  bridge: MonokRnNativeModuleInterface | null = registeredBridge
): LocaleSnapshot & { usedNative: boolean } {
  const fallback = {
    languageTag: 'en-US',
    languageCode: 'en',
    regionCode: 'US',
    isRTL: false,
    uses24HourClock: false,
    currencyCode: 'USD',
    usedNative: false,
  };
  if (!isNativeServiceAvailable(bridge) || !bridge?.getLocaleSnapshot) return fallback;
  try {
    return { ...bridge.getLocaleSnapshot(), usedNative: true };
  } catch {
    return fallback;
  }
}

/**
 * Ref-counted screen-capture protection helper wrapping `MonokScreenSecurityService`.
 */
export function createNativeScreenSecurityService(
  bridge: MonokRnNativeModuleInterface | null = registeredBridge
) {
  const available = isNativeServiceAvailable(bridge);
  const emptySnap = { isProtected: false, activeTags: [] as string[], isScreenCaptured: false, usedNative: false };

  return {
    available,
    enable(tag = 'default'): ScreenSecuritySnapshot & { usedNative: boolean } {
      if (!available || !bridge?.enableScreenSecurity) return emptySnap;
      try {
        return { ...bridge.enableScreenSecurity(tag), usedNative: true };
      } catch {
        return emptySnap;
      }
    },
    disable(tag = 'default'): ScreenSecuritySnapshot & { usedNative: boolean } {
      if (!available || !bridge?.disableScreenSecurity) return emptySnap;
      try {
        return { ...bridge.disableScreenSecurity(tag), usedNative: true };
      } catch {
        return emptySnap;
      }
    },
    releaseAll(): ScreenSecuritySnapshot & { usedNative: boolean } {
      if (!available || !bridge?.releaseAllScreenSecurity) return emptySnap;
      try {
        return { ...bridge.releaseAllScreenSecurity(), usedNative: true };
      } catch {
        return emptySnap;
      }
    },
    snapshot(): ScreenSecuritySnapshot & { usedNative: boolean } {
      if (!available || !bridge?.getScreenSecuritySnapshot) return emptySnap;
      try {
        return { ...bridge.getScreenSecuritySnapshot(), usedNative: true };
      } catch {
        return emptySnap;
      }
    },
  };
}

/**
 * Compares core `major.minor.patch` semver strings (`-1 | 0 | 1`) matching Swift/Kotlin parity.
 */
export function compareAppSemver(lhs: string, rhs: string): -1 | 0 | 1 {
  const parse = (raw: string): [number, number, number] => {
    const cleaned = raw.trim().replace(/^[vV]/, '').split(/[-+]/, 1)[0] ?? '';
    const parts = cleaned ? cleaned.split('.').map((p) => Math.max(0, Number.parseInt(p, 10) || 0)) : [];
    return [parts[0] ?? 0, parts[1] ?? 0, parts[2] ?? 0];
  };
  const a = parse(lhs);
  const b = parse(rhs);
  for (let i = 0; i < 3; i += 1) {
    if (a[i]! < b[i]!) return -1;
    if (a[i]! > b[i]!) return 1;
  }
  return 0;
}

/**
 * Reads `MonokAppMetaService` version, build number, bundle/package ID, and install channel.
 */
export function getNativeAppMetaSnapshot(
  bridge: MonokRnNativeModuleInterface | null = registeredBridge
): AppMetaSnapshot & { usedNative: boolean } {
  const fallback: AppMetaSnapshot & { usedNative: boolean } = {
    appVersion: '0.0.0',
    buildNumber: '0',
    bundleId: 'unknown',
    installChannel: 'unknown',
    isDebugBuild: false,
    usedNative: false,
  };
  if (!isNativeServiceAvailable(bridge) || !bridge?.getAppMetaSnapshot) return fallback;
  try {
    return { ...bridge.getAppMetaSnapshot(), usedNative: true };
  } catch {
    return fallback;
  }
}

/**
 * Reads `MonokBatteryService` percentage, charge state, and low-battery fallback flag.
 */
export function getNativeBatterySnapshot(
  bridge: MonokRnNativeModuleInterface | null = registeredBridge
): BatterySnapshot & { usedNative: boolean } {
  const fallback: BatterySnapshot & { usedNative: boolean } = {
    levelPercent: null,
    state: 'unknown',
    isCharging: false,
    isLowBattery: false,
    usedNative: false,
  };
  if (!isNativeServiceAvailable(bridge) || !bridge?.getBatterySnapshot) return fallback;
  try {
    const snap = bridge.getBatterySnapshot();
    const isCharging = snap.state === 'charging' || snap.state === 'full';
    const isLowBattery =
      !isCharging && snap.levelPercent !== null && Number.isFinite(snap.levelPercent) && snap.levelPercent <= 20;
    return { ...snap, isCharging, isLowBattery, usedNative: true };
  } catch {
    return fallback;
  }
}

/**
 * Cryptographic digest & CSPRNG helper wrapping `MonokCryptoService` with non-throwing fallback.
 */
export function createNativeCryptoService(
  bridge: MonokRnNativeModuleInterface | null = registeredBridge
) {
  const available = isNativeServiceAvailable(bridge);
  return {
    available,
    sha256Hex(input: string): string | null {
      if (!available || !bridge?.cryptoSha256Hex) return null;
      try {
        return bridge.cryptoSha256Hex(input);
      } catch {
        return null;
      }
    },
    randomUuid(): string | null {
      if (available && bridge?.cryptoRandomUuid) {
        try {
          return bridge.cryptoRandomUuid();
        } catch {
          return null;
        }
      }
      if (typeof globalThis.crypto?.randomUUID === 'function') {
        return globalThis.crypto.randomUUID();
      }
      return null;
    },
    randomHexBytes(count: number): string | null {
      if (!Number.isFinite(count)) return null;
      const safeCount = Math.min(256, Math.max(1, Math.floor(count)));
      if (!available || !bridge?.cryptoRandomHexBytes) return null;
      try {
        return bridge.cryptoRandomHexBytes(safeCount);
      } catch {
        return null;
      }
    },
  };
}

/**
 * Reads `MonokDeviceInfoService` brand, model, OS version, emulator flag, and form factor.
 */
export function getNativeDeviceInfoSnapshot(
  bridge: MonokRnNativeModuleInterface | null = registeredBridge
): DeviceInfoSnapshot & { usedNative: boolean } {
  const fallback: DeviceInfoSnapshot & { usedNative: boolean } = {
    brand: 'unknown',
    model: 'unknown',
    osName: 'unknown',
    osVersion: '0.0.0',
    isEmulator: false,
    formFactor: 'unknown',
    usedNative: false,
  };
  if (!isNativeServiceAvailable(bridge) || !bridge?.getDeviceInfoSnapshot) return fallback;
  try {
    return { ...bridge.getDeviceInfoSnapshot(), usedNative: true };
  } catch {
    return fallback;
  }
}

/**
 * Reads `MonokAccessibilityService` screen-reader, reduce-motion, bold-text, and fontScale flags.
 */
export function getNativeAccessibilitySnapshot(
  bridge: MonokRnNativeModuleInterface | null = registeredBridge
): AccessibilityPreferencesSnapshot & { usedNative: boolean } {
  const fallback: AccessibilityPreferencesSnapshot & { usedNative: boolean } = {
    screenReaderEnabled: false,
    reduceMotionEnabled: false,
    boldTextEnabled: false,
    fontScale: 1,
    prefersLargeText: false,
    usedNative: false,
  };
  if (!isNativeServiceAvailable(bridge) || !bridge?.getAccessibilitySnapshot) return fallback;
  try {
    const snap = bridge.getAccessibilitySnapshot();
    const fontScale = Number.isFinite(snap.fontScale) && snap.fontScale > 0 ? snap.fontScale : 1;
    return { ...snap, fontScale, prefersLargeText: fontScale >= 1.3, usedNative: true };
  } catch {
    return fallback;
  }
}

/**
 * Reads `MonokKeyboardService` soft-keyboard visibility, height, and animation duration.
 */
export function getNativeKeyboardInsetSnapshot(
  bridge: MonokRnNativeModuleInterface | null = registeredBridge
): KeyboardInsetSnapshot & { usedNative: boolean } {
  const fallback: KeyboardInsetSnapshot & { usedNative: boolean } = {
    isVisible: false,
    heightPx: 0,
    animationDurationMs: 250,
    usedNative: false,
  };
  if (!isNativeServiceAvailable(bridge) || !bridge?.getKeyboardInsetSnapshot) return fallback;
  try {
    const snap = bridge.getKeyboardInsetSnapshot();
    const heightPx = Number.isFinite(snap.heightPx) && snap.heightPx > 0 ? snap.heightPx : 0;
    const animationDurationMs = Number.isFinite(snap.animationDurationMs)
      ? Math.min(1000, Math.max(0, Math.round(snap.animationDurationMs)))
      : 250;
    return {
      isVisible: heightPx > 0,
      heightPx,
      animationDurationMs,
      usedNative: true,
    };
  } catch {
    return fallback;
  }
}

/**
 * Read-only wrapper around `MonokPermissionStatusService` — never triggers OS prompts.
 */
export function getNativePermissionStatus(
  capability: PermissionCapability,
  bridge: MonokRnNativeModuleInterface | null = registeredBridge
): PermissionStatusSnapshot & { usedNative: boolean } {
  const fallback: PermissionStatusSnapshot & { usedNative: boolean } = {
    capability,
    state: 'unavailable',
    canRequestPrompt: false,
    shouldOpenSettings: false,
    usedNative: false,
  };
  if (!isNativeServiceAvailable(bridge) || !bridge?.getPermissionStatus) return fallback;
  try {
    const snap = bridge.getPermissionStatus(capability);
    return {
      capability,
      state: snap.state,
      canRequestPrompt: snap.state === 'not_determined',
      shouldOpenSettings: snap.state === 'denied' || snap.state === 'restricted',
      usedNative: true,
    };
  } catch {
    return fallback;
  }
}

/**
 * Safe JS + native deep-link parser matching `MonokDeepLinkParserService`.
 */
export function parseSafeDeepLink(
  rawUrl: string,
  allowedSchemes: readonly string[] = ['monok', 'https'],
  bridge: MonokRnNativeModuleInterface | null = registeredBridge
): ParsedDeepLink & { usedNative: boolean } {
  if (isNativeServiceAvailable(bridge) && bridge?.parseDeepLink) {
    try {
      return { ...bridge.parseDeepLink(rawUrl, [...allowedSchemes]), usedNative: true };
    } catch {
      // Fall through to pure JS parser.
    }
  }
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.length > 2048) {
    return { isValid: false, scheme: '', host: '', path: '', query: {}, rejectionReason: 'invalid_length', usedNative: false };
  }
  if (/[\u0000-\u001f\u007f]/.test(trimmed)) {
    return { isValid: false, scheme: '', host: '', path: '', query: {}, rejectionReason: 'control_char', usedNative: false };
  }
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { isValid: false, scheme: '', host: '', path: '', query: {}, rejectionReason: 'invalid_url', usedNative: false };
  }
  const scheme = parsed.protocol.replace(/:$/, '').toLowerCase();
  if (parsed.username || parsed.password) {
    return { isValid: false, scheme, host: '', path: '', query: {}, rejectionReason: 'credentials_blocked', usedNative: false };
  }
  const allowed = new Set(allowedSchemes.map((s) => s.trim().toLowerCase()));
  if (!allowed.has(scheme)) {
    return { isValid: false, scheme, host: '', path: '', query: {}, rejectionReason: 'blocked_scheme', usedNative: false };
  }
  // Check raw path before URL normalization collapses `/../` segments.
  const rawAfterScheme = trimmed.slice(trimmed.indexOf('://') + 3);
  const rawPath = rawAfterScheme.split(/[?#]/)[0] ?? '';
  if (rawPath.split('/').includes('..')) {
    return { isValid: false, scheme, host: parsed.hostname.toLowerCase(), path: parsed.pathname, query: {}, rejectionReason: 'path_traversal', usedNative: false };
  }
  const query: Record<string, string> = {};
  parsed.searchParams.forEach((value, key) => {
    query[key] = value;
  });
  return {
    isValid: true,
    scheme,
    host: parsed.hostname.toLowerCase(),
    path: parsed.pathname || '/',
    query,
    rejectionReason: null,
    usedNative: false,
  };
}

/**
 * Pure JS + native storage envelope validator matching `MonokStorageEnvelopeService`.
 */
export function validateStorageEnvelope(
  key: string,
  payload: string,
  options: {
    expiresAtEpochMs?: number;
    nowEpochMs?: number;
    maxUtf8Bytes?: number;
    bridge?: MonokRnNativeModuleInterface | null;
  } = {}
): StorageEnvelopeCheck & { usedNative: boolean } {
  const bridge = options.bridge !== undefined ? options.bridge : registeredBridge;
  if (isNativeServiceAvailable(bridge) && bridge?.validateStorageEnvelope) {
    try {
      return {
        ...bridge.validateStorageEnvelope(key, payload, options.expiresAtEpochMs, options.maxUtf8Bytes),
        usedNative: true,
      };
    } catch {
      // Fall through to pure JS validation.
    }
  }
  const byteLength = utf8ByteLength(payload);
  if (!/^[a-zA-Z0-9._:-]{1,64}$/.test(key)) {
    return { isValid: false, key, byteLength, isExpired: false, rejectionReason: 'invalid_key', usedNative: false };
  }
  const maxBytes =
    options.maxUtf8Bytes !== undefined && Number.isFinite(options.maxUtf8Bytes) && options.maxUtf8Bytes > 0
      ? Math.floor(options.maxUtf8Bytes)
      : 65_536;
  if (byteLength > maxBytes) {
    return { isValid: false, key, byteLength, isExpired: false, rejectionReason: 'payload_too_large', usedNative: false };
  }
  if (options.expiresAtEpochMs !== undefined) {
    const now = options.nowEpochMs ?? Date.now();
    if (!Number.isFinite(options.expiresAtEpochMs) || !Number.isFinite(now) || options.expiresAtEpochMs <= 0) {
      return { isValid: false, key, byteLength, isExpired: false, rejectionReason: 'invalid_expiration', usedNative: false };
    }
    const expired = now >= options.expiresAtEpochMs;
    return {
      isValid: !expired,
      key,
      byteLength,
      isExpired: expired,
      rejectionReason: expired ? 'expired' : null,
      usedNative: false,
    };
  }
  return { isValid: true, key, byteLength, isExpired: false, rejectionReason: null, usedNative: false };
}

function parseContrastRgb(raw: string): [number, number, number] | null {
  let s = raw.trim().replace(/^#/, '');
  if (!/^[0-9a-fA-F]+$/.test(s)) return null;
  if (s.length === 3) s = s.split('').map((c) => c + c).join('');
  if (s.length !== 6 && s.length !== 8) return null;
  const val = Number.parseInt(s, 16);
  if (!Number.isFinite(val)) return null;
  const rgb = s.length === 8 ? val >>> 8 : val;
  return [((rgb >> 16) & 0xff) / 255, ((rgb >> 8) & 0xff) / 255, (rgb & 0xff) / 255];
}

/**
 * Exact WCAG 2.1 contrast ratio helper (`0.04045` threshold) matching `MonokContrastService`.
 */
export function getNativeContrastReport(
  fgHex: string,
  bgHex: string,
  bridge: MonokRnNativeModuleInterface | null = registeredBridge
): (ContrastReport & { usedNative: boolean }) | null {
  if (isNativeServiceAvailable(bridge) && bridge?.computeContrastRatio) {
    try {
      const report = bridge.computeContrastRatio(fgHex, bgHex);
      if (report) return { ...report, usedNative: true };
    } catch {
      // Fall through to pure JS WCAG 2.1 math.
    }
  }
  const fg = parseContrastRgb(fgHex);
  const bg = parseContrastRgb(bgHex);
  if (!fg || !bg) return null;
  const lum = (rgb: [number, number, number]) => {
    const ch = (c: number) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
    return 0.2126 * ch(rgb[0]) + 0.7152 * ch(rgb[1]) + 0.0722 * ch(rgb[2]);
  };
  const l1 = lum(fg);
  const l2 = lum(bg);
  const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  return {
    ratio: Math.round(ratio * 100) / 100,
    meetsAA: ratio >= 4.5,
    meetsAALarge: ratio >= 3.0,
    meetsAAA: ratio >= 7.0,
    usedNative: false,
  };
}

/**
 * Strict Gregorian ISO-8601 `YYYY-MM-DD` validator matching `MonokDateFormatService` (#30).
 */
export function parseStrictIsoDate(
  raw: string,
  bridge: MonokRnNativeModuleInterface | null = registeredBridge
): ParsedIsoDate & { usedNative: boolean } {
  if (isNativeServiceAvailable(bridge) && bridge?.parseIsoDate) {
    try {
      return { ...bridge.parseIsoDate(raw), usedNative: true };
    } catch {
      // Fall through to pure JS validator.
    }
  }
  const trimmed = raw.trim();
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (!match) return { isValid: false, year: 0, month: 0, day: 0, canonical: null, usedNative: false };
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const isLeap = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
  const maxDay =
    month === 2 ? (isLeap ? 29 : 28) : [4, 6, 9, 11].includes(month) ? 30 : month >= 1 && month <= 12 ? 31 : 0;
  if (year < 1 || month < 1 || month > 12 || day < 1 || day > maxDay) {
    return { isValid: false, year: 0, month: 0, day: 0, canonical: null, usedNative: false };
  }
  return { isValid: true, year, month, day, canonical: trimmed, usedNative: false };
}

/**
 * Privacy masking helper matching Swift/Kotlin `MonokPrivacyMaskService` (#31).
 */
export function maskPrivacyValue(
  kind: 'last4' | 'email' | 'secret',
  raw: string,
  bridge: MonokRnNativeModuleInterface | null = registeredBridge
): string {
  if (isNativeServiceAvailable(bridge) && bridge?.maskPrivacyValue) {
    try {
      return bridge.maskPrivacyValue(kind, raw);
    } catch {
      // Fall through to pure JS masking.
    }
  }
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (kind === 'last4') {
    const chars = Array.from(trimmed);
    return chars.length <= 4 ? '•'.repeat(chars.length) : `•••• ${chars.slice(-4).join('')}`;
  }
  if (kind === 'email') {
    const at = trimmed.indexOf('@');
    if (at <= 0 || at >= trimmed.length - 1) return '•'.repeat(Math.max(4, Array.from(trimmed).length));
    const local = Array.from(trimmed.slice(0, at));
    return `${local.length <= 1 ? '*' : `${local[0]}***`}@${trimmed.slice(at + 1)}`;
  }
  const chars = Array.from(trimmed);
  if (chars.length <= 9) return '•'.repeat(Math.max(4, chars.length));
  return `${chars.slice(0, 3).join('')}••••${chars.slice(-4).join('')}`;
}

const RN_WINDOWS_RESERVED = new Set([
  'con', 'prn', 'aux', 'nul',
  'com1', 'com2', 'com3', 'com4', 'com5', 'com6', 'com7', 'com8', 'com9',
  'lpt1', 'lpt2', 'lpt3', 'lpt4', 'lpt5', 'lpt6', 'lpt7', 'lpt8', 'lpt9',
]);

/**
 * Safe cross-OS filename sanitizer matching Swift/Kotlin `MonokSlugService` (#32).
 */
export function sanitizeSafeFilename(
  raw: string,
  fallback = 'export',
  bridge: MonokRnNativeModuleInterface | null = registeredBridge
): string {
  if (isNativeServiceAvailable(bridge) && bridge?.sanitizeFilename) {
    try {
      return bridge.sanitizeFilename(raw, fallback);
    } catch {
      // Fall through to pure JS sanitizer.
    }
  }
  let cleaned = raw
    .trim()
    .replace(/[/\\:*?"<>|\u0000-\u001f\u007f]/g, '')
    .replace(/[. ]+$/g, '');
  if (!cleaned) cleaned = fallback;
  const stem = cleaned.split('.')[0]?.toLowerCase() ?? '';
  if (RN_WINDOWS_RESERVED.has(stem)) cleaned = `_${cleaned}`;
  return cleaned.length > 120 ? cleaned.slice(0, 120) : cleaned;
}

const RN_CSV_DANGEROUS_LEAD = /^[=+\-@\t\r\n\uFF1D\uFF0B\uFF0D\uFF20]/;
const RN_CSV_NEEDS_QUOTES = /[,"\r\n]/;

/**
 * OWASP formula-safe RFC 4180 CSV cell escaper matching Swift/Kotlin `MonokCsvEscapeService` (#33).
 */
export function escapeSafeCsvCell(
  raw: string,
  neutralizeFormulas = true,
  bridge: MonokRnNativeModuleInterface | null = registeredBridge
): string {
  if (isNativeServiceAvailable(bridge) && bridge?.escapeCsvCell) {
    try {
      return bridge.escapeCsvCell(raw, neutralizeFormulas);
    } catch {
      // Fall through to pure JS escaper.
    }
  }
  const shouldNeutralize = neutralizeFormulas && RN_CSV_DANGEROUS_LEAD.test(raw);
  const neutralized = shouldNeutralize ? `'${raw}` : raw;
  if (!shouldNeutralize && !RN_CSV_NEEDS_QUOTES.test(neutralized)) {
    return neutralized;
  }
  return `"${neutralized.replace(/"/g, '""')}"`;
}

const RN_DURATION_UNITS = [
  { ms: 86_400_000, compact: 'd', verbose: 'day' },
  { ms: 3_600_000, compact: 'h', verbose: 'hr' },
  { ms: 60_000, compact: 'm', verbose: 'min' },
  { ms: 1_000, compact: 's', verbose: 'sec' },
  { ms: 1, compact: 'ms', verbose: 'ms' },
] as const;

/**
 * Humanized millisecond duration formatter matching Swift/Kotlin `MonokDurationService` (#34).
 */
export function formatNativeDurationMs(
  valueMs: number,
  maxUnits = 2,
  compact = true,
  bridge: MonokRnNativeModuleInterface | null = registeredBridge
): string {
  if (isNativeServiceAvailable(bridge) && bridge?.formatDurationMs) {
    try {
      return bridge.formatDurationMs(valueMs, maxUnits, compact);
    } catch {
      // Fall through to pure JS formatter.
    }
  }
  if (!Number.isFinite(valueMs)) return compact ? '0ms' : '0 ms';
  const safeMs = Math.max(0, Math.floor(Math.abs(valueMs)));
  const cap = Number.isFinite(maxUnits) && maxUnits >= 1 ? Math.floor(maxUnits) : 2;
  if (safeMs === 0) return compact ? '0ms' : '0 ms';
  let remaining = safeMs;
  const parts: string[] = [];
  for (const unit of RN_DURATION_UNITS) {
    if (remaining >= unit.ms || (unit.ms === 1 && parts.length === 0)) {
      const count = Math.floor(remaining / unit.ms);
      remaining %= unit.ms;
      parts.push(compact ? `${count}${unit.compact}` : `${count} ${unit.verbose}`);
      if (parts.length >= cap) break;
    }
  }
  return parts.join(' ');
}

const RN_SV_NUM = /^\d+$/;

function parseRnSemver2(raw: string): { major: number; minor: number; patch: number; pre: string[] } | null {
  const rawNoV = raw.trim().replace(/^[vV]/, '');
  const plusIdx = rawNoV.indexOf('+');
  if (plusIdx >= 0 && plusIdx + 1 === rawNoV.length) return null;
  const cleaned = plusIdx >= 0 ? rawNoV.slice(0, plusIdx) : rawNoV;
  const dashIdx = cleaned.indexOf('-');
  if (dashIdx >= 0 && dashIdx + 1 === cleaned.length) return null;
  const coreStr = dashIdx >= 0 ? cleaned.slice(0, dashIdx) : cleaned;
  const preStr = dashIdx >= 0 ? cleaned.slice(dashIdx + 1) : '';
  const parts = coreStr.split('.');
  if (parts.length !== 3 || !parts.every((p) => RN_SV_NUM.test(p))) return null;
  const pre = preStr ? preStr.split('.') : [];
  if (pre.some((id) => id.length === 0)) return null;
  return { major: Number(parts[0]), minor: Number(parts[1]), patch: Number(parts[2]), pre };
}

/**
 * Full SemVer 2.0.0 precedence comparator matching Swift/Kotlin `MonokSemverService` (#35 milestone).
 */
export function compareNativeSemver2(
  lhs: string,
  rhs: string,
  bridge: MonokRnNativeModuleInterface | null = registeredBridge
): -1 | 0 | 1 | null {
  if (isNativeServiceAvailable(bridge) && bridge?.compareSemver2) {
    try {
      return bridge.compareSemver2(lhs, rhs);
    } catch {
      // Fall through to pure JS comparator.
    }
  }
  const a = parseRnSemver2(lhs);
  const b = parseRnSemver2(rhs);
  if (!a || !b) return null;
  if (a.major !== b.major) return a.major < b.major ? -1 : 1;
  if (a.minor !== b.minor) return a.minor < b.minor ? -1 : 1;
  if (a.patch !== b.patch) return a.patch < b.patch ? -1 : 1;
  if (a.pre.length === 0 && b.pre.length === 0) return 0;
  if (a.pre.length === 0) return 1;
  if (b.pre.length === 0) return -1;
  const len = Math.min(a.pre.length, b.pre.length);
  for (let i = 0; i < len; i += 1) {
    const x = a.pre[i]!;
    const y = b.pre[i]!;
    if (x === y) continue;
    const xn = RN_SV_NUM.test(x);
    const yn = RN_SV_NUM.test(y);
    if (xn && yn) return Number(x) < Number(y) ? -1 : 1;
    if (xn) return -1;
    if (yn) return 1;
    return x < y ? -1 : 1;
  }
  return a.pre.length === b.pre.length ? 0 : a.pre.length < b.pre.length ? -1 : 1;
}

/**
 * RFC 9110 `Retry-After` `delta-seconds` parser matching Swift/Kotlin `MonokRetryAfterService` (#36).
 */
export function parseNativeRetryAfterSeconds(
  raw: string,
  maxSeconds = 86_400,
  bridge: MonokRnNativeModuleInterface | null = registeredBridge
): number | null {
  if (isNativeServiceAvailable(bridge) && bridge?.parseRetryAfterSeconds) {
    try {
      return bridge.parseRetryAfterSeconds(raw, maxSeconds);
    } catch {
      // Fall through to pure JS parser.
    }
  }
  const trimmed = raw.trim();
  if (!/^\d+$/.test(trimmed)) return null;
  const parsed = Number(trimmed);
  const cap = Number.isFinite(maxSeconds) && maxSeconds >= 0 ? Math.floor(maxSeconds) : 86_400;
  if (!Number.isFinite(parsed)) return cap;
  return Math.min(cap, Math.max(0, parsed));
}

const RN_JP_FORBIDDEN = new Set(['__proto__', 'constructor', 'prototype']);

/**
 * RFC 6901 JSON Pointer parser with prototype-pollution key rejection matching `MonokJsonPointerService` (#37).
 */
export function parseNativeJsonPointer(
  pointer: string,
  bridge: MonokRnNativeModuleInterface | null = registeredBridge
): string[] | null {
  if (isNativeServiceAvailable(bridge) && bridge?.parseJsonPointer) {
    try {
      return bridge.parseJsonPointer(pointer);
    } catch {
      // Fall through to pure JS parser.
    }
  }
  if (pointer === '') return [];
  if (!pointer.startsWith('/')) return null;
  const tokens = pointer.slice(1).split('/').map((t) => t.replace(/~1/g, '/').replace(/~0/g, '~'));
  if (tokens.some((t) => RN_JP_FORBIDDEN.has(t))) return null;
  return tokens;
}

const RN_B64U_ALPHA = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';

/**
 * Pure zero-Buffer RFC 4648 Base64URL UTF-8 encoder matching `MonokBase64UrlService` (#38).
 */
export function encodeNativeBase64UrlUtf8(
  raw: string,
  bridge: MonokRnNativeModuleInterface | null = registeredBridge
): string {
  if (isNativeServiceAvailable(bridge) && bridge?.encodeBase64UrlUtf8) {
    try {
      return bridge.encodeBase64UrlUtf8(raw);
    } catch {
      // Fall through to pure JS encoder.
    }
  }
  const bytes: number[] = [];
  for (let i = 0; i < raw.length; i += 1) {
    let cp = raw.charCodeAt(i);
    if (cp >= 0xd800 && cp <= 0xdbff && i + 1 < raw.length) {
      const n = raw.charCodeAt(i + 1);
      if (n >= 0xdc00 && n <= 0xdfff) {
        cp = 0x10000 + ((cp - 0xd800) << 10) + (n - 0xdc00);
        i += 1;
      }
    }
    if (cp <= 0x7f) bytes.push(cp);
    else if (cp <= 0x7ff) bytes.push(0xc0 | (cp >> 6), 0x80 | (cp & 0x3f));
    else if (cp <= 0xffff) bytes.push(0xe0 | (cp >> 12), 0x80 | ((cp >> 6) & 0x3f), 0x80 | (cp & 0x3f));
    else bytes.push(0xf0 | (cp >> 18), 0x80 | ((cp >> 12) & 0x3f), 0x80 | ((cp >> 6) & 0x3f), 0x80 | (cp & 0x3f));
  }
  let out = '';
  for (let i = 0; i < bytes.length; i += 3) {
    const b0 = bytes[i]!;
    const h1 = i + 1 < bytes.length;
    const h2 = i + 2 < bytes.length;
    const v = (b0 << 16) | ((h1 ? bytes[i + 1]! : 0) << 8) | (h2 ? bytes[i + 2]! : 0);
    out += RN_B64U_ALPHA[(v >> 18) & 63]! + RN_B64U_ALPHA[(v >> 12) & 63]!;
    if (h1) out += RN_B64U_ALPHA[(v >> 6) & 63]!;
    if (h2) out += RN_B64U_ALPHA[v & 63]!;
  }
  return out;
}

/**
 * Pure RFC 9110 safe HTTP header & Cache-Control `max-age` parser matching `MonokHttpHeaderService` (#39).
 */
export function parseNativeCacheControlMaxAge(
  headerValue: string,
  bridge: MonokRnNativeModuleInterface | null = registeredBridge
): number | null {
  if (isNativeServiceAvailable(bridge) && bridge?.parseCacheControlMaxAge) {
    try {
      return bridge.parseCacheControlMaxAge(headerValue);
    } catch {
      // Fall through to pure JS parser.
    }
  }
  if (/[\r\n\0\x7f]/.test(headerValue)) return null;
  for (let i = 0; i < headerValue.length; i += 1) {
    const code = headerValue.charCodeAt(i);
    if (code < 0x20 && code !== 0x09) return null;
  }
  const parts = headerValue.split(',').map((p) => p.trim().toLowerCase());
  if (parts.includes('no-store')) return null;
  for (const part of parts) {
    if (part.startsWith('max-age=')) {
      const raw = part.slice('max-age='.length);
      if (!/^\d+$/.test(raw)) return null;
      const n = Number(raw);
      return Number.isSafeInteger(n) ? n : null;
    }
  }
  return null;
}

function parseRnETag(raw: string): string | null {
  let s = raw.trim();
  if (!s) return null;
  if (s.startsWith('W/')) s = s.slice(2);
  if (s.length < 2 || !s.startsWith('"') || !s.endsWith('"')) return null;
  const inner = s.slice(1, -1);
  for (let i = 0; i < inner.length; i += 1) {
    const code = inner.charCodeAt(i);
    if (code === 0x22 || code === 0x5c || code < 0x21 || code === 0x7f) return null;
  }
  return inner;
}

/**
 * Pure RFC 9110 `If-None-Match` weak matcher matching `MonokETagService` (#40 milestone).
 */
export function matchesNativeIfNoneMatch(
  header: string,
  currentETag: string,
  bridge: MonokRnNativeModuleInterface | null = registeredBridge
): boolean {
  if (isNativeServiceAvailable(bridge) && bridge?.matchesIfNoneMatch) {
    try {
      return bridge.matchesIfNoneMatch(header, currentETag);
    } catch {
      // Fall through to pure JS matcher.
    }
  }
  const h = header.trim();
  if (h === '*') return true;
  const current = parseRnETag(currentETag);
  if (current === null) return false;
  return h.split(',').some((part) => parseRnETag(part) === current);
}

const RN_MIME_TOKEN_RE = /^[a-z0-9!#$&^_.+-]+$/i;
const RN_UNSAFE_INLINE_MIMES = new Set([
  'text/html',
  'text/javascript',
  'text/xml',
  'application/javascript',
  'application/x-javascript',
  'application/xhtml+xml',
  'application/xml',
  'image/svg+xml',
]);

/**
 * Pure RFC 9110 Section 8.3.1 MIME inline-safety guard matching `MonokMimeService` (#41).
 */
export function isNativeSafeInlineMime(
  raw: string,
  bridge: MonokRnNativeModuleInterface | null = registeredBridge
): boolean {
  if (isNativeServiceAvailable(bridge) && bridge?.isSafeInlineMime) {
    try {
      return bridge.isSafeInlineMime(raw);
    } catch {
      // Fall through to pure JS guard.
    }
  }
  const trimmed = raw.trim();
  if (!trimmed) return false;
  const essenceRaw = (trimmed.split(';')[0] ?? '').trim().toLowerCase();
  const slashIdx = essenceRaw.indexOf('/');
  if (slashIdx <= 0 || slashIdx !== essenceRaw.lastIndexOf('/')) return false;
  const type = essenceRaw.slice(0, slashIdx).trim();
  const subtype = essenceRaw.slice(slashIdx + 1).trim();
  if (!RN_MIME_TOKEN_RE.test(type) || !RN_MIME_TOKEN_RE.test(subtype)) return false;
  return !RN_UNSAFE_INLINE_MIMES.has(`${type}/${subtype}`);
}

const RN_LANG_TAG_RE = /^(?:\*|[a-zA-Z]{1,8}(?:-[a-zA-Z0-9]{1,8})*)$/;
const RN_Q_VALUE_RE = /^(?:0(?:\.\d{0,3})?|1(?:\.0{0,3})?)$/;

/**
 * Pure RFC 9110 Section 12.5.4 `Accept-Language` negotiator matching `MonokAcceptLanguageService` (#42).
 */
export function negotiateNativeLanguage(
  header: string,
  supported: readonly string[],
  fallback?: string,
  bridge: MonokRnNativeModuleInterface | null = registeredBridge
): string | null {
  if (isNativeServiceAvailable(bridge) && bridge?.negotiateLanguage) {
    try {
      return bridge.negotiateLanguage(header, [...supported], fallback);
    } catch {
      // Fall through to pure JS negotiator.
    }
  }
  if (supported.length === 0) return fallback ?? null;
  const parsed: Array<{ tag: string; quality: number; order: number }> = [];
  const items = header.trim().split(',');
  for (let i = 0; i < items.length; i += 1) {
    const s = (items[i] ?? '').trim();
    if (!s) continue;
    const parts = s.split(';');
    const tag = (parts[0] ?? '').trim().toLowerCase();
    if (!RN_LANG_TAG_RE.test(tag)) continue;
    let quality = 1;
    let valid = true;
    for (let j = 1; j < parts.length; j += 1) {
      const p = (parts[j] ?? '').trim();
      if (!p) continue;
      const eq = p.indexOf('=');
      if (eq <= 0) {
        valid = false;
        break;
      }
      const k = p.slice(0, eq).trim().toLowerCase();
      const v = p.slice(eq + 1).trim();
      if (k === 'q') {
        if (!RN_Q_VALUE_RE.test(v)) {
          valid = false;
          break;
        }
        quality = Number(v);
      }
    }
    if (valid) parsed.push({ tag, quality, order: i });
  }
  if (parsed.length === 0) return fallback ?? supported[0] ?? null;
  const excluded = new Set(parsed.filter((r) => r.quality === 0).map((r) => r.tag));
  const accepted = parsed
    .filter((r) => r.quality > 0)
    .sort((a, b) => (b.quality !== a.quality ? b.quality - a.quality : a.order - b.order));
  let bestLang: string | null = null;
  let bestQ = -1;
  let bestSpec = -1;
  for (const cand of supported) {
    const lower = cand.trim().toLowerCase();
    if (!lower || excluded.has(lower)) continue;
    const base = lower.split('-')[0] ?? lower;
    if (excluded.has(base) && !accepted.some((r) => r.tag === lower)) continue;
    for (const r of accepted) {
      if (r.tag === '*' && excluded.has('*')) continue;
      const spec =
        r.tag === lower
          ? 3
          : r.tag === '*'
            ? 1
            : lower.startsWith(`${r.tag}-`) || r.tag.startsWith(`${lower}-`)
              ? 2
              : 0;
      if (spec === 0) continue;
      if (r.quality > bestQ || (r.quality === bestQ && spec > bestSpec)) {
        bestQ = r.quality;
        bestSpec = spec;
        bestLang = cand;
      }
    }
  }
  return bestLang ?? fallback ?? null;
}

const RN_ORIGIN_RE = /^(https?):\/\/(\[[0-9a-fA-F:]+\]|[a-zA-Z0-9.-]+)(?::(\d{1,5}))?$/i;

function canonicalizeRnOrigin(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.toLowerCase() === 'null') return null;
  const match = RN_ORIGIN_RE.exec(trimmed);
  if (!match) return null;
  const scheme = match[1]!.toLowerCase();
  const host = match[2]!.toLowerCase();
  if (host.startsWith('.') || host.endsWith('.') || host.includes('..')) return null;
  if (!host.startsWith('[') && !/^[a-z0-9-]+(?:\.[a-z0-9-]+)*$/.test(host)) return null;
  let port: number | null = null;
  if (match[3] !== undefined) {
    const p = Number(match[3]);
    if (!Number.isInteger(p) || p < 1 || p > 65535) return null;
    port = (scheme === 'http' && p === 80) || (scheme === 'https' && p === 443) ? null : p;
  }
  return port === null ? `${scheme}://${host}` : `${scheme}://${host}:${port}`;
}

/**
 * Pure W3C/WHATWG `Origin` triple matcher matching `MonokOriginService` (#43).
 */
export function isNativeAllowedOrigin(
  candidate: string,
  allowlist: readonly string[],
  bridge: MonokRnNativeModuleInterface | null = registeredBridge
): boolean {
  if (isNativeServiceAvailable(bridge) && bridge?.isAllowedOrigin) {
    try {
      return bridge.isAllowedOrigin(candidate, [...allowlist]);
    } catch {
      // Fall through to pure JS matcher.
    }
  }
  const canon = canonicalizeRnOrigin(candidate);
  if (!canon) return false;
  return allowlist.some((entry) => canonicalizeRnOrigin(entry) === canon);
}

/**
 * Pure W3C CSP Level 3 strict-safety check matching `MonokCspPolicyService` (#44).
 */
export function isNativeStrictSafeCsp(
  header: string,
  bridge: MonokRnNativeModuleInterface | null = registeredBridge
): boolean {
  if (isNativeServiceAvailable(bridge) && bridge?.isStrictSafeCsp) {
    try {
      return bridge.isStrictSafeCsp(header);
    } catch {
      // Fall through to pure JS check.
    }
  }
  if (/[\r\n\0\x7f]/.test(header)) return false;
  const seen = new Set<string>();
  const map = new Map<string, string[]>();
  for (const part of header.split(';')) {
    const t = part.trim();
    if (!t) continue;
    const tokens = t.split(/\s+/);
    const name = (tokens[0] ?? '').toLowerCase();
    if (!/^[a-z0-9-]+$/.test(name)) continue;
    if (seen.has(name)) return false;
    seen.add(name);
    map.set(name, tokens.slice(1).map((v) => v.toLowerCase()));
  }
  if (!map.has('default-src')) return false;
  const scripts = map.get('script-src') ?? map.get('default-src') ?? [];
  return !scripts.some((v) => v === "'unsafe-inline'" || v === "'unsafe-eval'" || v === '*' || v === 'data:');
}

/**
 * Pure RFC 9110 §14.1.2 single byte-range parser matching `MonokRangeHeaderService` (#45).
 */
export function parseNativeByteRange(
  header: string,
  totalLength: number,
  bridge: MonokRnNativeModuleInterface | null = registeredBridge
): { start: number; end: number; length: number; contentRange: string } | null {
  if (isNativeServiceAvailable(bridge) && bridge?.parseByteRange) {
    try {
      return bridge.parseByteRange(header, totalLength);
    } catch {
      // Fall through to pure JS parser.
    }
  }
  if (!Number.isSafeInteger(totalLength) || totalLength <= 0) return null;
  const m = /^bytes=(\d*)-(\d*)$/i.exec(header.trim());
  if (!m) return null;
  const sRaw = m[1] ?? '';
  const eRaw = m[2] ?? '';
  if (!sRaw && !eRaw) return null;
  let start: number;
  let end: number;
  if (!sRaw) {
    const suffix = Number(eRaw);
    if (!Number.isSafeInteger(suffix) || suffix <= 0) return null;
    start = Math.max(0, totalLength - suffix);
    end = totalLength - 1;
  } else {
    start = Number(sRaw);
    if (!Number.isSafeInteger(start) || start < 0 || start >= totalLength) return null;
    if (!eRaw) {
      end = totalLength - 1;
    } else {
      end = Number(eRaw);
      if (!Number.isSafeInteger(end) || end < start) return null;
      end = Math.min(end, totalLength - 1);
    }
  }
  return { start, end, length: end - start + 1, contentRange: `bytes ${start}-${end}/${totalLength}` };
}

/**
 * Pure RFC 8288 `Link:` `rel="next"` extractor matching `MonokLinkHeaderService` (#46).
 */
export function getNativeNextLinkUrl(
  header: string,
  bridge: MonokRnNativeModuleInterface | null = registeredBridge
): string | null {
  if (isNativeServiceAvailable(bridge) && bridge?.getNextLinkUrl) {
    try {
      return bridge.getNextLinkUrl(header);
    } catch {
      // Fall through to pure JS parser.
    }
  }
  if (/[\r\n\0\x7f]/.test(header)) return null;
  const splitQA = (input: string, delim: string): string[] => {
    const out: string[] = [];
    let buf = '';
    let q = false;
    let esc = false;
    for (let i = 0; i < input.length; i += 1) {
      const ch = input[i]!;
      if (esc) { buf += ch; esc = false; continue; }
      if (ch === '\\' && q) { buf += ch; esc = true; continue; }
      if (ch === '"') q = !q;
      if (ch === delim && !q) { out.push(buf); buf = ''; } else buf += ch;
    }
    out.push(buf);
    return out;
  };
  for (const entry of splitQA(header, ',')) {
    const secs = splitQA(entry.trim(), ';');
    const urlPart = (secs[0] ?? '').trim();
    if (!urlPart.startsWith('<') || !urlPart.endsWith('>')) continue;
    const url = urlPart.slice(1, -1).trim();
    if (!url || /^(?:javascript|data|vbscript):/i.test(url)) continue;
    for (let i = 1; i < secs.length; i += 1) {
      const seg = (secs[i] ?? '').trim();
      const eq = seg.indexOf('=');
      if (eq <= 0) continue;
      if (seg.slice(0, eq).trim().toLowerCase() === 'rel') {
        const rawVal = seg.slice(eq + 1).trim();
        const val = rawVal.length >= 2 && rawVal.startsWith('"') && rawVal.endsWith('"') ? rawVal.slice(1, -1) : rawVal;
        if (val.toLowerCase().split(/\s+/).includes('next')) return url;
      }
    }
  }
  return null;
}

/**
 * Pure RFC 9110 §12.5.3 `Accept-Encoding` negotiator matching `MonokEncodingService` (#47).
 */
export function negotiateNativeEncoding(
  header: string,
  supported: readonly string[] = ['br', 'gzip', 'identity'],
  bridge: MonokRnNativeModuleInterface | null = registeredBridge
): string | null {
  if (isNativeServiceAvailable(bridge) && bridge?.negotiateEncoding) {
    try {
      return bridge.negotiateEncoding(header, [...supported]);
    } catch {
      // Fall through to pure JS negotiator.
    }
  }
  if (supported.length === 0) return null;
  if (!header.trim()) return 'identity';
  if (/[\r\n\0\x7f]/.test(header)) return null;
  const qRe = /^(?:0(?:\.\d{0,3})?|1(?:\.0{0,3})?)$/;
  const weights = new Map<string, number>();
  for (const rawItem of header.split(',')) {
    const item = rawItem.trim();
    if (!item) continue;
    const parts = item.split(';');
    const coding = (parts[0] ?? '').trim().toLowerCase();
    if (!/^(?:\*|[a-z0-9-]+)$/.test(coding)) continue;
    let q = 1;
    let ok = true;
    for (let i = 1; i < parts.length; i += 1) {
      const p = (parts[i] ?? '').trim();
      if (!p) continue;
      const eq = p.indexOf('=');
      if (eq <= 0) { ok = false; break; }
      const k = p.slice(0, eq).trim().toLowerCase();
      const v = p.slice(eq + 1).trim();
      if (k === 'q') { if (!qRe.test(v)) { ok = false; break; } q = Number(v); }
    }
    if (ok) weights.set(coding, q);
  }
  let best: string | null = null;
  let bestQ = -1;
  const wildQ = weights.get('*');
  for (const cand of supported) {
    const lower = cand.trim().toLowerCase();
    if (!lower) continue;
    const explicit = weights.get(lower);
    const eff = explicit !== undefined ? explicit : (wildQ !== undefined ? wildQ : (lower === 'identity' ? 0.0001 : 0));
    if (eff <= 0) continue;
    if (eff > bestQ) { bestQ = eff; best = cand; }
  }
  return best;
}

/**
 * Pure RFC 6797 `Strict-Transport-Security` preload eligibility check matching `MonokHstsService` (#48).
 */
export function isNativeHstsPreloadEligible(
  header: string,
  bridge: MonokRnNativeModuleInterface | null = registeredBridge
): boolean {
  if (isNativeServiceAvailable(bridge) && bridge?.isHstsPreloadEligible) {
    try {
      return Boolean(bridge.isHstsPreloadEligible(header));
    } catch {
      // Fall through to pure JS check.
    }
  }
  if (/[\x00-\x1f\x7f]/.test(header)) return false;
  const trimmed = header.trim();
  if (!trimmed) return false;
  let maxAge = -1;
  let hasAge = false;
  let includeSub = false;
  let preload = false;
  const seen = new Set<string>();
  for (const rawPart of trimmed.split(';')) {
    const part = rawPart.trim();
    if (!part) continue;
    const eq = part.indexOf('=');
    const name = (eq === -1 ? part : part.slice(0, eq)).trim().toLowerCase();
    if (!name || seen.has(name)) return false;
    seen.add(name);
    if (name === 'max-age') {
      if (eq === -1) return false;
      let val = part.slice(eq + 1).trim();
      if (val.length >= 2 && val.startsWith('"') && val.endsWith('"')) val = val.slice(1, -1);
      if (!/^\d+$/.test(val)) return false;
      const num = Number(val);
      if (!Number.isSafeInteger(num) || num < 0) return false;
      maxAge = num;
      hasAge = true;
    } else if (name === 'includesubdomains') {
      if (eq !== -1) return false;
      includeSub = true;
    } else if (name === 'preload') {
      if (eq !== -1) return false;
      preload = true;
    }
  }
  return hasAge && maxAge >= 31_536_000 && includeSub && preload;
}

/**
 * Pure RFC 9110 §12.5.5 `Vary:` header merger matching `MonokVaryService` (#49).
 */
export function mergeNativeVaryHeaders(
  first: string,
  second: string,
  bridge: MonokRnNativeModuleInterface | null = registeredBridge
): string | null {
  if (isNativeServiceAvailable(bridge) && bridge?.mergeVaryHeaders) {
    try {
      return bridge.mergeVaryHeaders(first, second);
    } catch {
      // Fall through to pure JS merger.
    }
  }
  const tokenRe = /^[!#$%&'*+\-.^_`|~0-9A-Za-z]+$/;
  const seen = new Set<string>();
  const out: string[] = [];
  for (const h of [first, second]) {
    if (!h) continue;
    if (/[\x00-\x1f\x7f]/.test(h)) return null;
    for (const raw of h.split(',')) {
      const tok = raw.trim();
      if (!tok) continue;
      if (tok === '*') return '*';
      if (!tokenRe.test(tok)) return null;
      const lower = tok.toLowerCase();
      if (!seen.has(lower)) {
        seen.add(lower);
        out.push(lower);
      }
    }
  }
  return out.join(', ');
}

/**
 * Pure RFC 9110 §15 retryable HTTP status check matching `MonokHttpStatusService` (#50 milestone).
 */
export function isNativeRetryableHttpStatus(
  code: number,
  bridge: MonokRnNativeModuleInterface | null = registeredBridge
): boolean {
  if (isNativeServiceAvailable(bridge) && bridge?.isRetryableHttpStatus) {
    try {
      return Boolean(bridge.isRetryableHttpStatus(code));
    } catch {
      // Fall through to pure JS check.
    }
  }
  return (
    Number.isInteger(code) &&
    (code === 408 || code === 425 || code === 429 || code === 500 || code === 502 || code === 503 || code === 504)
  );
}
