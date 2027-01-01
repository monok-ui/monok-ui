'use client';

import * as React from 'react';
import { createNotificationControl } from '@monok-ui/dom';
import { toPartProps, partClass, useTheme } from './theme.js';
import { Portal } from './portal.js';
import { isShown, mergePartProps, useIsomorphicLayoutEffect, useMergedRef } from '@monok-ui/adapters/react';

export interface NotificationProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title' | 'children'> {
  /** Controlled open state. */
  open?: boolean;
  /** Opens the notification on first render when uncontrolled. */
  defaultOpen?: boolean;
  /** Called when the notification opens, times out, or is dismissed by swiping up. */
  onOpenChange?: (open: boolean) => void;
  /** Optional leading icon rendered at the start of the banner. */
  icon?: React.ReactNode;
  /** Short headline text in the banner. */
  title?: React.ReactNode;
  /** Supporting message under the title. */
  description?: React.ReactNode;
  /** Small timestamp label at the end of the title row. */
  time?: React.ReactNode;
  /** Makes the banner interactive as a button when provided. */
  onPress?: () => void;
  /** Auto-dismiss delay in milliseconds; `0` keeps the banner visible. */
  durationMs?: number;
}

export const Notification = React.forwardRef<HTMLDivElement, NotificationProps>(
  function Notification(
    {
      open,
      defaultOpen = false,
      onOpenChange,
      icon,
      title,
      description,
      time,
      onPress,
      durationMs = 4000,
      className,
      style,
      ...rest
    },
    ref
  ) {
    const __mkTheme = useTheme();
  const { messages } = __mkTheme;
    const [ownOpen, setOwnOpen] = React.useState(defaultOpen);
    const isOpen = open !== undefined ? open : ownOpen;

    const rootRef = React.useRef<HTMLDivElement | null>(null);
    const mergedRef = useMergedRef(ref, rootRef);

    const latestChange = React.useRef<(next: boolean) => void>(() => {});
    latestChange.current = (next) => {
      if (open === undefined) setOwnOpen(next);
      onOpenChange?.(next);
    };
    const latestPress = React.useRef(onPress);
    latestPress.current = onPress;

    const control = React.useMemo(
      () =>
        createNotificationControl({
          onOpenChange: (next) => latestChange.current(next),
          onPress: () => latestPress.current?.(),
        }),
      []
    );

    useIsomorphicLayoutEffect(() => {
      control.setElement(rootRef.current);
      control.sync(isOpen, durationMs);
    }, [control, isOpen, durationMs]);

    React.useEffect(() => () => control.destroy(), [control]);

    if (!isOpen) return null;

    const hasPress = Boolean(onPress);
    const parts = control.connect({
      open: isOpen,
      durationMs,
      hasPress,
      closeLabel: messages.close,
    });
    const Body = hasPress ? 'button' : 'div';
    const hasHeader = isShown(title) || isShown(time);

    return (
      <Portal exemptFromInert>
        <div
          {...mergePartProps(toPartProps(parts.root, __mkTheme), { ...rest, className })}
          
          style={style}
          ref={mergedRef}
        >
          <Body {...toPartProps(parts.body)}>
            {isShown(icon) ? <span {...toPartProps(parts.icon)}>{icon}</span> : null}
            <span {...toPartProps(parts.content)}>
              {hasHeader ? (
                <span {...toPartProps(parts.header)}>
                  {isShown(title) ? <span {...toPartProps(parts.title)}>{title}</span> : null}
                  {isShown(time) ? <span {...toPartProps(parts.time)}>{time}</span> : null}
                </span>
              ) : null}
              {isShown(description) ? (
                <span {...toPartProps(parts.description)}>{description}</span>
              ) : null}
            </span>
          </Body>
        </div>
      </Portal>
    );
  }
);
