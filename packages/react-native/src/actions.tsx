import React, { cloneElement, isValidElement, useCallback, useEffect, useId, useRef, useState, type ReactElement, type ReactNode } from 'react';
import {
  applySwipeResistance,
  SWIPE_ACTION_GAP,
  SWIPE_ACTION_PADDING,
  SWIPE_ACTION_SIZE,
  SWIPE_FULL_RATIO,
  SWIPE_VELOCITY_CLOSE,
  SWIPE_VELOCITY_OPEN,
  swipeSideWidth,
  formatMessage,
  type DialogDismissReason,
} from '@monok-ui/core';
import { hiddenFromReaders } from './internal/accessibility.js';
import { CrossIcon } from './internal/icons.js';
import { useLook } from './internal/look.js';
import { Draggable, getAnimatedView, useEntrance, usePan, usePosition, type Points } from './internal/motion.js';
import { FILL, Panel, Portal, useBackButton, useModal, usePopupStyles } from './internal/popup.js';
import { useSwipeListCoordinator } from './internal/swipe-context.js';
import type { NativeStyle } from './design.js';
import { useMonokNative } from './provider.js';
import { getRnPrimitives } from './runtime.js';

export interface ChipProps {
  /** Label shown inside the chip. */
  children?: ReactNode;
  /** Optional leading icon rendered before the label. */
  icon?: ReactNode;
  /** Whether the chip is currently selected. */
  selected?: boolean;
  /** Enables toggle mode and runs with the next selected state. */
  onSelectedChange?: (selected: boolean) => void;
  /** Adds a trailing remove button. */
  onRemove?: () => void;
  /** Disables toggling and removing the chip. */
  disabled?: boolean;
  /** Optional extra style. */
  style?: NativeStyle;
}

export function Chip({
  children,
  icon,
  selected = false,
  onSelectedChange,
  onRemove,
  disabled = false,
  style,
}: ChipProps) {
  const { View, Pressable, Text, Platform } = getRnPrimitives();
  const { messages } = useMonokNative();
  const { colors, radii } = useLook();

  const hasIcon = icon !== undefined && icon !== null && icon !== false;
  const interactive = Boolean(onSelectedChange);
  const removable = Boolean(onRemove);
  const labelText = typeof children === 'string' ? children : '';
  const tint = selected ? colors.onActionSoft : colors.text;

  const content = (
    <>
      {hasIcon ? (
        <View style={{ width: 16, height: 16, alignItems: 'center', justifyContent: 'center' }}>{icon}</View>
      ) : null}
      {typeof children === 'string' || typeof children === 'number' ? (
        <Text style={{ fontSize: 14, lineHeight: 20, fontWeight: '500', color: tint }}>{children}</Text>
      ) : (
        children
      )}
    </>
  );

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'flex-start',
        height: 32,
        borderRadius: radii.pill,
        backgroundColor: selected ? colors.actionSoft : colors.wellStrong,
        opacity: disabled ? 0.45 : 1,
        ...style,
      }}
    >
      {interactive ? (
        <Pressable
          role="button"
          aria-pressed={selected}
          aria-disabled={disabled || undefined}
          accessibilityState={Platform.OS === 'web' ? { disabled } : { selected, disabled }}
          disabled={disabled}
          hitSlop={{ top: 6, bottom: 6, left: 4, right: removable ? 0 : 4 }}
          onPress={() => {
            if (!disabled) onSelectedChange?.(!selected);
          }}
          style={({ pressed }: { pressed: boolean }) => ({
            flexDirection: 'row',
            alignItems: 'center',
            gap: 6,
            height: '100%',
            paddingStart: hasIcon ? 8 : 12,
            paddingEnd: removable ? 4 : 12,
            borderRadius: radii.pill,
            backgroundColor: pressed ? colors.rowActive : 'transparent',
          })}
        >
          {content}
        </Pressable>
      ) : (
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 6,
            height: '100%',
            paddingStart: hasIcon ? 8 : 12,
            paddingEnd: removable ? 4 : 12,
          }}
        >
          {content}
        </View>
      )}
      {removable ? (
        <Pressable
          role="button"
          aria-label={formatMessage(messages.removeItem, { label: labelText }).trim()}
          aria-disabled={disabled || undefined}
          accessibilityState={{ disabled }}
          disabled={disabled}
          hitSlop={10}
          onPress={() => {
            if (!disabled) onRemove?.();
          }}
          style={({ pressed }: { pressed: boolean }) => ({
            width: 24,
            height: 24,
            marginEnd: 4,
            borderRadius: radii.pill,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: pressed ? colors.rowActive : 'transparent',
            opacity: 0.78,
          })}
        >
          <CrossIcon color={tint} size={10} />
        </Pressable>
      ) : null}
    </View>
  );
}

