import React, { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import {
  applyNotificationResistance,
  applyPullResistance,
  computePageControlDots,
  createPullRefreshMachine,
  formatMessage,
  NOTIFICATION_FLICK_MS,
  NOTIFICATION_FLICK_PX,
  PTR_MAX_PULL,
  PTR_TRIGGER_DISTANCE,
} from '@monok-ui/core';
import { useLook } from './internal/look.js';
import { Draggable, getAnimatedView, usePan, usePosition, type Points } from './internal/motion.js';
import { EdgeLayer, Panel, usePopupStyles } from './internal/popup.js';
import type { NativeStyle } from './design.js';
import { useMonokNative, useRnMachine } from './provider.js';
import { getDirection, getRnPrimitives } from './runtime.js';

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export interface PageControlProps {
  /** Total number of pages represented by the dots. */
  count: number;
  /** Controlled active page index (0-based). */
  page?: number;
  /** Initial active page index when uncontrolled (0-based). */
  defaultPage?: number;
  /** Called with the next 0-based page index when changed. */
  onPageChange?: (page: number) => void;
  /** Accessible name for the page control. */
  'aria-label'?: string;
  /** Optional extra style for the outer container. */
  style?: NativeStyle;
}

export function PageControl({
  count,
  page,
  defaultPage = 0,
  onPageChange,
  'aria-label': ariaLabel,
  style,
}: PageControlProps) {
  const { View, Pressable } = getRnPrimitives();
  const { messages, haptics } = useMonokNative();
  const { colors, radii } = useLook();

  const safeCount = Math.max(0, Math.floor(Number.isFinite(count) ? count : 0));
  const [ownPage, setOwnPage] = useState(defaultPage);
  const rawPage = page !== undefined ? page : ownPage;
  const activePage = safeCount === 0 ? 0 : clamp(Math.floor(rawPage), 0, safeCount - 1);

  const [width, setWidth] = useState(0);
  const startRatioRef = useRef(0);
  const draggedRef = useRef(false);

  const emit = useCallback(
    (next: number) => {
      if (safeCount <= 0) return;
      const clamped = clamp(next, 0, safeCount - 1);
      if (clamped === activePage) return;
      haptics?.selection?.();
      if (page === undefined) setOwnPage(clamped);
      onPageChange?.(clamped);
    },
    [safeCount, activePage, page, onPageChange, haptics]
  );

  const pan = usePan({
    axis: 'x',
    enabled: safeCount > 1 && width > 0,
    onStart: () => {
      draggedRef.current = true;
      startRatioRef.current = safeCount > 1 ? activePage / (safeCount - 1) : 0;
    },
    // The page changes when the finger lifts.
    onEnd: ({ distance }) => {
      draggedRef.current = false;
      if (width <= 0 || safeCount <= 1) return;
      const ratio = clamp(startRatioRef.current + distance / width, 0, 1);
      emit(Math.round(ratio * (safeCount - 1)));
    },
  });

  const dots = computePageControlDots(safeCount, activePage);
  const valueText = safeCount > 0 ? formatMessage(messages.pageIndicator, { page: activePage + 1, pageCount: safeCount }) : '';

  return (
    <Draggable
      pan={pan}
      view={Pressable}
      role="slider"
      aria-label={ariaLabel ?? messages.paginationLabel}
      aria-valuemin={safeCount > 0 ? 1 : 0}
      aria-valuemax={safeCount}
      aria-valuenow={safeCount > 0 ? activePage + 1 : 0}
      aria-valuetext={valueText}
      accessibilityActions={[
        { name: 'decrement', label: messages.previousPage },
        { name: 'increment', label: messages.nextPage },
      ]}
      onAccessibilityAction={(event: { nativeEvent: { actionName: string } }) => {
        if (event.nativeEvent.actionName === 'increment') emit(activePage + 1);
        else if (event.nativeEvent.actionName === 'decrement') emit(activePage - 1);
      }}
      onLayout={(event: { nativeEvent: { layout: { width: number } } }) => {
        const w = event.nativeEvent.layout.width;
        if (w > 0 && Math.abs(w - width) > 0.5) setWidth(w);
      }}
      onPress={(event: { nativeEvent?: { locationX?: number } }) => {
        if (draggedRef.current || safeCount <= 1) return;
        const x = event?.nativeEvent?.locationX;
        if (typeof x === 'number' && width > 0) {
          emit((x - width / 2) * getDirection() < 0 ? activePage - 1 : activePage + 1);
        } else {
          emit(activePage + 1);
        }
      }}
      style={{
        alignSelf: 'center',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 7,
        minHeight: 44,
        paddingHorizontal: 14,
        borderRadius: radii.pill,
        ...style,
      }}
    >
      {dots.map((dot) => {
        const scale = dot.active ? 1 : dot.edge === 'tiny' ? 0.4 : dot.edge === 'small' ? 0.58 : 0.72;
        return (
          <View
            key={dot.index}
            aria-hidden
            style={{
              width: 7,
              height: 7,
              borderRadius: 3.5,
              backgroundColor: dot.active ? colors.text : colors.track,
              opacity: dot.edge === 'tiny' ? 0.65 : 1,
              transform: [{ scale }],
            }}
          />
        );
      })}
    </Draggable>
  );
}

function RefreshRing({ active, color, trackColor }: { active: boolean; color: string | undefined; trackColor: string | undefined }) {
  const { View } = getRnPrimitives();
  const { reduceMotion } = useMonokNative();
  const [angle, setAngle] = useState(0);

  useEffect(() => {
    if (!active || reduceMotion) {
      setAngle(0);
      return;
    }
    const id = setInterval(() => setAngle((prev) => (prev + 36) % 360), 60);
    return () => clearInterval(id);
  }, [active, reduceMotion]);

  return (
    <View
      aria-hidden
      style={{
        width: 24,
        height: 24,
        borderRadius: 12,
        borderWidth: 2.5,
        borderColor: trackColor,
        borderTopColor: color,
        transform: [{ rotate: `${angle}deg` }],
      }}
    />
  );
}

export interface PullToRefreshProps {
  /** Async callback invoked when pulled past the threshold or triggered by accessibility action. */
  onRefresh: () => void | Promise<void>;
  /** Disables pulling to refresh. */
  disabled?: boolean;
  /** Content inside the scrollable area. */
  children?: ReactNode;
  /** Optional extra style for the outer wrapper. */
  style?: NativeStyle;
}

export function PullToRefresh({ onRefresh, disabled = false, children, style }: PullToRefreshProps) {
  const { View, ScrollView, RefreshControl, Platform } = getRnPrimitives();
  const { messages, haptics } = useMonokNative();
  const { colors } = useLook();
  const AnimatedView = getAnimatedView();

  const latestRefresh = useRef(onRefresh);
  latestRefresh.current = onRefresh;
  const scrollTopRef = useRef(0);
  const seqRef = useRef(0);
  const mountedRef = useRef(true);
  const pullingRef = useRef(false);
  const pullY = usePosition(0);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      seqRef.current += 1;
    };
  }, []);

  const [snapshot, send] = useRnMachine(createPullRefreshMachine, {
    thresholdPx: PTR_TRIGGER_DISTANCE,
    maxPullPx: PTR_MAX_PULL,
    damping: 1,
    disabled,
    onRefresh: () => {
      const seq = ++seqRef.current;
      haptics?.impactLight?.();
      pullY.settle(PTR_TRIGGER_DISTANCE);
      Promise.resolve()
        .then(() => latestRefresh.current())
        .finally(() => {
          if (!mountedRef.current || seq !== seqRef.current) return;
          send({ type: 'RESOLVE' });
          send({ type: 'RESET' });
          pullY.settle(0);
        });
    },
  });

  const trigger = useCallback(() => {
    if (disabled || snapshot.refreshing) return;
    send({ type: 'PULL', rawDistancePx: PTR_TRIGGER_DISTANCE });
    send({ type: 'RELEASE' });
  }, [disabled, snapshot.refreshing, send]);

  const pan = usePan({
    axis: 'y',
    // Whether this is a pull depends on how far the content has scrolled.
    shouldStart: (gesture) => !disabled && !snapshot.refreshing && scrollTopRef.current <= 0 && gesture.dy > 0,
    onStart: () => {
      pullingRef.current = true;
    },
    onMove: ({ distance }) => pullY.set(applyPullResistance(distance)),
    onEnd: ({ distance }) => {
      pullingRef.current = false;
      const damped = applyPullResistance(distance);
      if (damped >= PTR_TRIGGER_DISTANCE) {
        send({ type: 'PULL', rawDistancePx: damped });
        send({ type: 'RELEASE' });
      } else {
        pullY.settle(0);
        send({ type: 'RESET' });
      }
    },
  });

  const indicatorOpacity =
    typeof pullY.value === 'object' && pullY.value.interpolate
      ? pullY.value.interpolate({
          inputRange: [0, PTR_TRIGGER_DISTANCE * 0.4, PTR_TRIGGER_DISTANCE],
          outputRange: [0, 0.5, 1],
          extrapolate: 'clamp',
        })
      : snapshot.refreshing
        ? 1
        : 0;

  const Scroller = ScrollView ?? View;
  // Android gives a quick pull to its own scroll view before the drag above can take it. The system's
  // control catches those. Its spinner stays out of sight, because ours is shown.
  const quickPull =
    Platform.OS === 'android' && RefreshControl ? (
      <RefreshControl refreshing={false} enabled={!disabled} progressViewOffset={-400} onRefresh={trigger} />
    ) : undefined;

  return (
    <View
      {...pan.handlers}
      accessibilityActions={[{ name: 'refresh', label: messages.refresh }]}
      onAccessibilityAction={(event: { nativeEvent: { actionName: string } }) => {
        if (event.nativeEvent.actionName === 'refresh') trigger();
      }}
      style={{
        flex: 1,
        overflow: 'hidden',
        ...style,
      }}
    >
      <AnimatedView
        aria-hidden
        pointerEvents="none"
        style={{
          position: 'absolute',
          top: 10,
          left: 0,
          right: 0,
          alignItems: 'center',
          justifyContent: 'center',
          opacity: snapshot.refreshing ? 1 : indicatorOpacity,
        }}
      >
        <RefreshRing active={snapshot.refreshing} color={colors.text} trackColor={colors.track} />
      </AnimatedView>
      <AnimatedView style={{ flex: 1, transform: [{ translateY: pullY.value }] }}>
        <Scroller
          tabIndex={0}
          scrollEventThrottle={16}
          refreshControl={quickPull}
          onScroll={(event: { nativeEvent?: { contentOffset?: { y?: number } } }) => {
            const y = event?.nativeEvent?.contentOffset?.y ?? 0;
            scrollTopRef.current = y;
            if (Platform.OS === 'ios' && !pullingRef.current && !snapshot.refreshing && y < 0) {
              const damped = applyPullResistance(-y);
              pullY.set(damped);
            }
          }}
          style={{ flex: 1 }}
        >
          {children}
        </Scroller>
      </AnimatedView>
    </View>
  );
}

