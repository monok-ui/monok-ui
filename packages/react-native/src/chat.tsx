import React, { Children, cloneElement, isValidElement, useCallback, useEffect, useRef, useState, type ReactElement, type ReactNode } from 'react';
import type { NativeStyle } from './design.js';
import { SendArrowIcon } from './internal/icons.js';
import { useLook } from './internal/look.js';
import { getAnimatedView } from './internal/motion.js';
import { Bar, useKeyboardHeight } from './internal/popup.js';
import { useMonokNative } from './provider.js';
import { getRnPrimitives, type RnAnimatedValueLike, type RnMeasurable } from './runtime.js';

export type MessageFrom = 'me' | 'other';

interface MessageGroupMeta {
  _groupFirst?: boolean;
  _groupLast?: boolean;
  _isFirstInList?: boolean;
}

export interface MessageProps {
  /** Sender side for alignment, color and grouping. */
  from: MessageFrom;
  /** Optional sender name shown above the first bubble in a group. */
  author?: string;
  /** Optional avatar element shown beside the last bubble in a group. */
  avatar?: ReactNode;
  /** Optional timestamp shown in the metadata line under the bubble. */
  time?: string;
  /** Optional delivery status shown under the bubble. */
  status?: string;
  /** Bubble content. */
  children?: ReactNode;
  /** Optional style overrides for the message row. */
  style?: NativeStyle;
}

/** A single message bubble with grouping, author, avatar, timestamp and status. */
export function Message({
  from,
  author,
  avatar,
  time,
  status,
  children,
  style,
  ...internal
}: MessageProps & MessageGroupMeta) {
  const { View, Text } = getRnPrimitives();
  const look = useLook();
  const groupFirst = internal._groupFirst ?? true;
  const groupLast = internal._groupLast ?? true;
  const isFirst = internal._isFirstInList ?? false;
  const isMe = from === 'me';
  const showMeta = Boolean(time || status);

  return (
    <View
      data-scope="message"
      data-part="root"
      data-from={from}
      data-group-first={groupFirst ? 'true' : undefined}
      data-group-last={groupLast ? 'true' : undefined}
      style={{
        flexDirection: isMe ? 'row-reverse' : 'row',
        alignItems: 'flex-end',
        alignSelf: isMe ? 'flex-end' : 'flex-start',
        gap: 8,
        marginTop: isFirst ? 0 : groupFirst ? 8 : 2,
        maxWidth: '78%',
        ...style,
      }}
    >
      {avatar !== undefined && avatar !== null ? (
        <View
          data-part="avatar"
          style={{
            width: 28,
            height: 28,
            borderRadius: look.radii.pill,
            overflow: 'hidden',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: groupLast ? look.colors.wellStrong : 'transparent',
            opacity: groupLast ? 1 : 0,
            flexShrink: 0,
          }}
        >
          {groupLast
            ? typeof avatar === 'string'
              ? <Text style={{ ...look.type.caption, fontWeight: '600', color: look.colors.text }}>{avatar}</Text>
              : avatar
            : null}
        </View>
      ) : null}
      <View
        data-part="body"
        style={{
          alignItems: isMe ? 'flex-end' : 'flex-start',
          maxWidth: '100%',
          minWidth: 0,
          flexShrink: 1,
        }}
      >
        {groupFirst && author ? (
          <Text
            data-part="author"
            style={{
              ...look.type.caption,
              marginBottom: 2,
              paddingHorizontal: 12,
            }}
          >
            {author}
          </Text>
        ) : null}
        <View
          data-part="bubble"
          data-from={from}
          style={{
            paddingVertical: 7,
            paddingHorizontal: 13,
            borderRadius: 18,
            backgroundColor: isMe ? look.colors.action : look.colors.bubble,
            maxWidth: '100%',
          }}
        >
          {typeof children === 'string' || typeof children === 'number' ? (
            <Text style={{ ...look.type.body, color: isMe ? look.colors.onAction : look.colors.onBubble }}>
              {children}
            </Text>
          ) : (
            children
          )}
        </View>
        {showMeta ? (
          <View
            data-part="meta"
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
              marginTop: 2,
              paddingHorizontal: 6,
            }}
          >
            {time ? <Text style={look.type.caption}>{time}</Text> : null}
            {status ? <Text style={look.type.caption}>{status}</Text> : null}
          </View>
        ) : null}
      </View>
    </View>
  );
}