export type SwipeActionsSide = 'leading' | 'trailing';
export type SwipeActionsOpen = SwipeActionsSide | null;

export interface SwipeAction {
  /** Identifies the action. */
  id: string;
  /** Short label shown inside the circle and announced by screen readers. */
  label: string;
  /** Optional icon rendered above the label. */
  icon?: ReactNode;
  /** Colors the circle with the danger background. */
  destructive?: boolean;
  /** Runs when tapped, full-swiped, or invoked as an accessibility action. */
  onAction: () => void;
}

export interface SwipeActionsProps {
  /** Actions revealed when swiping toward the end. */
  leading?: readonly SwipeAction[];
  /** Actions revealed when swiping toward the start. */
  trailing?: readonly SwipeAction[];
  /** Row content shown at rest. */
  children?: ReactNode;
  /** Runs the outermost action when dragged past 65% of the row width. */
  fullSwipe?: boolean;
  /** Controlled open side. */
  open?: SwipeActionsOpen;
  /** Initial open side when uncontrolled. */
  defaultOpen?: SwipeActionsOpen;
  /** Called when the open side changes. */
  onOpenChange?: (open: SwipeActionsOpen) => void;
  /** Optional extra style for the outer wrapper. */
  style?: NativeStyle;
}

/** The row follows as far as the actions are wide, and then yields. It does not move towards a side without any. */
function swipePoints(leadingWidth: number, trailingWidth: number): Points {
  const pulls = [0, 20, 60, 140, 300, 600];
  const side = (width: number, way: 1 | -1) =>
    width > 0
      ? pulls.map((pull) => [way * (width + pull), way * applySwipeResistance(width + pull, width)] as const)
      : [[way * 1000, 0] as const];
  return [...side(trailingWidth, -1).reverse(), [0, 0], ...side(leadingWidth, 1)];
}

