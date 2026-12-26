/**
 * Browser markup and accessibility contracts for display components, written once for every web
 * framework. Every function is pure and SSR-safe: no `window`, no `document`, and no random ids.
 */
import {
  computeProgressSnapshot,
  getAvatarInitials,
  resolveSeparatorSemantics,
  type SeparatorOrientation,
} from '@monok-ui/core';
import { joinIds } from './field.js';
import type { DomPartProps } from './normalize.js';

const part = (scope: string, name: string, attrs: DomPartProps['attrs'] = {}): DomPartProps => ({
  attrs: { ...attrs, 'data-scope': scope, 'data-part': name },
});
const flag = (value: unknown): 'true' | undefined => (value ? 'true' : undefined);

export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

/* Badge */

export type BadgeTone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger';

export interface BadgeView {
  tone?: BadgeTone;
}

export interface BadgeParts {
  root: DomPartProps;
}

export function connectBadge(view: BadgeView = {}): BadgeParts {
  return {
    root: part('badge', 'root', { 'data-tone': view.tone ?? 'neutral' }),
  };
}

/* Card */

export type CardElevation = 'default' | 'flat' | 'floating';

export interface CardView {
  elevation?: CardElevation;
}

export interface CardParts {
  root: DomPartProps;
  header: DomPartProps;
  heading: DomPartProps;
  title: DomPartProps;
  description: DomPartProps;
  actions: DomPartProps;
  body: DomPartProps;
  footer: DomPartProps;
}

export function connectCard(view: CardView = {}): CardParts {
  return {
    root: part('card', 'root', { 'data-elevation': view.elevation ?? 'default' }),
    header: part('card', 'header'),
    heading: part('card', 'heading'),
    title: part('card', 'title'),
    description: part('card', 'description'),
    actions: part('card', 'actions'),
    body: part('card', 'body'),
    footer: part('card', 'footer'),
  };
}

/* Avatar */

export type AvatarSize = 'sm' | 'md' | 'lg';
export type AvatarImageStatus = 'idle' | 'loading' | 'loaded' | 'error';

export interface AvatarView {
  name: string;
  src?: string;
  status: AvatarImageStatus;
  size?: AvatarSize;
  onStatusChange?: (status: AvatarImageStatus) => void;
}

export interface AvatarParts {
  root: DomPartProps;
  image: DomPartProps;
  fallback: DomPartProps;
  initials: string;
  /** Mount the `<img>` whenever a source URL exists and has not failed, so the browser loads it. */
  showImage: boolean;
  /** Keep initials visible until the image has finished loading. */
  showFallback: boolean;
}

export function connectAvatar(view: AvatarView): AvatarParts {
  const hasSrc = Boolean(view.src && view.src.trim().length > 0);
  const loaded = hasSrc && view.status === 'loaded';
  const failed = hasSrc && view.status === 'error';
  const showImage = hasSrc && !failed;
  const showFallback = !loaded;
  const initials = getAvatarInitials(view.name);

  return {
    // Give the accessible name to whichever element represents the avatar right now, never both.
    root: part('avatar', 'root', {
      'data-size': view.size ?? 'md',
      'data-state': loaded ? 'loaded' : showImage ? 'loading' : 'fallback',
      role: loaded ? undefined : 'img',
      'aria-label': loaded ? undefined : view.name,
    }),
    image: {
      attrs: {
        src: view.src,
        alt: loaded ? view.name : '',
        'aria-hidden': loaded ? undefined : 'true',
        'data-scope': 'avatar',
        'data-part': 'image',
        'data-state': loaded ? 'loaded' : 'loading',
      },
      events: view.onStatusChange
        ? {
            load: () => view.onStatusChange?.('loaded'),
            error: () => view.onStatusChange?.('error'),
          }
        : undefined,
    },
    fallback: part('avatar', 'fallback', { 'aria-hidden': 'true' }),
    initials,
    showImage,
    showFallback,
  };
}

/** Reconciles an avatar image that finished loading from cache before hydration attached listeners. */
export function syncAvatarImageStatus(
  img: HTMLImageElement | null,
  onStatusChange: (status: AvatarImageStatus) => void
): void {
  if (!img || !img.complete) return;
  onStatusChange(img.naturalWidth > 0 ? 'loaded' : 'error');
}

/* Alert */

export type AlertTone = 'info' | 'success' | 'warning' | 'danger';

export interface AlertView {
  tone?: AlertTone;
  closeLabel: string;
  onClose?: () => void;
}

export interface AlertParts {
  root: DomPartProps;
  icon: DomPartProps;
  content: DomPartProps;
  title: DomPartProps;
  description: DomPartProps;
  action: DomPartProps;
  closeButton: DomPartProps;
}

export function connectAlert(view: AlertView): AlertParts {
  const tone = view.tone ?? 'info';
  return {
    root: part('alert', 'root', {
      role: tone === 'danger' ? 'alert' : 'status',
      'data-tone': tone,
    }),
    icon: part('alert', 'icon', { 'aria-hidden': 'true' }),
    content: part('alert', 'content'),
    title: part('alert', 'title'),
    description: part('alert', 'description'),
    action: part('alert', 'action'),
    closeButton: {
      attrs: {
        type: 'button',
        'aria-label': view.closeLabel,
        'data-scope': 'alert',
        'data-part': 'close-trigger',
      },
      events: view.onClose ? { click: () => view.onClose?.() } : undefined,
    },
  };
}