function TypingBubble({ label }: { label: string }) {
  const { View, Text, Animated } = getRnPrimitives();
  const { reduceMotion } = useMonokNative();
  const look = useLook();
  const AnimatedView = getAnimatedView();
  const dotsRef = useRef<RnAnimatedValueLike[]>([]);
  if (dotsRef.current.length === 0 && Animated) {
    dotsRef.current = [new Animated.Value(0.35), new Animated.Value(0.35), new Animated.Value(0.35)];
  }

  useEffect(() => {
    if (reduceMotion || dotsRef.current.length === 0) return;
    let step = 0;
    const tick = () => {
      dotsRef.current.forEach((dot, idx) => {
        dot.setValue(idx === step % 3 ? 0.95 : 0.35);
      });
      step += 1;
    };
    tick();
    const timer = setInterval(tick, 300);
    return () => clearInterval(timer);
  }, [reduceMotion]);

  return (
    <View
      data-scope="message"
      data-part="typing"
      role="status"
      aria-label={label}
      accessibilityLabel={label}
      style={{ alignSelf: 'flex-start', marginTop: 8 }}
    >
      <View
        data-part="bubble"
        data-typing="true"
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 5,
          minHeight: 36,
          paddingHorizontal: 14,
          borderRadius: 18,
          backgroundColor: look.colors.bubble,
        }}
      >
        {[0, 1, 2].map((index) => {
          const val = dotsRef.current[index];
          return (
            <AnimatedView
              key={index}
              data-part="typing-dot"
              style={{
                width: 8,
                height: 8,
                borderRadius: look.radii.pill,
                backgroundColor: look.colors.onBubble,
                opacity: reduceMotion ? 0.65 : val ?? 0.5,
              }}
            />
          );
        })}
        <Text
          style={{
            position: 'absolute',
            width: 1,
            height: 1,
            overflow: 'hidden',
            opacity: 0,
          }}
        >
          {label}
        </Text>
      </View>
    </View>
  );
}

export interface MessageListProps {
  /** Shows an animated typing indicator bubble with a screen-reader label. */
  typing?: boolean;
  /** Message elements rendered inside the conversation log. */
  children?: ReactNode;
  /** Accessible label for the message log. */
  'aria-label'?: string;
  /** Optional style overrides for the scrollable container. */
  style?: NativeStyle;
}

const NEAR_BOTTOM_PX = 80;

