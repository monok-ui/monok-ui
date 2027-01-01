import type { ColorMode, DesignPackModeTokens } from '@monok-ui/tokens';
import { nativeTokens } from './generated-tokens.js';

type NativeStyle = Record<string, unknown>;
export type GlassPresetName = keyof typeof nativeTokens;

export interface LiquidGlassOptions {
  /**
   * Draws a blur that fills a panel, from any blur library. Without it, panels are opaque.
   * The pack puts its own tone over the blur, so it looks the same on iOS and Android.
   */
  renderBlur?: (props: { target: { current: any }; mode: ColorMode }) => any;
  /** The library's component for the content to blur, if it needs one. */
  BlurTarget?: unknown;
}

const FILL = 9999;
const SIZES = {
  sm: { height: 34, paddingHorizontal: 14, fontSize: 15 },
  md: { height: 44, paddingHorizontal: 18, fontSize: 17 },
  lg: { height: 50, paddingHorizontal: 22, fontSize: 17 },
};
const text = (fontSize: number, lineHeight: number, color: string | undefined, fontWeight = '400'): NativeStyle => ({
  fontSize,
  lineHeight,
  color,
  fontWeight,
});

/** The tone over a blur. Text on it has 4.5:1 contrast, whatever is behind. */
const TONE: Record<ColorMode, { panel: string; control: string }> = {
  light: { panel: 'rgba(255, 255, 255, 0.82)', control: 'rgba(255, 255, 255, 0.52)' },
  dark: { panel: 'rgba(30, 30, 30, 0.86)', control: 'rgba(41, 41, 41, 0.69)' },
};
const modeOf = (tokens: DesignPackModeTokens): ColorMode => (tokens.colors.fgPrimary === '#FFFFFF' ? 'dark' : 'light');

/** Light along the top and bottom edge, a hairline around, and the shadow. */
function glassEdge(tokens: DesignPackModeTokens, shadow: 'glass' | 'panel'): NativeStyle {
  const { glassLight, glassEdge: edge } = tokens.colors;
  const { shadows } = tokens as DesignPackModeTokens & { shadows: Record<string, string> };
  return {
    // No blur in an inset shadow: under 1 pixel it crashes Android before React Native 0.79.
    boxShadow: [
      `inset 0 1px 0 -0.25px ${glassLight}`,
      `inset 0 -1px 0 -0.25px ${glassLight}`,
      `0 0 0 0.5px ${edge}`,
      shadows[shadow],
    ].join(', '),
  };
}

