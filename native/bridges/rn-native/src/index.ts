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

export interface MonokRnNativeModuleInterface {
  isAvailable(): boolean;
  triggerHaptic(style: HapticStyle): boolean;
  presentActionSheet(request: ActionSheetRequest): Promise<boolean>;
  dismissActionSheet(presentationId: string): void;
  presentAlert?(request: AlertRequest): Promise<AlertOutcome>;
  presentDatePicker?(request: DatePickerRequest): Promise<DatePickerResult>;
  presentShare?(request: ShareRequest): Promise<ShareOutcome>;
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
