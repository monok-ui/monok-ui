export type MpDesignTarget =
  | 'h5'
  | 'mp-weixin-webview'
  | 'mp-weixin-skyline'
  | 'mp-alipay'
  | 'app-vue-ios'
  | 'app-vue-android';

export interface MpButtonClassOptions {
  designId?: string;
  preset?: string;
  mode?: 'light' | 'dark';
  variant?: string;
  size?: string;
  state?: 'idle' | 'pending' | 'completed' | 'error';
  disabled?: boolean;
}

/**
 * Generates WXSS-safe class lists matching `design-packs/sculpted-solid/dist/mp/index.wxss`
 * (no `@layer`, no attribute combinators, no global `px -> rpx` conversion).
 */
export function buildMpDesignClasses(
  designId = 'solid',
  preset = 'crisp',
  mode: 'light' | 'dark' = 'light'
): string {
  return [
    `mk-design-${designId}`,
    `mk-design-${designId}--${preset}`,
    `mk-mode-${mode}`,
  ].join(' ');
}

export function getMpButtonProps(options: MpButtonClassOptions = {}) {
  const designId = options.designId ?? 'solid';
  const variant = options.variant ?? 'primary';
  const size = options.size ?? 'md';
  const state = options.state ?? 'idle';
  const disabled = Boolean(options.disabled);

  const classes = [
    `mk-${designId}-button__root`,
    `mk-variant-${variant}`,
    `mk-size-${size}`,
    `mk-state-${state}`,
    disabled ? 'mk-disabled' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return {
    class: classes,
    // Native MP press feedback runs outside JS bridge with zero latency
    hoverClass: disabled ? 'none' : 'mk-pressed',
    hoverStartTime: 0,
    hoverStayTime: 90,
    disabled: disabled || state === 'pending',
    loading: state === 'pending',
  };
}

export function getMpSwitchProps(options: {
  designId?: string;
  checked: boolean;
  disabled?: boolean;
}) {
  const designId = options.designId ?? 'solid';
  const state = options.checked ? 'checked' : 'unchecked';
  return {
    rootClass: [`mk-${designId}-switch__root`, options.disabled ? 'mk-disabled' : '']
      .filter(Boolean)
      .join(' '),
    trackClass: [`mk-${designId}-switch__track`, `mk-state-${state}`].join(' '),
    thumbClass: [`mk-${designId}-switch__thumb`, `mk-state-${state}`].join(' '),
    hoverClass: options.disabled ? 'none' : 'mk-pressed',
    ariaChecked: options.checked ? 'true' : 'false',
    disabled: Boolean(options.disabled),
  };
}

/**
 * Capability helper flagging target-specific rendering choices cleanly.
 */
export function getMpTargetCapabilities(target: MpDesignTarget) {
  return {
    target,
    supportsBackdropFilter: target === 'h5',
    supportsSinglePageContainer: target === 'mp-weixin-webview' || target === 'mp-weixin-skyline',
    supportsUtsNativeBridge: target === 'app-vue-ios' || target === 'app-vue-android',
    usesHoverClassFeedback:
      target === 'mp-weixin-webview' ||
      target === 'mp-weixin-skyline' ||
      target === 'mp-alipay',
  };
}
