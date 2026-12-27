import React, { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  createProgressMachine,
  getAvatarInitials,
  getAvatarToneColor,
  resolveSeparatorSemantics,
  resolveSkeletonA11y,
  type SeparatorOrientation,
} from '@monok-ui/core';
import { CheckIcon, CrossIcon, InfoIcon, WarningIcon } from './internal/icons.js';
import { useLook } from './internal/look.js';
import { getAnimatedView } from './internal/motion.js';
import { useMonokNative, useRnMachine } from './provider.js';
import { getRnPrimitives } from './runtime.js';

export type NativeAvatarSize = 'sm' | 'md' | 'lg';

export interface NativeAvatarProps {
  /** Full name used for the accessible label and fallback initials. */
  name: string;
  /** URL of the portrait image to display. */
  src?: string;
  /** Size preset for the circular frame. */
  size?: NativeAvatarSize;
}

const AVATAR_SIZES: Record<NativeAvatarSize, { box: number; font: number }> = {
  sm: { box: 28, font: 11 },
  md: { box: 36, font: 14 },
  lg: { box: 52, font: 20 },
};

/** Circular avatar showing an image when available or deterministic initials fallback. */
export function Avatar({ name, src, size = 'md' }: NativeAvatarProps) {
  const { View, Text, Image } = getRnPrimitives();
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const metrics = AVATAR_SIZES[size];
  const canShowImage = Boolean(Image && src && src.trim().length > 0 && failedSrc !== src);
  const initials = getAvatarInitials(name);
  const bg = getAvatarToneColor(name);

  return (
    <View
      role="img"
      accessibilityRole="image"
      aria-label={name}
      data-scope="avatar"
      data-part="root"
      data-size={size}
      style={{
        width: metrics.box,
        height: metrics.box,
        borderRadius: 9999,
        overflow: 'hidden',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: bg,
      }}
    >
      {canShowImage && Image ? (
        <Image
          source={{ uri: src }}
          accessibilityLabel={name}
          onError={() => setFailedSrc(src ?? null)}
          style={{ width: metrics.box, height: metrics.box, borderRadius: 9999 }}
        />
      ) : (
        <Text
          data-part="fallback"
          style={{ fontSize: metrics.font, fontWeight: '600', color: '#FFFFFF' }}
        >
          {initials}
        </Text>
      )}
    </View>
  );
}

export type NativeAlertTone = 'info' | 'success' | 'warning' | 'danger';

export interface NativeAlertProps {
  /** Severity tone that selects the icon, accent color, and role. */
  tone?: NativeAlertTone;
  /** Short headline for the message. */
  title?: ReactNode;
  /** Optional action control rendered beside the message. */
  action?: ReactNode;
  /** Shows a close button when true, or automatically when `onClose` is set. */
  closable?: boolean;
  /** Accessible name for the close button. */
  closeLabel?: string;
  /** Controlled open state. Leave unset to dismiss locally. */
  open?: boolean;
  /** Called when the user presses the close button. */
  onClose?: () => void;
  /** Body copy under the title. */
  children?: ReactNode;
}

/** Inline status or warning banner with tone icon, optional action, and dismissal. */
export function Alert({
  tone = 'info',
  title,
  action,
  closable,
  closeLabel,
  open,
  onClose,
  children,
}: NativeAlertProps) {
  const { View, Pressable, Text } = getRnPrimitives();
  const { messages } = useMonokNative();
  const look = useLook();
  const [dismissed, setDismissed] = useState(false);
  const visible = open !== undefined ? open : !dismissed;
  if (!visible) return null;

  const canClose = closable ?? onClose !== undefined;
  const accent =
    tone === 'success'
      ? look.colors.successAccent
      : tone === 'warning'
        ? look.colors.warning
        : tone === 'danger'
          ? look.colors.dangerText
          : look.colors.accent;
  const role = tone === 'danger' || tone === 'warning' ? 'alert' : 'status';

  const icon =
    tone === 'success' ? (
      <CheckIcon color={accent} size={13} />
    ) : tone === 'warning' ? (
      <WarningIcon color={accent} size={15} />
    ) : tone === 'danger' ? (
      <CrossIcon color={accent} size={11} />
    ) : (
      <InfoIcon color={accent} size={15} />
    );

  return (
    <View
      role={role}
      accessibilityRole={role === 'alert' ? 'alert' : 'text'}
      data-scope="alert"
      data-part="root"
      data-tone={tone}
      style={{
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 12,
        paddingVertical: 14,
        paddingStart: 14,
        paddingEnd: 12,
        borderRadius: look.radii.inner,
        backgroundColor: look.colors.content,
        borderWidth: 1,
        borderColor: look.colors.hairline,
        borderStartWidth: 3,
        borderStartColor: accent,
      }}
    >
      <View
        style={{
          width: 24,
          height: 24,
          borderRadius: look.radii.pill,
          backgroundColor: look.colors.well,
          alignItems: 'center',
          justifyContent: 'center',
          marginTop: 1,
        }}
      >
        {icon}
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        {title ? (
          typeof title === 'string' ? (
            <Text style={{ ...look.type.callout, fontWeight: '600', color: look.colors.text }}>{title}</Text>
          ) : (
            title
          )
        ) : null}
        {children ? (
          typeof children === 'string' ? (
            <Text style={{ ...look.type.callout, color: look.colors.secondary }}>{children}</Text>
          ) : (
            children
          )
        ) : null}
      </View>
      {action ? <View style={{ alignSelf: 'center' }}>{action}</View> : null}
      {canClose ? (
        <Pressable
          role="button"
          accessibilityRole="button"
          aria-label={closeLabel ?? messages.close}
          hitSlop={8}
          onPress={() => {
            if (open === undefined) setDismissed(true);
            onClose?.();
          }}
          style={{
            width: 32,
            height: 32,
            borderRadius: look.radii.pill,
            alignItems: 'center',
            justifyContent: 'center',
            alignSelf: 'center',
          }}
        >
          <CrossIcon color={look.colors.secondary} size={11} />
        </Pressable>
      ) : null}
    </View>
  );
}

