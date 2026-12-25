import type { ColorMode, DesignPackModeTokens, ElevationSpec } from '@monok-ui/tokens';
import { designPackTokens, resolveDesignPackTokens } from './generated-tokens.js';

export type SolidPresetName = 'crisp' | 'matte' | 'warm';
export type SolidButtonVariant = 'primary' | 'ink' | 'surface' | 'ghost';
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
  } else if (options.variant === 'surface') {
    baseContainer.backgroundColor = tokens.colors.surface;
    Object.assign(baseContainer, pickShadow(tokens.elevations.card));
    baseText.color = tokens.colors.fgPrimary;
  } else {
    baseContainer.backgroundColor = 'transparent';
    baseText.color = tokens.colors.fgSecondary;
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
      backgroundColor: options.checked ? tokens.colors.successAccent : tokens.colors.well,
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

export type SolidBadgeTone = 'neutral' | 'accent' | 'success' | 'solid' | 'ink';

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
  if (tone === 'accent') {
    backgroundColor = tokens.colors.actionSoft ?? tokens.colors.well;
    color = tokens.colors.actionBackground ?? tokens.colors.fgPrimary;
  } else if (tone === 'success') {
    backgroundColor = tokens.colors.successSoft ?? tokens.colors.well;
    color = tokens.colors.successBackground ?? tokens.colors.fgPrimary;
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
      height: 22,
      paddingHorizontal: 9,
      borderRadius: 9999,
      backgroundColor,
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
      borderColor: tokens.colors.border,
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
      fontSize: 12.5,
      fontWeight: '600',
      color: tokens.colors.fgPrimary,
    },
    fieldStyle: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      height: 40,
      paddingHorizontal: 12,
      borderRadius: tokens.radii.control ?? 12,
      borderWidth: 1,
      borderColor: options.invalid
        ? '#C4341E'
        : options.focused
          ? tokens.colors.accent
          : tokens.colors.border,
      backgroundColor: options.focused ? tokens.colors.surface : tokens.colors.well,
    },
    inputStyle: {
      flex: 1,
      fontSize: tokens.typography.sizes.md ?? 14,
      color: tokens.colors.fgPrimary,
    },
    descriptionStyle: {
      fontSize: 12,
      color: options.invalid ? '#C4341E' : tokens.colors.fgSecondary,
    },
  };
}
