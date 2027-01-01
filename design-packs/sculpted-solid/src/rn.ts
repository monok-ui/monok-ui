import type { ColorMode, DesignPackModeTokens, ElevationSpec } from '@monok-ui/tokens';
import { designPackTokens, resolveDesignPackTokens } from './generated-tokens.js';

export type SolidPresetName = 'crisp' | 'matte' | 'warm';
export type SolidButtonVariant = 'primary' | 'ink' | 'surface' | 'ghost' | 'danger';
export type SolidButtonSize = 'sm' | 'md' | 'lg';

export interface RnStyleRecord {
  [key: string]: unknown;
}

/**
 * Compact static RN layout styles defined ONCE (eliminates 6x preset/mode duplication).
 */
export const solidStaticRnStyles = {
  buttonRoot: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  } as RnStyleRecord,
  buttonSizes: {
    sm: { container: { height: 30, paddingHorizontal: 12 }, text: { fontSize: 12, fontWeight: '600' } },
    md: { container: { height: 36, paddingHorizontal: 16 }, text: { fontSize: 13, fontWeight: '600' } },
    lg: { container: { height: 44, paddingHorizontal: 20 }, text: { fontSize: 14, fontWeight: '600' } },
  } as Record<SolidButtonSize, { container: RnStyleRecord; text: RnStyleRecord }>,
  switchRoot: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  } as RnStyleRecord,
  switchTrack: {
    width: 48,
    height: 28,
    padding: 2,
    borderRadius: 9999,
    justifyContent: 'center',
  } as RnStyleRecord,
  switchThumb: {
    width: 24,
    height: 24,
    borderRadius: 9999,
    backgroundColor: '#FFFFFF',
  } as RnStyleRecord,
  dialogBackdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'flex-end',
  } as RnStyleRecord,
  dialogContent: {
    padding: 20,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  } as RnStyleRecord,
  dialogGrabber: {
    width: 38,
    height: 4.5,
    borderRadius: 9999,
    alignSelf: 'center',
    marginBottom: 10,
  } as RnStyleRecord,
  tabsList: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 4,
    gap: 4,
  } as RnStyleRecord,
  tabsTrigger: {
    paddingVertical: 7,
    paddingHorizontal: 14,
  } as RnStyleRecord,
} as const;

function pickShadow(spec: ElevationSpec | string | undefined): RnStyleRecord {
  if (!spec || typeof spec === 'string') return {};
  return spec.rn as unknown as RnStyleRecord;
}

export { designPackTokens };

export function resolveSolidTokens(
  preset: SolidPresetName = 'crisp',
  mode: ColorMode = 'light'
): DesignPackModeTokens {
  return resolveDesignPackTokens(preset, mode);
}

export function getSolidButtonRnStyles(
  tokens: DesignPackModeTokens,
  options: {
    variant: SolidButtonVariant;
    size: SolidButtonSize;
    completed?: boolean;
    disabled?: boolean;
    pressed?: boolean;
    isIos?: boolean;
  }
): { containerStyle: RnStyleRecord; textStyle: RnStyleRecord } {
  const sizeSpec = solidStaticRnStyles.buttonSizes[options.size];
  const baseContainer: RnStyleRecord = {
    ...solidStaticRnStyles.buttonRoot,
    ...sizeSpec.container,
    borderRadius: tokens.radii.button ?? 9999,
  };
  const baseText: RnStyleRecord = { ...sizeSpec.text };

  if (options.completed) {
    baseContainer.backgroundColor = tokens.colors.successBackground;
    baseText.color = tokens.colors.successForeground;
  } else if (options.variant === 'primary') {
    baseContainer.backgroundColor = tokens.colors.actionBackground;
    Object.assign(baseContainer, pickShadow(tokens.elevations.primaryButton));
    baseText.color = tokens.colors.actionForeground;
  } else if (options.variant === 'ink') {
    baseContainer.backgroundColor = tokens.colors.inkBottom;
    Object.assign(baseContainer, pickShadow(tokens.elevations.inkButton));
    baseText.color = tokens.colors.inkForeground;
  } else if (options.variant === 'danger') {
    baseContainer.backgroundColor = tokens.colors.danger;
    baseText.color = tokens.colors.surface;
  } else if (options.variant === 'surface') {
    baseContainer.backgroundColor = tokens.colors.surface;
    baseContainer.borderWidth = 1;
    baseContainer.borderColor = tokens.colors.border;
    Object.assign(baseContainer, pickShadow(tokens.elevations.card));
    baseText.color = tokens.colors.fgPrimary;
  } else {
    baseContainer.backgroundColor = 'transparent';
    baseText.color = tokens.colors.fgPrimary;
  }

  if (options.disabled) {
    baseContainer.opacity = 0.45;
  }
  if (options.pressed && options.isIos) {
    baseContainer.transform = [{ scale: 0.96 }];
  }

  return { containerStyle: baseContainer, textStyle: baseText };
}

