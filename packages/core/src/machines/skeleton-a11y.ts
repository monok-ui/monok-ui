/**
 * Zero-DOM ES2022 WAI-ARIA `Skeleton` loading-placeholder semantics helper.
 * Emits `aria-hidden: 'true'` for decorative shimmer bars and `role: 'status'` + `aria-busy: 'true'`
 * for semantic loading regions with an explicit label.
 */

export interface SkeletonA11yOptions {
  readonly decorative?: boolean;
  readonly label?: string;
}

export interface SkeletonA11ySnapshot {
  readonly role: 'status' | undefined;
  readonly ariaBusy: 'true' | undefined;
  readonly ariaHidden: 'true' | undefined;
  readonly ariaLabel: string | undefined;
  readonly decorative: boolean;
}

export function resolveSkeletonA11y(options: SkeletonA11yOptions = {}): SkeletonA11ySnapshot {
  const decorative = options.decorative !== false;
  if (decorative) {
    return {
      role: undefined,
      ariaBusy: undefined,
      ariaHidden: 'true',
      ariaLabel: undefined,
      decorative: true,
    };
  }
  return {
    role: 'status',
    ariaBusy: 'true',
    ariaHidden: undefined,
    ariaLabel: options.label?.trim() || 'Loading',
    decorative: false,
  };
}