/** Liquid Glass for `<MonokNativeProvider design={liquidGlass()}>`. */
export function liquidGlass({ renderBlur, BlurTarget }: LiquidGlassOptions = {}) {
  const card = (tokens: DesignPackModeTokens, elevation = 'default'): NativeStyle => ({
    padding: 20,
    borderRadius: tokens.radii.card,
    backgroundColor: elevation === 'flat' ? tokens.colors.well : tokens.colors.content,
    ...(elevation === 'floating' ? glassEdge(tokens, 'panel') : undefined),
  });
  const panel = (tokens: DesignPackModeTokens): NativeStyle => ({
    backgroundColor: renderBlur ? TONE[modeOf(tokens)].panel : tokens.colors.glassOpaque,
    ...glassEdge(tokens, 'panel'),
  });
  const field = (tokens: DesignPackModeTokens): NativeStyle => ({
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 44,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: tokens.colors.hairline,
    borderRadius: tokens.radii.control,
    backgroundColor: tokens.colors.content,
  });

  return {
    id: 'glass',
    defaultPreset: 'frost',
    renderBlur,
    BlurTarget,
    resolveTokens: (preset: string | undefined, mode: ColorMode) =>
      ((nativeTokens as Record<string, Record<string, unknown>>)[preset ?? 'frost'] ?? nativeTokens.frost)[
        mode
      ] as DesignPackModeTokens,

    button(
      tokens: DesignPackModeTokens,
      { variant, size, completed, disabled, pressed }: {
        variant: 'primary' | 'ink' | 'surface' | 'ghost' | 'danger';
        size: 'sm' | 'md' | 'lg';
        completed?: boolean;
        disabled?: boolean;
        pressed?: boolean;
      }
    ) {
      const { colors } = tokens;
      const { fontSize, ...box } = SIZES[size];
      const [backgroundColor, color] = completed
        ? [colors.successBackground, colors.successForeground]
        : {
            primary: [colors.actionBackground, colors.actionForeground],
            ink: [colors.inkBottom, colors.inkForeground],
            danger: [colors.dangerBackground, colors.dangerForeground],
            surface: [renderBlur ? TONE[modeOf(tokens)].control : colors.glassOpaque, colors.fgPrimary],
            ghost: ['transparent', colors.actionText],
          }[variant];
      return {
        containerStyle: {
          ...box,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 6,
          borderRadius: FILL,
          backgroundColor,
          ...(variant === 'ghost' && !completed ? undefined : glassEdge(tokens, 'glass')),
          opacity: disabled ? 0.45 : 1,
          transform: [{ scale: pressed ? 1.045 : 1 }],
        },
        textStyle: { ...text(fontSize, 22, color, '500'), opacity: pressed ? 0.6 : 1 },
      };
    },

    switch(
      tokens: DesignPackModeTokens,
      { checked, pressed, disabled }: { checked: boolean; pressed: boolean; disabled: boolean }
    ) {
      const { colors } = tokens;
      const { shadows } = tokens as DesignPackModeTokens & { shadows: Record<string, string> };
      return {
        rootStyle: { flexDirection: 'row', alignItems: 'center', gap: 10, opacity: disabled ? 0.5 : 1 },
        trackStyle: {
          width: 63,
          height: 28,
          padding: 2,
          borderRadius: FILL,
          backgroundColor: checked ? colors.successAccent : colors.track,
        },
        thumbStyle: {
          width: 37,
          height: 24,
          borderRadius: FILL,
          // Held, it lifts off the track and lets its color through.
          backgroundColor: pressed ? 'rgba(255, 255, 255, 0.35)' : colors.knob,
          boxShadow: pressed
            ? `inset 0 1px 0 ${colors.glassLight}, inset 0 -1px 0 ${colors.glassLight}, 0 0 0 0.5px ${colors.glassEdge}, 0 4px 12px rgba(0, 0, 0, 0.14)`
            : shadows.knob,
          transform: [
            { translateX: checked ? 22 : 0 },
            { scaleX: pressed ? 1.568 : 1 },
            { scaleY: pressed ? 1.597 : 1 },
          ],
        },
        labelStyle: text(17, 22, colors.fgPrimary),
      };
    },

    sheet: (tokens: DesignPackModeTokens) => ({
      backdropStyle: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        justifyContent: 'flex-end',
        backgroundColor: tokens.colors.backdrop,
      },
      contentStyle: { margin: 8, padding: 20, paddingTop: 6, borderRadius: tokens.radii.panel, ...panel(tokens) },
      grabberStyle: { width: 36, height: 5, borderRadius: FILL, backgroundColor: tokens.colors.track },
      titleStyle: text(17, 22, tokens.colors.fgPrimary, '600'),
      descriptionStyle: { ...text(15, 20, tokens.colors.glassSecondary), marginTop: 4, marginBottom: 16 },
    }),

    tabs: (tokens: DesignPackModeTokens, active: boolean) => ({
      listStyle: {
        flexDirection: 'row',
        alignSelf: 'flex-start',
        maxWidth: '100%',
        padding: 2,
        borderRadius: 20,
        backgroundColor: tokens.colors.well,
      },
      triggerStyle: {
        minHeight: 36,
        justifyContent: 'center',
        paddingHorizontal: 16,
        borderRadius: 18,
        backgroundColor: active ? tokens.colors.segment : 'transparent',
        boxShadow: active ? '0 1px 10px rgba(0, 0, 0, 0.1)' : undefined,
      },
      triggerTextStyle: text(15, 20, tokens.colors.fgPrimary, '500'),
    }),

    card,

    bar: (tokens: DesignPackModeTokens): NativeStyle => ({
      backgroundColor: renderBlur ? TONE[modeOf(tokens)].control : tokens.colors.glassOpaque,
      ...glassEdge(tokens, 'glass'),
    }),
    sheetPushesApp: false,

    badge(
      tokens: DesignPackModeTokens,
      tone: 'neutral' | 'accent' | 'success' | 'warning' | 'danger' | 'solid' | 'ink' = 'neutral'
    ) {
      const { colors } = tokens;
      const [backgroundColor, color] = {
        neutral: [colors.wellStrong, colors.fgPrimary],
        accent: [colors.actionSoft, colors.actionSoftText],
        success: [colors.successSoft, colors.successSoftText],
        warning: ['rgba(255, 149, 0, 0.22)', colors.fgPrimary],
        danger: [colors.dangerSoft, colors.dangerSoftText],
        solid: [colors.actionBackground, colors.actionForeground],
        ink: [colors.inkBottom, colors.inkForeground],
      }[tone];
      return {
        containerStyle: {
          flexDirection: 'row',
          alignItems: 'center',
          alignSelf: 'flex-start',
          height: 22,
          paddingHorizontal: 9,
          borderRadius: FILL,
          backgroundColor,
        },
        textStyle: text(12, 16, color, '600'),
      };
    },

    checkbox(
      tokens: DesignPackModeTokens,
      { checked, indeterminate, pressed, disabled }: { checked: boolean; indeterminate: boolean; pressed: boolean; disabled: boolean }
    ) {
      const { colors } = tokens;
      const on = checked || indeterminate;
      return {
        rootStyle: { flexDirection: 'row', alignItems: 'center', gap: 10, opacity: disabled ? 0.5 : 1 },
        controlStyle: {
          width: 22,
          height: 22,
          alignItems: 'center',
          justifyContent: 'center',
          borderWidth: on ? 0 : 1.5,
          borderColor: colors.controlEdge,
          borderRadius: 7,
          backgroundColor: on ? colors.actionBackground : colors.content,
          transform: [{ scale: pressed ? 1.12 : 1 }],
        },
        indicatorStyle: text(13, 18, colors.actionForeground, '800'),
        labelStyle: text(17, 22, colors.fgPrimary),
      };
    },

    input: (
      tokens: DesignPackModeTokens,
      { focused, invalid, disabled }: { focused: boolean; invalid: boolean; disabled: boolean }
    ) => ({
      rootStyle: { gap: 6, opacity: disabled ? 0.5 : 1 },
      labelStyle: text(13, 18, tokens.colors.fgPrimary, '600'),
      fieldStyle: {
        ...field(tokens),
        ...(focused ? { borderColor: tokens.colors.accent } : undefined),
        ...(invalid ? { borderColor: tokens.colors.dangerText } : undefined),
      },
      // Android adds its own padding to text fields.
      inputStyle: { flex: 1, height: '100%', padding: 0, fontSize: 17, color: tokens.colors.fgPrimary },
      descriptionStyle: text(13, 18, tokens.colors.fgSecondary),
    }),

    popup(tokens: DesignPackModeTokens) {
      const { colors, radii } = tokens;
      const close = {
        width: 30,
        height: 30,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: FILL,
        backgroundColor: colors.well,
      };
      return {
        close,
        toastClose: close,
        panel: { borderRadius: radii.card, ...panel(tokens) },
        row: {
          flexDirection: 'row',
          alignItems: 'center',
          gap: 10,
          minHeight: 44,
          paddingHorizontal: 14,
          paddingVertical: 8,
          borderRadius: 20,
        },
        rowActive: { backgroundColor: colors.rowActive },
        rowText: { fontSize: 17, color: colors.fgPrimary },
        danger: { color: colors.glassDanger },
        secondary: text(13, 18, colors.glassSecondary),
        label: text(13, 18, colors.fgPrimary, '600'),
        error: text(13, 18, colors.dangerText, '500'),
        check: { fontSize: 17, fontWeight: '600', color: colors.fgPrimary },
        separator: { height: 1, marginVertical: 6, marginHorizontal: 14, backgroundColor: colors.hairline },
        trigger: { ...field(tokens), justifyContent: 'space-between' },
        triggerOpen: { borderColor: colors.accent },
        triggerInvalid: { borderColor: colors.dangerText },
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
        tooltip: { maxWidth: 280, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 18 },
        tooltipText: text(13, 18, colors.fgPrimary, '500'),
        dialog: { width: '100%', padding: 24, borderRadius: radii.panel, ...panel(tokens) },
        dialogTitle: text(17, 22, colors.fgPrimary, '600'),
        toast: {
          flexDirection: 'row',
          alignItems: 'center',
          gap: 10,
          paddingVertical: 8,
          paddingLeft: 18,
          paddingRight: 8,
        },
      };
    },
  };
}