export function getSolidSwitchRnStyles(
  tokens: DesignPackModeTokens,
  options: { checked: boolean; pressed: boolean; disabled: boolean }
): {
  rootStyle: RnStyleRecord;
  trackStyle: RnStyleRecord;
  thumbStyle: RnStyleRecord;
  labelStyle: RnStyleRecord;
} {
  const thumbWidth = options.pressed ? 29 : 24;
  const thumbOffset = options.checked ? (options.pressed ? 15 : 20) : 0;

  return {
    rootStyle: {
      ...solidStaticRnStyles.switchRoot,
      ...(options.disabled ? { opacity: 0.45 } : undefined),
    },
    trackStyle: {
      ...solidStaticRnStyles.switchTrack,
      backgroundColor: options.checked ? tokens.colors.actionBackground : tokens.colors.controlBorder,
    },
    thumbStyle: {
      ...solidStaticRnStyles.switchThumb,
      ...pickShadow(tokens.elevations.thumb),
      width: thumbWidth,
      transform: [{ translateX: thumbOffset }],
    },
    labelStyle: {
      fontSize: tokens.typography.sizes.md ?? 14,
      fontWeight: '500',
      color: tokens.colors.fgPrimary,
    },
  };
}

export function getSolidSheetRnStyles(tokens: DesignPackModeTokens): {
  backdropStyle: RnStyleRecord;
  contentStyle: RnStyleRecord;
  grabberStyle: RnStyleRecord;
  titleStyle: RnStyleRecord;
  descriptionStyle: RnStyleRecord;
} {
  return {
    backdropStyle: {
      ...solidStaticRnStyles.dialogBackdrop,
      backgroundColor: tokens.colors.backdrop,
    },
    contentStyle: {
      ...solidStaticRnStyles.dialogContent,
      backgroundColor: tokens.colors.surface,
      ...pickShadow(tokens.elevations.floating),
    },
    grabberStyle: {
      ...solidStaticRnStyles.dialogGrabber,
      backgroundColor: tokens.colors.border,
    },
    titleStyle: {
      fontSize: 16,
      fontWeight: '700',
      color: tokens.colors.fgPrimary,
    },
    descriptionStyle: {
      fontSize: 13,
      color: tokens.colors.fgSecondary,
      marginTop: 6,
      marginBottom: 14,
    },
  };
}

export function getSolidTabsRnStyles(
  tokens: DesignPackModeTokens,
  active: boolean
): {
  listStyle: RnStyleRecord;
  triggerStyle: RnStyleRecord;
  triggerTextStyle: RnStyleRecord;
} {
  const radius = tokens.radii.control ?? 12;
  return {
    listStyle: {
      ...solidStaticRnStyles.tabsList,
      alignSelf: 'flex-start',
      maxWidth: '100%',
      borderRadius: radius,
      backgroundColor: tokens.colors.well,
    },
    triggerStyle: {
      ...solidStaticRnStyles.tabsTrigger,
      borderRadius: Math.max(4, radius - 3),
      backgroundColor: active ? tokens.colors.surface : 'transparent',
      ...(active ? pickShadow(tokens.elevations.card) : undefined),
    },
    triggerTextStyle: {
      fontSize: 13,
      fontWeight: '600',
      color: active ? tokens.colors.fgPrimary : tokens.colors.fgSecondary,
    },
  };
}

export type SolidBadgeTone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger' | 'solid' | 'ink';

export function getSolidCardRnStyles(
  tokens: DesignPackModeTokens,
  elevation: 'default' | 'flat' | 'floating' = 'default'
): RnStyleRecord {
  const base: RnStyleRecord = {
    backgroundColor: elevation === 'flat' ? tokens.colors.hover : tokens.colors.surface,
    borderRadius: tokens.radii.card ?? 22,
    borderWidth: 1,
    borderColor: tokens.colors.border,
    padding: tokens.spacing['5'] ?? 20,
  };
  if (elevation === 'floating') {
    Object.assign(base, pickShadow(tokens.elevations.floating));
  } else if (elevation === 'default') {
    Object.assign(base, pickShadow(tokens.elevations.card));
  }
  return base;
}