/* Progress */

export interface ProgressView {
  id: string;
  value?: number | null;
  min?: number;
  max?: number;
  hasLabel?: boolean;
  valueText?: string;
  ariaLabel?: string;
  ariaLabelledBy?: string;
  ariaDescribedBy?: string;
}

export interface ProgressParts {
  root: DomPartProps;
  header: DomPartProps;
  label: DomPartProps;
  value: DomPartProps;
  track: DomPartProps;
  indicator: DomPartProps;
  percent: number | null;
  indeterminate: boolean;
}

export function connectProgress(view: ProgressView): ProgressParts {
  const snapshot = computeProgressSnapshot(view.value, view.min, view.max);
  const labelId = view.hasLabel ? `${view.id}-label` : undefined;
  return {
    root: part('progress', 'root', { 'data-indeterminate': flag(snapshot.indeterminate) }),
    header: part('progress', 'header'),
    label: part('progress', 'label', { id: labelId }),
    value: part('progress', 'value', { 'aria-hidden': 'true' }),
    track: part('progress', 'track', {
      role: 'progressbar',
      'aria-valuemin': snapshot.min,
      'aria-valuemax': snapshot.max,
      'aria-valuenow': snapshot.indeterminate ? undefined : (snapshot.value ?? undefined),
      'aria-valuetext': snapshot.indeterminate ? undefined : view.valueText,
      'aria-label': view.ariaLabel,
      'aria-labelledby': view.ariaLabelledBy ?? labelId,
      'aria-describedby': joinIds(view.ariaDescribedBy),
      'data-indeterminate': flag(snapshot.indeterminate),
    }),
    indicator: part('progress', 'indicator', {
      'data-indeterminate': flag(snapshot.indeterminate),
    }),
    percent: snapshot.percent,
    indeterminate: snapshot.indeterminate,
  };
}

/* Spinner */

export type SpinnerSize = 'sm' | 'md' | 'lg';

export interface SpinnerView {
  label: string;
  size?: SpinnerSize;
}

export interface SpinnerParts {
  root: DomPartProps;
  ring: DomPartProps;
  label: DomPartProps;
}

export function connectSpinner(view: SpinnerView): SpinnerParts {
  return {
    root: part('spinner', 'root', {
      role: 'status',
      'aria-label': view.label,
      'data-size': view.size ?? 'md',
    }),
    ring: part('spinner', 'ring', { 'aria-hidden': 'true' }),
    label: part('spinner', 'label'),
  };
}

/* Skeleton */

export type SkeletonShape = 'text' | 'circle' | 'rect';

export interface SkeletonView {
  shape?: SkeletonShape;
  lines?: number;
}

export interface SkeletonParts {
  root: DomPartProps;
  line: DomPartProps;
  lineCount: number;
}

export function connectSkeleton(view: SkeletonView = {}): SkeletonParts {
  const shape = view.shape ?? 'rect';
  const rawLines = view.lines ?? 1;
  const lineCount = shape === 'text' ? Math.max(1, Math.floor(Number.isFinite(rawLines) ? rawLines : 1)) : 1;
  return {
    root: part('skeleton', 'root', {
      'aria-hidden': 'true',
      'data-shape': shape,
      'data-multiline': flag(shape === 'text' && lineCount > 1),
    }),
    line: part('skeleton', 'line'),
    lineCount,
  };
}

/* EmptyState */

export interface EmptyStateParts {
  root: DomPartProps;
  icon: DomPartProps;
  title: DomPartProps;
  description: DomPartProps;
  action: DomPartProps;
}

export function connectEmptyState(): EmptyStateParts {
  return {
    root: part('empty-state', 'root'),
    icon: part('empty-state', 'icon', { 'aria-hidden': 'true' }),
    title: part('empty-state', 'title'),
    description: part('empty-state', 'description'),
    action: part('empty-state', 'action'),
  };
}

/* Separator */

export interface SeparatorView {
  orientation?: SeparatorOrientation;
  decorative?: boolean;
  hasLabel?: boolean;
}

export interface SeparatorParts {
  root: DomPartProps;
  line: DomPartProps;
  label: DomPartProps;
}

export function connectSeparator(view: SeparatorView = {}): SeparatorParts {
  const semantics = resolveSeparatorSemantics({
    orientation: view.orientation ?? 'horizontal',
    // Decorative by default; consumers opt into role="separator" explicitly.
    decorative: view.decorative ?? true,
  });
  return {
    root: part('separator', 'root', {
      role: semantics.role,
      'aria-orientation': semantics.ariaOrientation,
      'data-orientation': semantics.orientation,
      'data-decorative': flag(semantics.decorative),
      'data-labeled': flag(view.hasLabel),
    }),
    line: part('separator', 'line', { 'aria-hidden': 'true' }),
    label: part('separator', 'label'),
  };
}