export function SwipeActions({
  leading = [],
  trailing = [],
  children,
  fullSwipe = true,
  open,
  defaultOpen = null,
  onOpenChange,
  style,
}: SwipeActionsProps) {
  const { View, Pressable, Text, Platform } = getRnPrimitives();
  const { haptics } = useMonokNative();
  const { colors } = useLook();
  const AnimatedView = getAnimatedView();
  const rowId = useId();
  const coordinator = useSwipeListCoordinator();

  const [ownOpen, setOwnOpen] = useState<SwipeActionsOpen>(defaultOpen);
  const currentOpen = open !== undefined ? open : ownOpen;
  const [rowWidth, setRowWidth] = useState(320);

  const leadingWidth = swipeSideWidth(leading.length);
  const trailingWidth = swipeSideWidth(trailing.length);

  const translateX = usePosition(
    currentOpen === 'leading' ? leadingWidth : currentOpen === 'trailing' ? -trailingWidth : 0
  );
  const draggingRef = useRef(false);
  const [attempt, setAttempt] = useState(0);

  const setOpen = useCallback(
    (next: SwipeActionsOpen) => {
      if (next !== null) {
        coordinator?.claim(rowId, () => {
          if (open === undefined) setOwnOpen(null);
          onOpenChange?.(null);
        });
      } else {
        coordinator?.release(rowId);
      }
      if (open === undefined) setOwnOpen(next);
      onOpenChange?.(next);
    },
    [coordinator, rowId, open, onOpenChange]
  );

  useEffect(() => () => coordinator?.release(rowId), [coordinator, rowId]);

  useEffect(() => {
    if (draggingRef.current) return;
    if (currentOpen === 'leading' && leadingWidth > 0) {
      coordinator?.claim(rowId, () => {
        if (open === undefined) setOwnOpen(null);
        onOpenChange?.(null);
      });
      translateX.settle(leadingWidth);
    } else if (currentOpen === 'trailing' && trailingWidth > 0) {
      coordinator?.claim(rowId, () => {
        if (open === undefined) setOwnOpen(null);
        onOpenChange?.(null);
      });
      translateX.settle(-trailingWidth);
    } else {
      translateX.settle(0);
    }
  }, [currentOpen, leadingWidth, trailingWidth, translateX, coordinator, rowId, open, onOpenChange, attempt]);

  const pan = usePan({
    axis: 'x',
    enabled: leading.length > 0 || trailing.length > 0,
    position: translateX,
    rest: currentOpen === 'leading' ? leadingWidth : currentOpen === 'trailing' ? -trailingWidth : 0,
    points: swipePoints(leadingWidth, trailingWidth),
    onStart: () => {
      draggingRef.current = true;
    },
    onEnd: ({ raw: pulled, speed }) => {
      draggingRef.current = false;
      const raw = Math.min(leadingWidth > 0 ? pulled : 0, Math.max(trailingWidth > 0 ? pulled : 0, pulled));

      const fullThreshold = rowWidth * SWIPE_FULL_RATIO;
      if (fullSwipe && raw >= fullThreshold && leading.length > 0) {
        haptics?.impactLight?.();
        setOpen(null);
        translateX.settle(0);
        setAttempt((count) => count + 1);
        leading[0]!.onAction();
        return;
      }
      if (fullSwipe && raw <= -fullThreshold && trailing.length > 0) {
        haptics?.impactLight?.();
        setOpen(null);
        translateX.settle(0);
        setAttempt((count) => count + 1);
        trailing[trailing.length - 1]!.onAction();
        return;
      }

      let next: SwipeActionsOpen = null;
      if (raw > 0 && leadingWidth > 0) {
        if (speed > SWIPE_VELOCITY_OPEN) next = 'leading';
        else if (speed < -SWIPE_VELOCITY_CLOSE) next = null;
        else if (raw > leadingWidth / 2) next = 'leading';
      } else if (raw < 0 && trailingWidth > 0) {
        if (speed < -SWIPE_VELOCITY_OPEN) next = 'trailing';
        else if (speed > SWIPE_VELOCITY_CLOSE) next = null;
        else if (-raw > trailingWidth / 2) next = 'trailing';
      }

      setOpen(next);
      translateX.settle(next === 'leading' ? leadingWidth : next === 'trailing' ? -trailingWidth : 0);
      // The app may keep the old state. Then nothing else moves the row back.
      setAttempt((count) => count + 1);
    },
  });

  const allActions = [...leading, ...trailing];
  const accessibilityActions = allActions.map((action) => ({
    name: action.id,
    label: action.label,
  }));

  const renderSide = (actions: readonly SwipeAction[], side: SwipeActionsSide) => {
    const isSideOpen = currentOpen === side;
    return (
      <View
        pointerEvents={isSideOpen ? 'auto' : 'none'}
        {...hiddenFromReaders(!isSideOpen)}
        aria-hidden={!isSideOpen || undefined}
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          [side === 'leading' ? 'start' : 'end']: 0,
          flexDirection: 'row',
          alignItems: 'center',
          gap: SWIPE_ACTION_GAP,
          paddingHorizontal: SWIPE_ACTION_PADDING,
        }}
      >
        {actions.map((action) => (
          <Pressable
            key={action.id}
            role="button"
            aria-label={action.label}
            tabIndex={isSideOpen ? 0 : -1}
            focusable={isSideOpen}
            onPress={() => {
              haptics?.selection?.();
              action.onAction();
              setOpen(null);
            }}
            style={({ pressed }: { pressed: boolean }) => ({
              width: SWIPE_ACTION_SIZE,
              height: SWIPE_ACTION_SIZE,
              borderRadius: SWIPE_ACTION_SIZE / 2,
              backgroundColor: action.destructive ? colors.danger : colors.action,
              alignItems: 'center',
              justifyContent: 'center',
              gap: 2,
              padding: 4,
              opacity: pressed ? 0.8 : 1,
            })}
          >
            {action.icon !== undefined && action.icon !== null && action.icon !== false ? action.icon : null}
            <Text
              numberOfLines={1}
              style={{
                fontSize: 10.5,
                lineHeight: 13,
                fontWeight: '600',
                color: action.destructive ? colors.onDanger : colors.onAction,
              }}
            >
              {action.label}
            </Text>
          </Pressable>
        ))}
      </View>
    );
  };

  return (
    <View
      onLayout={(event: { nativeEvent: { layout: { width: number } } }) => {
        const w = event.nativeEvent.layout.width;
        if (w > 0 && Math.abs(w - rowWidth) > 1) setRowWidth(w);
      }}
      style={{
        overflow: 'hidden',
        backgroundColor: colors.canvas,
        ...style,
      }}
    >
      {leading.length > 0 ? renderSide(leading, 'leading') : null}
      {trailing.length > 0 ? renderSide(trailing, 'trailing') : null}
      <Draggable
        pan={pan}
        view={AnimatedView}
        accessibilityActions={accessibilityActions}
        onAccessibilityAction={(event: { nativeEvent: { actionName: string } }) => {
          const match = allActions.find((a) => a.id === event.nativeEvent.actionName);
          if (match) {
            match.onAction();
            setOpen(null);
          }
        }}
        style={{
          backgroundColor: colors.content,
          transform: [{ translateX: pan.shown }],
        }}
      >
        {children}
      </Draggable>
    </View>
  );
}

