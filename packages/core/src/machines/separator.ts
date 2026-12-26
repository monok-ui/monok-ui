/**
 * Zero-DOM ES2022 WAI-ARIA `Separator` semantics helper modeled after Radix UI / Base UI.
 * Emits `role: 'none'` for decorative dividers (omitting `aria-orientation` so assistive tech skips them),
 * and `role: 'separator'` + `aria-orientation` when semantic.
 */

export type SeparatorOrientation = 'horizontal' | 'vertical';

export interface SeparatorOptions {
  readonly orientation?: SeparatorOrientation;
  readonly decorative?: boolean;
}

export interface SeparatorSemantics {
  readonly role: 'separator' | 'none';
  readonly orientation: SeparatorOrientation;
  readonly decorative: boolean;
  readonly ariaOrientation: SeparatorOrientation | undefined;
}

export function resolveSeparatorSemantics(options: SeparatorOptions = {}): SeparatorSemantics {
  const orientation: SeparatorOrientation = options.orientation === 'vertical' ? 'vertical' : 'horizontal';
  const decorative = Boolean(options.decorative);
  return {
    role: decorative ? 'none' : 'separator',
    orientation,
    decorative,
    ariaOrientation: decorative ? undefined : orientation,
  };
}