/** Conversation scroll view that groups consecutive messages and sticks to the end unless scrolled up. */
export function MessageList({
  typing = false,
  children,
  'aria-label': ariaLabel,
  style,
}: MessageListProps) {
  const { View, ScrollView } = getRnPrimitives();
  const { messages, reduceMotion } = useMonokNative();
  const scrollRef = useRef<{ scrollToEnd?: (opts: { animated?: boolean }) => void } | null>(null);
  const stickRef = useRef(true);
  const layoutHeightRef = useRef(0);
  const contentHeightRef = useRef(0);

  const items = Children.toArray(children);
  const grouped = items.map((child, index) => {
    if (!isValidElement(child)) return child;
    const prev = index > 0 ? items[index - 1] : null;
    const next = index < items.length - 1 ? items[index + 1] : null;
    const ownProps = (child as ReactElement<{ from?: MessageFrom }>).props;
    if (!ownProps?.from) return child;
    const prevFrom = isValidElement(prev) ? (prev as ReactElement<{ from?: MessageFrom }>).props?.from : undefined;
    const nextFrom = isValidElement(next) ? (next as ReactElement<{ from?: MessageFrom }>).props?.from : undefined;
    return cloneElement(child as ReactElement<MessageGroupMeta>, {
      _isFirstInList: index === 0,
      _groupFirst: prevFrom !== ownProps.from,
      _groupLast: nextFrom !== ownProps.from,
    });
  });

  const scrollToEndIfSticky = useCallback(() => {
    if (stickRef.current) {
      scrollRef.current?.scrollToEnd?.({ animated: !reduceMotion });
    }
  }, [reduceMotion]);

  useEffect(() => {
    if (typing) scrollToEndIfSticky();
  }, [typing, scrollToEndIfSticky]);

  const Scroller = ScrollView ?? View;

  return (
    <Scroller
      ref={scrollRef}
      data-scope="message-list"
      data-part="root"
      role="log"
      aria-label={ariaLabel ?? messages.messagesLabel}
      accessibilityLabel={ariaLabel ?? messages.messagesLabel}
      aria-live="polite"
      scrollEventThrottle={16}
      onLayout={(event: { nativeEvent?: { layout?: { height?: number } } }) => {
        const h = event.nativeEvent?.layout?.height;
        if (typeof h === 'number') layoutHeightRef.current = h;
      }}
      onContentSizeChange={(_w: number, h: number) => {
        contentHeightRef.current = h;
        scrollToEndIfSticky();
      }}
      onScroll={(event: {
        nativeEvent?: {
          contentOffset?: { y?: number };
          contentSize?: { height?: number };
          layoutMeasurement?: { height?: number };
        };
      }) => {
        const ne = event.nativeEvent;
        if (!ne?.contentOffset || !ne.contentSize || !ne.layoutMeasurement) return;
        const offsetY = ne.contentOffset.y ?? 0;
        const cHeight = ne.contentSize.height ?? contentHeightRef.current;
        const lHeight = ne.layoutMeasurement.height ?? layoutHeightRef.current;
        stickRef.current = cHeight - offsetY - lHeight <= NEAR_BOTTOM_PX;
      }}
      style={{ flex: 1, ...style }}
      contentContainerStyle={{ paddingVertical: 12, paddingHorizontal: 16, flexGrow: 1 }}
    >
      {grouped}
      {typing ? <TypingBubble label={messages.typingIndicator} /> : null}
    </Scroller>
  );
}

export interface MessageBarProps {
  /** Controlled draft text. */
  value?: string;
  /** Initial draft text when uncontrolled. */
  defaultValue?: string;
  /** Called whenever the draft text changes. */
  onValueChange?: (value: string) => void;
  /** Called with the draft text when the user submits. */
  onSend?: (value: string) => void;
  /** Placeholder and accessible label for the text input. */
  placeholder?: string;
  /** Accessible label for the round send button. */
  sendLabel?: string;
  /** Disables typing and sending. */
  disabled?: boolean;
  /** Optional control rendered before the pill field. */
  leading?: ReactNode;
  /** Optional control rendered after the pill field. */
  trailing?: ReactNode;
  /** Optional style overrides for the root container. */
  style?: NativeStyle;
}

const INPUT_LINE_HEIGHT = 22;
const INPUT_MIN_HEIGHT = 32;
const INPUT_MAX_HEIGHT = INPUT_LINE_HEIGHT * 5 + 10;