export function getSolidBadgeRnStyles(
  tokens: DesignPackModeTokens,
  tone: SolidBadgeTone = 'neutral'
): { containerStyle: RnStyleRecord; textStyle: RnStyleRecord } {
  let backgroundColor = tokens.colors.well;
  let color = tokens.colors.fgPrimary;
  let borderColor: string | undefined;
  if (tone === 'accent') {
    backgroundColor = tokens.colors.actionSoft ?? tokens.colors.well;
    color = tokens.colors.actionText ?? tokens.colors.actionBackground ?? tokens.colors.fgPrimary;
  } else if (tone === 'success') {
    backgroundColor = tokens.colors.successSoft ?? tokens.colors.well;
    color = tokens.colors.fgPrimary;
    borderColor = tokens.colors.successAccent;
  } else if (tone === 'warning') {
    backgroundColor = tokens.colors.amberSoft ?? tokens.colors.well;
    color = tokens.colors.fgPrimary;
    borderColor = tokens.colors.amber;
  } else if (tone === 'danger') {
    backgroundColor = 'rgba(196, 52, 30, 0.12)';
    color = tokens.colors.fgPrimary;
    borderColor = tokens.colors.danger;
  } else if (tone === 'solid') {
    backgroundColor = tokens.colors.actionBackground ?? tokens.colors.well;
    color = tokens.colors.actionForeground ?? '#FFFFFF';
  } else if (tone === 'ink') {
    backgroundColor = tokens.colors.inkBottom ?? tokens.colors.fgPrimary;
    color = tokens.colors.inkForeground ?? '#FFFFFF';
  }
  return {
    containerStyle: {
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'flex-start',
      height: 22,
      paddingHorizontal: 9,
      borderRadius: 9999,
      backgroundColor,
      ...(borderColor ? { borderWidth: 1, borderColor } : undefined),
    },
    textStyle: {
      fontSize: 11,
      fontWeight: '600',
      color,
    },
  };
}

export function getSolidCheckboxRnStyles(
  tokens: DesignPackModeTokens,
  options: { checked: boolean; indeterminate: boolean; pressed: boolean; disabled: boolean }
): {
  rootStyle: RnStyleRecord;
  controlStyle: RnStyleRecord;
  indicatorStyle: RnStyleRecord;
  labelStyle: RnStyleRecord;
} {
  const active = options.checked || options.indeterminate;
  return {
    rootStyle: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 9,
      ...(options.disabled ? { opacity: 0.45 } : undefined),
    },
    controlStyle: {
      width: 20,
      height: 20,
      borderRadius: 6,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: active ? 0 : 1.5,
      borderColor: tokens.colors.controlBorder,
      backgroundColor: active ? tokens.colors.actionBackground : tokens.colors.surface,
      ...(options.pressed ? { transform: [{ scale: 0.9 }] } : undefined),
    },
    indicatorStyle: {
      color: tokens.colors.actionForeground,
      fontSize: 12,
      fontWeight: '800',
    },
    labelStyle: {
      fontSize: tokens.typography.sizes.md ?? 14,
      fontWeight: '500',
      color: tokens.colors.fgPrimary,
    },
  };
}

export function getSolidInputRnStyles(
  tokens: DesignPackModeTokens,
  options: { focused: boolean; invalid: boolean; disabled: boolean }
): {
  rootStyle: RnStyleRecord;
  labelStyle: RnStyleRecord;
  fieldStyle: RnStyleRecord;
  inputStyle: RnStyleRecord;
  descriptionStyle: RnStyleRecord;
} {
  return {
    rootStyle: {
      flexDirection: 'column',
      gap: 6,
      ...(options.disabled ? { opacity: 0.5 } : undefined),
    },
    labelStyle: {
      fontSize: 13,
      fontWeight: '600',
      color: tokens.colors.fgPrimary,
    },
    fieldStyle: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      height: 44,
      paddingHorizontal: 12,
      borderRadius: tokens.radii.control ?? 12,
      borderWidth: 1,
      borderColor: options.invalid
        ? tokens.colors.danger
        : options.focused
          ? tokens.colors.accent
          : tokens.colors.controlBorder,
      backgroundColor: options.disabled ? tokens.colors.well : tokens.colors.surface,
    },
    inputStyle: {
      flex: 1,
      height: '100%',
      // Android adds its own padding to text fields.
      padding: 0,
      fontSize: 15,
      color: tokens.colors.fgPrimary,
    },
    descriptionStyle: {
      fontSize: 13,
      lineHeight: 18,
      color: tokens.colors.fgSecondary,
    },
  };
}