export type NativeSpinnerSize = 'sm' | 'md' | 'lg';

export interface NativeSpinnerProps {
  /** Accessible label announcing what is loading. */
  label?: string;
  /** Diameter preset for the spinner ring. */
  size?: NativeSpinnerSize;
}

const SPINNER_SIZES: Record<NativeSpinnerSize, { box: number; stroke: number }> = {
  sm: { box: 16, stroke: 2 },
  md: { box: 24, stroke: 2.5 },
  lg: { box: 36, stroke: 3 },
};

/** Circular loading indicator respecting `reduceMotion`. */
export function Spinner({ label, size = 'md' }: NativeSpinnerProps) {
  const { View, Animated, Platform } = getRnPrimitives();
  const { messages, reduceMotion } = useMonokNative();
  const look = useLook();
  const AnimatedView = getAnimatedView();
  const metrics = SPINNER_SIZES[size];
  const resolvedLabel = label ?? messages.loading;
  const spin = useRef(Animated ? new Animated.Value(0) : null).current;

  useEffect(() => {
    const anim = Animated as unknown as {
      timing?: (v: unknown, cfg: Record<string, unknown>) => unknown;
      loop?: (a: unknown) => { start: () => void; stop: () => void };
    } | undefined;
    if (!spin || reduceMotion || !anim?.timing || !anim?.loop) return;
    spin.setValue(0);
    const loop = anim.loop(
      anim.timing(spin, {
        toValue: 1,
        duration: 900,
        useNativeDriver: Platform.OS !== 'web',
      })
    );
    loop.start();
    return () => loop.stop();
  }, [spin, Animated, Platform.OS, reduceMotion]);

  const rotate =
    spin?.interpolate?.({
      inputRange: [0, 1],
      outputRange: ['0deg', '360deg'],
    }) ?? '0deg';

  return (
    <View
      role="status"
      accessibilityRole="progressbar"
      aria-label={resolvedLabel}
      data-scope="spinner"
      data-part="root"
      style={{ width: metrics.box, height: metrics.box, alignItems: 'center', justifyContent: 'center' }}
    >
      <AnimatedView
        style={{
          width: metrics.box,
          height: metrics.box,
          borderRadius: look.radii.pill,
          borderWidth: metrics.stroke,
          borderColor: look.colors.track,
          borderTopColor: look.colors.accent,
          transform: [{ rotate }],
        }}
      />
    </View>
  );
}

export interface NativeSeparatorProps {
  /** Direction of the dividing line. */
  orientation?: SeparatorOrientation;
  /** Hides the line from screen readers when true. */
  decorative?: boolean;
  /** Optional text centered between the line segments. */
  label?: ReactNode;
}

