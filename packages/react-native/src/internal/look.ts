import { useMemo } from 'react';
import { useMonokNative } from '../provider.js';

const text = (fontSize: number, lineHeight: number, color: string | undefined, fontWeight = '400') => ({
  fontSize,
  lineHeight,
  color,
  fontWeight,
});

/** Colors, text and corners in the active design. Packs name some colors differently. */
export function useLook() {
  const { tokens } = useMonokNative();
  return useMemo(() => {
    const { colors: c, radii } = tokens;
    const colors = {
      canvas: c.canvas,
      /** Rows and cards. */
      content: c.content ?? c.surface,
      /** A row or card that is lifted. */
      raised: c.raised ?? c.surface,
      text: c.fgPrimary,
      secondary: c.fgSecondary,
      muted: c.fgMuted,
      /** Quiet, warning and link text on a floating part. */
      onBarSecondary: c.glassSecondary ?? c.fgSecondary,
      onBarDanger: c.glassDanger ?? c.danger,
      onBarAction: c.glassAction ?? c.actionText,
      well: c.well,
      wellStrong: c.wellStrong ?? c.well,
      hairline: c.hairline,
      rowActive: c.rowActive ?? c.well,
      accent: c.accent,
      actionText: c.actionText,
      action: c.actionBackground,
      onAction: c.actionForeground,
      actionSoft: c.actionSoft,
      onActionSoft: c.actionSoftText ?? c.actionText,
      dangerText: c.dangerText ?? c.danger,
      danger: c.dangerBackground ?? c.danger,
      onDanger: c.dangerForeground ?? c.surface ?? '#FFFFFF',
      success: c.successBackground,
      onSuccess: c.successForeground,
      successAccent: c.successAccent,
      warning: c.warningAccent ?? c.amber,
      bubble: c.bubble ?? c.well,
      onBubble: c.bubbleText ?? c.fgPrimary,
      track: c.track ?? c.controlBorder,
      knob: c.knob ?? '#FFFFFF',
      segment: c.segment ?? c.surface,
      backdrop: c.backdrop,
    };
    return {
      colors,
      radii: {
        card: radii.card ?? 22,
        inner: radii.inner ?? 13,
        control: radii.control ?? 12,
        panel: radii.panel ?? radii.card ?? 22,
        pill: 9999,
      },
      type: {
        largeTitle: text(34, 41, colors.text, '700'),
        title: text(17, 22, colors.text, '600'),
        body: text(17, 22, colors.text),
        callout: text(15, 20, colors.secondary),
        footnote: text(13, 18, colors.secondary),
        caption: text(12, 16, colors.secondary),
      },
    };
  }, [tokens]);
}