export interface ActionSheetItem {
  /** Identifies the action. */
  id: string;
  /** Text of the button. */
  label: string;
  /** Colors the button text as a warning. */
  destructive?: boolean;
  /** Shows the button, but it cannot be pressed. */
  disabled?: boolean;
  /** Runs when this action is chosen. */
  onSelect?: () => void;
}

export type NativeActionSheetItem = ActionSheetItem;

export interface NativeActionSheetDriver {
  present(request: {
    presentationId: string;
    title?: string;
    message?: string;
    items: ActionSheetItem[];
    cancelLabel: string;
  }): boolean;
}

export interface ActionSheetProps {
  /** Optional button that opens the action sheet. */
  trigger?: ReactNode;
  /** Optional heading at the top of the panel. */
  title?: ReactNode;
  /** Optional supporting text under the title. */
  description?: ReactNode;
  /** Alias for `description` kept for existing native presenter callers. */
  message?: string;
  /** Actions rendered as pill buttons inside the panel. */
  items: readonly ActionSheetItem[];
  /** Called with the selected item's id when chosen. */
  onSelect?: (id: string) => void;
  /** Label for the final cancel button. Defaults to the built-in cancel text. */
  cancelLabel?: ReactNode;
  /** Controlled open state. */
  open?: boolean;
  /** Opens the action sheet on first render when uncontrolled. */
  defaultOpen?: boolean;
  /** Called when the sheet opens or closes, with the dismissal reason. */
  onOpenChange?: (open: boolean, reason?: DialogDismissReason) => void;
  /** Optional native presenter driver; falls back to the glass panel when unhandled. */
  nativePresenter?: NativeActionSheetDriver;
}

function SheetBackdrop({ color }: { color: string | undefined }) {
  const AnimatedView = getAnimatedView();
  return <AnimatedView pointerEvents="none" style={{ ...FILL, ...useEntrance(1), backgroundColor: color }} />;
}

function SheetButton({
  label,
  destructive,
  disabled,
  bold,
  onPress,
}: {
  label: ReactNode;
  destructive?: boolean;
  disabled?: boolean;
  bold?: boolean;
  onPress: () => void;
}) {
  const { Pressable, Text } = getRnPrimitives();
  const { colors, radii } = useLook();
  const [pressed, setPressed] = useState(false);
  return (
    <Pressable
      role="button"
      aria-disabled={disabled || undefined}
      accessibilityState={{ disabled: Boolean(disabled) }}
      disabled={disabled}
      onPress={onPress}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      style={{
        minHeight: 50,
        paddingVertical: 12,
        paddingHorizontal: 20,
        borderRadius: radii.pill,
        backgroundColor: pressed ? colors.rowActive : colors.wellStrong,
        alignItems: 'center',
        justifyContent: 'center',
        opacity: disabled ? 0.45 : 1,
      }}
    >
      <Text
        style={{
          fontSize: 17,
          lineHeight: 22,
          fontWeight: bold ? '600' : '500',
          color: destructive ? colors.onBarDanger : colors.text,
        }}
      >
        {label}
      </Text>
    </Pressable>
  );
}