/** Floating message composer that grows up to five lines and shows a round send button. */
export function MessageBar({
  value,
  defaultValue = '',
  onValueChange,
  onSend,
  placeholder,
  sendLabel,
  disabled = false,
  leading,
  trailing,
  style,
}: MessageBarProps) {
  const { View, Text, TextInput, Pressable } = getRnPrimitives();
  const { messages, haptics, layerRef } = useMonokNative();
  const look = useLook();
  const [innerValue, setInnerValue] = useState(defaultValue);
  const [inputHeight, setInputHeight] = useState(INPUT_MIN_HEIGHT);
  const currentValue = value !== undefined ? value : innerValue;
  const canSend = !disabled && currentValue.trim().length > 0;
  const label = placeholder ?? messages.messagePlaceholder;
  const sendText = sendLabel ?? messages.send;
  const Control = TextInput ?? Text;
  // On iOS the keyboard lies over the app, so the bar moves up by as much as it would be covered.
  const keyboard = useKeyboardHeight();
  const barRef = useRef<RnMeasurable | null>(null);
  const [covered, setCovered] = useState(0);
  useEffect(() => {
    if (!keyboard) return setCovered(0);
    layerRef.current?.measureInWindow?.((_x, top, _width, height) =>
      barRef.current?.measureInWindow?.((_left, y, _barWidth, barHeight) =>
        setCovered((moved) => Math.max(0, y + moved + barHeight + 8 - (top + height - keyboard)))
      )
    );
  }, [keyboard, layerRef]);

  const handleChange = (next: string) => {
    if (value === undefined) setInnerValue(next);
    if (!next) setInputHeight(INPUT_MIN_HEIGHT);
    onValueChange?.(next);
  };

  const handleSend = () => {
    if (!canSend) return;
    haptics?.impactLight?.();
    onSend?.(currentValue);
    if (value === undefined) {
      setInnerValue('');
      setInputHeight(INPUT_MIN_HEIGHT);
    }
  };

  return (
    <View
      ref={barRef}
      collapsable={false}
      data-scope="message-bar"
      data-part="root"
      data-disabled={disabled ? 'true' : undefined}
      style={{
        ...(covered ? { transform: [{ translateY: -covered }], zIndex: 1 } : undefined),
        flexDirection: 'row',
        alignItems: 'flex-end',
        gap: 8,
        width: '100%',
        opacity: disabled ? 0.5 : 1,
        ...style,
      }}
    >
      {leading ? (
        <View data-part="leading" style={{ minHeight: 44, justifyContent: 'center', flexShrink: 0 }}>
          {leading}
        </View>
      ) : null}
      <Bar
        data-part="field"
        style={{
          flex: 1,
          flexDirection: 'row',
          alignItems: 'flex-end',
          gap: 6,
          minWidth: 0,
          minHeight: 44,
          paddingVertical: 4,
          paddingStart: 16,
          paddingEnd: 4,
          borderRadius: 22,
        }}
      >
        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'flex-end', gap: 6, minWidth: 0, zIndex: 1 }}>
          <Control
            data-part="input"
            role="textbox"
            multiline
            editable={!disabled}
            value={currentValue}
            onChangeText={handleChange}
            placeholder={label}
            placeholderTextColor={look.colors.onBarSecondary}
            aria-label={label}
            accessibilityLabel={label}
            selectionColor={look.colors.accent}
            onContentSizeChange={(event: { nativeEvent?: { contentSize?: { height?: number } } }) => {
              const h = event.nativeEvent?.contentSize?.height;
              if (typeof h === 'number') {
                setInputHeight(Math.max(INPUT_MIN_HEIGHT, Math.min(INPUT_MAX_HEIGHT, Math.ceil(h))));
              }
            }}
            style={{
              flex: 1,
              minWidth: 0,
              height: inputHeight,
              maxHeight: INPUT_MAX_HEIGHT,
              paddingVertical: 5,
              paddingHorizontal: 0,
              fontSize: 17,
              lineHeight: INPUT_LINE_HEIGHT,
              color: look.colors.text,
              outlineWidth: 0,
              textAlignVertical: 'center',
            }}
          />
          {canSend ? (
            <Pressable
              data-part="send"
              role="button"
              accessibilityRole="button"
              aria-label={sendText}
              accessibilityLabel={sendText}
              onPress={handleSend}
              hitSlop={6}
              style={{
                width: 36,
                height: 36,
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <View
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: look.radii.pill,
                  backgroundColor: look.colors.action,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <SendArrowIcon color={look.colors.onAction} size={16} />
              </View>
            </Pressable>
          ) : null}
        </View>
      </Bar>
      {trailing ? (
        <View data-part="trailing" style={{ minHeight: 44, justifyContent: 'center', flexShrink: 0 }}>
          {trailing}
        </View>
      ) : null}
    </View>
  );
}