/** Hairline horizontal or vertical divider with optional centered label. */
export function Separator({ orientation = 'horizontal', decorative = true, label }: NativeSeparatorProps) {
  const { View, Text } = getRnPrimitives();
  const look = useLook();
  const semantics = resolveSeparatorSemantics({ orientation, decorative });
  const isVertical = semantics.orientation === 'vertical';
  const hasLabel = label !== undefined && label !== null && label !== false && label !== '';

  if (isVertical) {
    return (
      <View
        role={semantics.role === 'separator' ? 'separator' : undefined}
        aria-orientation={semantics.ariaOrientation}
        aria-hidden={decorative || undefined}
        data-scope="separator"
        data-orientation="vertical"
        style={{ width: 1, alignSelf: 'stretch', minHeight: 16, backgroundColor: look.colors.hairline }}
      />
    );
  }

  return (
    <View
      role={semantics.role === 'separator' ? 'separator' : undefined}
      aria-orientation={semantics.ariaOrientation}
      aria-hidden={decorative && !hasLabel ? true : undefined}
      data-scope="separator"
      data-orientation="horizontal"
      style={{ flexDirection: 'row', alignItems: 'center', gap: hasLabel ? 10 : 0, width: '100%' }}
    >
      <View style={{ flex: 1, height: 1, backgroundColor: look.colors.hairline }} />
      {hasLabel ? (
        <>
          {typeof label === 'string' ? <Text style={look.type.caption}>{label}</Text> : label}
          <View style={{ flex: 1, height: 1, backgroundColor: look.colors.hairline }} />
        </>
      ) : null}
    </View>
  );
}

export interface NativeProgressProps {
  /** Current value. Leave unset or null for an indeterminate bar. */
  value?: number | null;
  /** Lowest value in the range. */
  min?: number;
  /** Highest value in the range. */
  max?: number;
  /** Visible label above the progress bar. */
  label?: ReactNode;
  /** Text shown next to the label and read instead of the bare number. */
  valueText?: string;
  /** Name for screen readers when there is no visible label. */
  'aria-label'?: string;
}

/** Determinate or indeterminate horizontal progress bar using `useLook()`. */
export function Progress({
  value,
  min = 0,
  max = 100,
  label,
  valueText,
  'aria-label': ariaLabel,
}: NativeProgressProps) {
  const { View, Text } = getRnPrimitives();
  const look = useLook();
  const [snapshot] = useRnMachine(createProgressMachine, { value, min, max });
  const pct = snapshot.indeterminate ? 35 : (snapshot.percent ?? 0);
  const shownValue = snapshot.indeterminate ? null : (valueText ?? `${Math.round(pct)}%`);
  const name = typeof label === 'string' ? label : ariaLabel;

  return (
    <View data-scope="progress" data-part="root" style={{ gap: 6, width: '100%' }}>
      {label || shownValue ? (
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: 12 }}>
          {label ? (
            typeof label === 'string' ? (
              <Text style={{ ...look.type.callout, fontWeight: '600', color: look.colors.text }}>{label}</Text>
            ) : (
              label
            )
          ) : (
            <View />
          )}
          {shownValue ? (
            <Text style={{ ...look.type.footnote, fontVariant: ['tabular-nums'] }}>{shownValue}</Text>
          ) : null}
        </View>
      ) : null}
      <View
        role="progressbar"
        accessibilityRole="progressbar"
        aria-label={name}
        aria-valuemin={snapshot.min}
        aria-valuemax={snapshot.max}
        aria-valuenow={snapshot.indeterminate ? undefined : (snapshot.value ?? undefined)}
        aria-valuetext={valueText}
        accessibilityValue={{
          min: snapshot.min,
          max: snapshot.max,
          now: snapshot.indeterminate ? undefined : (snapshot.value ?? undefined),
          text: valueText,
        }}
        data-part="track"
        style={{
          height: 6,
          width: '100%',
          borderRadius: look.radii.pill,
          overflow: 'hidden',
          backgroundColor: look.colors.track,
        }}
      >
        <View
          data-part="indicator"
          style={{
            height: '100%',
            width: `${pct}%`,
            borderRadius: look.radii.pill,
            backgroundColor: look.colors.accent,
            marginStart: snapshot.indeterminate ? '25%' : 0,
          }}
        />
      </View>
    </View>
  );
}

export type NativeSkeletonShape = 'rect' | 'circle' | 'text';

export interface NativeSkeletonProps {
  /** Placeholder geometry: text lines, a circle, or a rectangle. */
  shape?: NativeSkeletonShape;
  /** Number of bars rendered when `shape` is `text`. */
  lines?: number;
  /** Custom width for the placeholder. */
  width?: number | string;
  /** Custom height for the placeholder. */
  height?: number | string;
  /** Accessible label for non-decorative loading placeholders. */
  label?: string;
}