/** Follows the finger up, and yields on the way down. */
const NOTIFICATION_POINTS: Points = [
  [-1000, -1000],
  ...[0, 15, 50, 120, 300, 700].map((pull) => [pull, applyNotificationResistance(pull)] as const),
];

export interface NotificationProps {
  /** Controlled open state. */
  open?: boolean;
  /** Opens the notification on first render when uncontrolled. */
  defaultOpen?: boolean;
  /** Called when the notification opens, times out, or is dismissed. */
  onOpenChange?: (open: boolean) => void;
  /** Optional leading icon rendered at the start of the banner. */
  icon?: ReactNode;
  /** Short headline text. */
  title?: ReactNode;
  /** Supporting message under the title. */
  description?: ReactNode;
  /** Small timestamp text at the end of the title row. */
  time?: ReactNode;
  /** Makes the banner interactive when provided. */
  onPress?: () => void;
  /** Auto-dismiss delay in milliseconds; `0` keeps the banner visible. */
  durationMs?: number;
  /** Optional extra style for the banner panel. */
  style?: NativeStyle;
}

export function Notification({
  open,
  defaultOpen = false,
  onOpenChange,
  icon,
  title,
  description,
  time,
  onPress,
  durationMs = 4000,
  style,
}: NotificationProps) {
  const { View, Pressable, Text } = getRnPrimitives();
  const { messages } = useMonokNative();
  const { colors, type } = useLook();
  const popup = usePopupStyles();
  const AnimatedView = getAnimatedView();

  const [ownOpen, setOwnOpen] = useState(defaultOpen);
  const isOpen = open !== undefined ? open : ownOpen;

  const dragY = usePosition(0);
  const [height, setHeight] = useState(64);
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const timerSeqRef = useRef(0);
  const startTimeRef = useRef(0);
  const draggedRef = useRef(false);

  const changeOpen = useCallback(
    (next: boolean) => {
      if (open === undefined) setOwnOpen(next);
      onOpenChange?.(next);
    },
    [open, onOpenChange]
  );

  const clearTimer = useCallback(() => {
    if (timerRef.current !== undefined) {
      clearTimeout(timerRef.current);
      timerRef.current = undefined;
    }
  }, []);

  const scheduleTimer = useCallback(() => {
    clearTimer();
    if (!isOpen || durationMs <= 0) return;
    const seq = ++timerSeqRef.current;
    timerRef.current = setTimeout(() => {
      timerRef.current = undefined;
      if (seq !== timerSeqRef.current) return;
      changeOpen(false);
    }, durationMs);
  }, [clearTimer, isOpen, durationMs, changeOpen]);

  useEffect(() => {
    if (isOpen) {
      dragY.set(0);
      scheduleTimer();
    } else {
      clearTimer();
    }
    return clearTimer;
  }, [isOpen, durationMs, dragY, scheduleTimer, clearTimer]);

  const pan = usePan({
    axis: 'y',
    position: dragY,
    points: NOTIFICATION_POINTS,
    onStart: () => {
      draggedRef.current = true;
      startTimeRef.current = Date.now();
      clearTimer();
    },
    onEnd: ({ distance, speed }) => {
      const elapsed = Date.now() - startTimeRef.current;
      const shouldDismiss =
        (distance < -NOTIFICATION_FLICK_PX && elapsed < NOTIFICATION_FLICK_MS) ||
        -distance >= height / 2 ||
        speed < -300;
      if (shouldDismiss) {
        dragY.settle(-height - 40, () => changeOpen(false));
      } else {
        dragY.settle(0);
        scheduleTimer();
      }
      setTimeout(() => {
        draggedRef.current = false;
      }, 0);
    },
  });

  if (!isOpen) return null;

  const inner = (
    <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12, padding: 16 }}>
      {icon !== undefined && icon !== null && icon !== false ? (
        <View style={{ width: 28, height: 28, borderRadius: 8, alignItems: 'center', justifyContent: 'center' }}>
          {icon}
        </View>
      ) : null}
      <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
        {(title !== undefined && title !== null && title !== false) ||
        (time !== undefined && time !== null && time !== false) ? (
          <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 8 }}>
            {title !== undefined && title !== null && title !== false ? (
              typeof title === 'string' ? (
                <Text numberOfLines={1} style={{ ...type.callout, fontWeight: '600', color: colors.text, flexShrink: 1 }}>
                  {title}
                </Text>
              ) : (
                title
              )
            ) : (
              <View />
            )}
            {time !== undefined && time !== null && time !== false ? (
              <Text style={{ ...type.footnote, color: colors.onBarSecondary }}>{time}</Text>
            ) : null}
          </View>
        ) : null}
        {description !== undefined && description !== null && description !== false ? (
          typeof description === 'string' ? (
            <Text style={{ ...type.callout, color: colors.text }}>{description}</Text>
          ) : (
            description
          )
        ) : null}
      </View>
    </View>
  );

  return (
    <EdgeLayer edge="top">
      <Draggable
        pan={pan}
        view={AnimatedView}
        role="status"
        aria-live="polite"
        accessibilityActions={[{ name: 'dismiss', label: messages.dismiss }]}
        onAccessibilityAction={(event: { nativeEvent: { actionName: string } }) => {
          if (event.nativeEvent.actionName === 'dismiss') changeOpen(false);
        }}
        onLayout={(event: { nativeEvent: { layout: { height: number } } }) => {
          const h = event.nativeEvent.layout.height;
          if (h > 0 && Math.abs(h - height) > 1) setHeight(h);
        }}
        style={{
          alignSelf: 'center',
          width: '100%',
          maxWidth: 568,
          transform: [{ translateY: pan.shown }],
        }}
      >
        <Panel
          enterFrom={0.96}
          style={{
            ...popup.panel,
            borderRadius: 24,
            overflow: 'hidden',
            ...style,
          }}
        >
          {onPress ? (
            <Pressable
              role="button"
              onPress={() => {
                if (!draggedRef.current) onPress();
              }}
              style={({ pressed }: { pressed: boolean }) => ({
                backgroundColor: pressed ? colors.rowActive : 'transparent',
              })}
            >
              {inner}
            </Pressable>
          ) : (
            inner
          )}
        </Panel>
      </Draggable>
    </EdgeLayer>
  );
}
