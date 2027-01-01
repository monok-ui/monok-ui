import type { ColorMode, DesignPackModeTokens } from '@monok-ui/tokens';

/** A React Native style object. */
export type NativeStyle = Record<string, unknown>;

export type NativeButtonVariant = 'primary' | 'ink' | 'surface' | 'ghost' | 'danger';
export type NativeButtonSize = 'sm' | 'md' | 'lg';
export type NativeBadgeTone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger' | 'solid' | 'ink';

/** Styles shared by menus, selects, popovers, tooltips, dialogs and toasts. */
export type NativePopupStyles = Record<
  | 'panel' | 'row' | 'rowActive' | 'rowText' | 'danger' | 'secondary' | 'label' | 'error' | 'check'
  | 'separator' | 'trigger' | 'triggerOpen' | 'triggerInvalid' | 'chevron' | 'tooltip' | 'tooltipText'
  | 'dialog' | 'dialogTitle' | 'toast' | 'close' | 'toastClose',
  NativeStyle
>;

/**
 * What a Design Pack gives React Native components: tokens, and the styles of each component.
 * Packs match this shape without importing it, because they are built first.
 */
export interface NativeDesign {
  id: string;
  defaultPreset: string;
  resolveTokens(preset: string | undefined, mode: ColorMode): DesignPackModeTokens;
  button(
    tokens: DesignPackModeTokens,
    options: {
      variant: NativeButtonVariant;
      size: NativeButtonSize;
      completed?: boolean;
      disabled?: boolean;
      pressed?: boolean;
      isIos?: boolean;
    }
  ): { containerStyle: NativeStyle; textStyle: NativeStyle };
  switch(
    tokens: DesignPackModeTokens,
    options: { checked: boolean; pressed: boolean; disabled: boolean }
  ): { rootStyle: NativeStyle; trackStyle: NativeStyle; thumbStyle: NativeStyle; labelStyle: NativeStyle };
  sheet(tokens: DesignPackModeTokens): {
    backdropStyle: NativeStyle;
    contentStyle: NativeStyle;
    grabberStyle: NativeStyle;
    titleStyle: NativeStyle;
    descriptionStyle: NativeStyle;
  };
  tabs(
    tokens: DesignPackModeTokens,
    active: boolean
  ): { listStyle: NativeStyle; triggerStyle: NativeStyle; triggerTextStyle: NativeStyle };
  card(tokens: DesignPackModeTokens, elevation?: 'default' | 'flat' | 'floating'): NativeStyle;
  /** Bars and round buttons that float over the page. Without it they look like a popup panel. */
  bar?(tokens: DesignPackModeTokens): NativeStyle;
  /** Active selection fill inside a floating bar (such as the chosen tab pill or a pressed toolbar item). */
  barSelection?(tokens: DesignPackModeTokens): NativeStyle;
  /** Whether the app moves back while a sheet is open. On by default. */
  sheetPushesApp?: boolean;
  badge(
    tokens: DesignPackModeTokens,
    tone?: NativeBadgeTone
  ): { containerStyle: NativeStyle; textStyle: NativeStyle };
  checkbox(
    tokens: DesignPackModeTokens,
    options: { checked: boolean; indeterminate: boolean; pressed: boolean; disabled: boolean }
  ): { rootStyle: NativeStyle; controlStyle: NativeStyle; indicatorStyle: NativeStyle; labelStyle: NativeStyle };
  input(
    tokens: DesignPackModeTokens,
    options: { focused: boolean; invalid: boolean; disabled: boolean }
  ): {
    rootStyle: NativeStyle;
    labelStyle: NativeStyle;
    fieldStyle: NativeStyle;
    inputStyle: NativeStyle;
    descriptionStyle: NativeStyle;
  };
  popup(tokens: DesignPackModeTokens): NativePopupStyles;
  /**
   * Draws a blur that fills a panel, under its `backgroundColor`. Returns a React element.
   * `target` is a ref to `BlurTarget`, which holds the app.
   */
  renderBlur?: (props: { target: { current: any }; mode: ColorMode }) => any;
  /** Component around the app, for a blur that has to know what to read. */
  BlurTarget?: unknown;
}