/** Loading placeholder bar, circle, or text stack using `useLook()`. */
export function Skeleton({ shape = 'rect', lines = 1, width = '100%', height, label }: NativeSkeletonProps) {
  const { View } = getRnPrimitives();
  const look = useLook();
  const a11y = resolveSkeletonA11y({ decorative: !label, label });
  const defaultHeight = shape === 'text' ? 14 : shape === 'circle' ? 40 : 16;
  const h = height ?? defaultHeight;
  const count = shape === 'text' ? Math.max(1, Math.floor(lines)) : 1;

  if (count > 1) {
    return (
      <View
        role={a11y.role}
        aria-busy={a11y.ariaBusy ? true : undefined}
        aria-hidden={a11y.ariaHidden ? true : undefined}
        aria-label={a11y.ariaLabel}
        data-scope="skeleton"
        data-shape={shape}
        style={{ gap: 8, width }}
      >
        {Array.from({ length: count }, (_, idx) => (
          <View
            key={idx}
            style={{
              height: h,
              width: idx === count - 1 ? '68%' : '100%',
              borderRadius: look.radii.pill,
              backgroundColor: look.colors.wellStrong,
            }}
          />
        ))}
      </View>
    );
  }

  return (
    <View
      role={a11y.role}
      aria-busy={a11y.ariaBusy ? true : undefined}
      aria-hidden={a11y.ariaHidden ? true : undefined}
      aria-label={a11y.ariaLabel}
      data-scope="skeleton"
      data-shape={shape}
      style={{
        height: h,
        width: shape === 'circle' ? (height ?? 40) : width,
        borderRadius: shape === 'circle' ? look.radii.pill : shape === 'text' ? look.radii.pill : look.radii.inner,
        backgroundColor: look.colors.wellStrong,
      }}
    />
  );
}

export interface NativeEmptyStateProps {
  /** Decorative icon displayed above the title. */
  icon?: ReactNode;
  /** Main heading explaining that there is nothing to show. */
  title: ReactNode;
  /** Short helper text below the title. */
  description?: ReactNode;
  /** Primary action such as a button to create or reset. */
  action?: ReactNode;
}

/** Centered empty-state card styled with `useLook()`. */
export function EmptyState({ icon, title, description, action }: NativeEmptyStateProps) {
  const { View, Text } = getRnPrimitives();
  const look = useLook();
  return (
    <View
      data-scope="empty-state"
      data-part="root"
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        padding: 28,
        gap: 8,
        borderRadius: look.radii.card,
        backgroundColor: look.colors.content,
        borderWidth: 1,
        borderColor: look.colors.hairline,
      }}
    >
      {icon ? <View style={{ marginBottom: 4 }}>{icon}</View> : null}
      {typeof title === 'string' ? (
        <Text role="heading" style={{ ...look.type.title, textAlign: 'center' }}>
          {title}
        </Text>
      ) : (
        title
      )}
      {description ? (
        typeof description === 'string' ? (
          <Text style={{ ...look.type.callout, textAlign: 'center' }}>{description}</Text>
        ) : (
          description
        )
      ) : null}
      {action ? <View style={{ marginTop: 6 }}>{action}</View> : null}
    </View>
  );
}

export interface NativeTagProps {
  /** Label text (kept for existing RN callers). */
  label?: string;
  /** Tag content (alternative to `label`). */
  children?: ReactNode;
  /** Shows a remove button when true. */
  removable?: boolean;
  /** Called when the remove button is pressed. */
  onRemove?: () => void;
}

/** Compact pill tag styled with `useLook()`. */
export function Tag({ label, children, removable = false, onRemove }: NativeTagProps) {
  const { View, Pressable, Text } = getRnPrimitives();
  const { messages } = useMonokNative();
  const look = useLook();
  const content = label ?? children;
  const textLabel = typeof content === 'string' ? content : '';

  return (
    <View
      data-scope="tag"
      data-part="root"
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'flex-start',
        gap: 6,
        paddingVertical: 5,
        paddingStart: 11,
        paddingEnd: removable ? 6 : 11,
        borderRadius: look.radii.pill,
        backgroundColor: look.colors.well,
      }}
    >
      {typeof content === 'string' ? (
        <Text style={{ ...look.type.footnote, fontWeight: '600', color: look.colors.text }}>{content}</Text>
      ) : (
        content
      )}
      {removable ? (
        <Pressable
          role="button"
          accessibilityRole="button"
          aria-label={formatRemoveLabel(messages.removeItem, textLabel)}
          hitSlop={10}
          onPress={onRemove}
          style={{
            width: 22,
            height: 22,
            borderRadius: look.radii.pill,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <CrossIcon color={look.colors.secondary} size={10} />
        </Pressable>
      ) : null}
    </View>
  );
}

function formatRemoveLabel(template: string, label: string): string {
  return template.replace('{label}', label || 'tag');
}