/** Panels, rows and messages shared by the popup components. */
export function getSolidPopupRnStyles(tokens: DesignPackModeTokens) {
  const { colors, radii, elevations } = tokens;
  return {
    panel: {
      backgroundColor: colors.surface,
      borderRadius: radii.inner ?? 13,
      borderWidth: 1,
      borderColor: colors.border,
      ...pickShadow(elevations.floating),
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      // 44 is the smallest comfortable touch target.
      minHeight: 44,
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: 8,
    },
    rowActive: { backgroundColor: colors.well },
    rowText: { fontSize: 15, color: colors.fgPrimary },
    danger: { color: colors.danger },
    secondary: { fontSize: 13, lineHeight: 18, color: colors.fgSecondary },
    label: { fontSize: 13, fontWeight: '600', color: colors.fgPrimary },
    error: { fontSize: 13, fontWeight: '500', color: colors.danger },
    check: { fontSize: 15, fontWeight: '700', color: colors.actionText },
    separator: { height: 1, marginVertical: 5, backgroundColor: colors.border },
    trigger: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 10,
      height: 44,
      paddingHorizontal: 12,
      borderRadius: radii.control ?? 12,
      borderWidth: 1,
      borderColor: colors.controlBorder,
      backgroundColor: colors.surface,
    },
    triggerOpen: { borderColor: colors.accent },
    chevron: {
      width: 7,
      height: 7,
      marginTop: -4,
      marginRight: 4,
      borderRightWidth: 1.5,
      borderBottomWidth: 1.5,
      borderColor: colors.fgSecondary,
      transform: [{ rotate: '45deg' }],
    },
    triggerInvalid: { borderColor: colors.danger },
    tooltip: {
      maxWidth: 280,
      paddingHorizontal: 10,
      paddingVertical: 7,
      borderRadius: 8,
      backgroundColor: colors.inkBottom,
    },
    tooltipText: { fontSize: 13, color: colors.inkForeground },
    dialog: {
      width: '100%',
      backgroundColor: colors.surface,
      borderRadius: radii.card ?? 22,
      padding: 22,
      ...pickShadow(elevations.floating),
    },
    dialogTitle: { fontSize: 18, fontWeight: '700', color: colors.fgPrimary },
    close: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
    toastClose: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
    toast: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      paddingVertical: 8,
      paddingLeft: 14,
      paddingRight: 6,
    },
  } satisfies Record<string, RnStyleRecord>;
}

/** Bars and buttons that float over the page. */
export function getSolidBarRnStyles(tokens: DesignPackModeTokens): RnStyleRecord {
  return {
    backgroundColor: tokens.colors.surface,
    borderWidth: 1,
    borderColor: tokens.colors.border,
    ...pickShadow(tokens.elevations.card),
  };
}

/** Active selection fill inside a floating bar (chosen tab pill, pressed toolbar item). */
export function getSolidBarSelectionRnStyles(tokens: DesignPackModeTokens): RnStyleRecord {
  return {
    backgroundColor: tokens.colors.actionSoft ?? tokens.colors.well,
  };
}

/** Sculpted Solid for `<MonokNativeProvider design>`. */
export const solidNativeDesign = {
  id: 'solid',
  defaultPreset: designPackTokens.defaultPreset,
  resolveTokens: resolveDesignPackTokens,
  button: getSolidButtonRnStyles,
  switch: getSolidSwitchRnStyles,
  sheet: getSolidSheetRnStyles,
  tabs: getSolidTabsRnStyles,
  card: getSolidCardRnStyles,
  bar: getSolidBarRnStyles,
  barSelection: getSolidBarSelectionRnStyles,
  badge: getSolidBadgeRnStyles,
  checkbox: getSolidCheckboxRnStyles,
  input: getSolidInputRnStyles,
  popup: getSolidPopupRnStyles,
};