export function ActionSheet({
  trigger,
  title,
  description,
  message,
  items,
  onSelect,
  cancelLabel,
  open,
  defaultOpen = false,
  onOpenChange,
  nativePresenter,
}: ActionSheetProps) {
  const { View, Pressable, Text } = getRnPrimitives();
  const { messages, insets, haptics } = useMonokNative();
  const { colors, type } = useLook();
  const popup = usePopupStyles();
  const modalId = useId();
  const [ownOpen, setOwnOpen] = useState(defaultOpen);
  const isOpen = open ?? ownOpen;

  const [delegated, setDelegated] = useState(false);

  const change = useCallback(
    (next: boolean, reason?: DialogDismissReason) => {
      if (open === undefined) setOwnOpen(next);
      onOpenChange?.(next, reason);
    },
    [open, onOpenChange]
  );

  const close = useCallback(
    (reason: DialogDismissReason = 'close-trigger') => change(false, reason),
    [change]
  );

  const bodyText = description ?? message;
  const resolvedCancel = cancelLabel ?? messages.cancel;

  useEffect(() => {
    if (!isOpen || !nativePresenter) {
      setDelegated(false);
      return;
    }
    const handled = nativePresenter.present({
      presentationId: modalId,
      title: typeof title === 'string' ? title : undefined,
      message: typeof bodyText === 'string' ? bodyText : undefined,
      items: [...items],
      cancelLabel: typeof resolvedCancel === 'string' ? resolvedCancel : messages.cancel,
    });
    setDelegated(handled);
  }, [isOpen, nativePresenter, modalId, title, bodyText, items, resolvedCancel, messages.cancel]);

  const showPanel = isOpen && !delegated;
  const covered = useModal(modalId, showPanel);
  useBackButton(showPanel, () => close('back-button'));

  const triggerNode = (() => {
    if (!trigger) return null;
    if (isValidElement(trigger)) {
      const own = trigger as ReactElement<{ onPress?: () => unknown }>;
      return cloneElement(own, {
        onPress: () => {
          change(true);
          return own.props.onPress?.();
        },
      });
    }
    return (
      <Pressable role="button" onPress={() => change(true)} hitSlop={10}>
        <Text style={type.body}>{trigger}</Text>
      </Pressable>
    );
  })();

  const label = typeof title === 'string' ? title : messages.actions;

  return (
    <>
      {triggerNode}
      {showPanel ? (
        <Portal>
          <View
            data-scope="action-sheet"
            {...hiddenFromReaders(covered)}
            style={{
              ...FILL,
              justifyContent: 'flex-end',
              alignItems: 'center',
              paddingHorizontal: 8,
              paddingBottom: Math.max(8, insets.bottom),
            }}
          >
            <SheetBackdrop color={colors.backdrop} />
            <Pressable
              style={FILL}
              focusable={false}
              tabIndex={-1}
              role="button"
              aria-label={messages.close}
              onPress={() => close('backdrop')}
            />
            <Panel
              enterFrom={0.96}
              role="dialog"
              aria-modal
              accessibilityViewIsModal
              aria-label={label}
              style={{
                ...popup.panel,
                width: '100%',
                maxWidth: 400,
                padding: 16,
                borderRadius: 34,
                gap: 8,
              }}
            >
              {title !== undefined && title !== null && title !== false ? (
                typeof title === 'string' ? (
                  <Text role="heading" style={{ ...type.title, textAlign: 'center', marginBottom: bodyText ? 0 : 6 }}>
                    {title}
                  </Text>
                ) : (
                  title
                )
              ) : null}
              {bodyText !== undefined && bodyText !== null && bodyText !== false ? (
                typeof bodyText === 'string' ? (
                  <Text style={{ ...type.callout, textAlign: 'center', marginBottom: 6 }}>{bodyText}</Text>
                ) : (
                  bodyText
                )
              ) : null}
              <View style={{ gap: 8 }}>
                {items.map((item) => (
                  <SheetButton
                    key={item.id}
                    label={item.label}
                    destructive={item.destructive}
                    disabled={item.disabled}
                    onPress={() => {
                      if (item.disabled) return;
                      haptics?.selection?.();
                      item.onSelect?.();
                      onSelect?.(item.id);
                      close('close-trigger');
                    }}
                  />
                ))}
                <SheetButton label={resolvedCancel} bold onPress={() => close('close-trigger')} />
              </View>
            </Panel>
          </View>
        </Portal>
      ) : null}
    </>
  );
}
