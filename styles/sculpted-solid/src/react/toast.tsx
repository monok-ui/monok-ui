'use client';

import * as React from 'react';
import {
  createToastQueueMachine,
  type ToastQueueEvent,
  type ToastQueueProps as CoreToastQueueProps,
  type ToastQueueSnapshot,
} from '@monok-ui/core';
import { createToasterControl, EMPTY_TOAST_SNAPSHOT, getToastAction, getToastQueue, type ToastAction, type ToastPosition } from '@monok-ui/dom';
import { toPartProps, partClass, useTheme } from './theme.js';
import { CloseIcon } from './icons.js';
import { Portal } from './portal.js';
import { useMachine, mergePartProps } from '@monok-ui/adapters/react';

export { toast } from '@monok-ui/dom';
export type { ToastAction, ToastOptions, ToastPosition, ToastPromiseMessages } from '@monok-ui/dom';

export interface ToastViewportProps {
  snapshot: ToastQueueSnapshot;
  send: (event: ToastQueueEvent) => void;
  /** Accessible name of the dismiss button. */
  closeLabel?: string;
  position?: ToastPosition;
  /** Keeps the live region in the page while it is empty, so the first toast is announced. */
  keepMounted?: boolean;
  getAction?: (id: string) => ToastAction | undefined;
  className?: string;
}

export function ToastViewport({
  snapshot,
  send,
  closeLabel,
  position = 'bottom-end',
  keepMounted = false,
  getAction,
  className,
}: ToastViewportProps): React.ReactElement | null {
  const viewportRef = React.useRef<HTMLDivElement | null>(null);
  const __mkTheme = useTheme();
  const { messages } = __mkTheme;
  const control = React.useMemo(
    () => createToasterControl({ send, getViewport: () => viewportRef.current }),
    [send]
  );
  React.useEffect(() => control.bind(), [control]);

  if (snapshot.items.length === 0 && !keepMounted) return null;
  const parts = control.connect(snapshot, {
    position,
    label: messages.notifications,
    dismissLabel: closeLabel ?? messages.dismiss,
  });

  return (
    <div {...mergePartProps(toPartProps(parts.viewport), { className })} ref={viewportRef}>
      {snapshot.items.map((item, index) => {
        const action = getAction?.(item.id);
        return (
          <div key={item.id} {...toPartProps(parts.getItem(item, index))}>
            <div {...toPartProps(parts.text)}>
              <strong>
                {item.title}
                {item.count > 1 ? ` (${item.count})` : null}
              </strong>
              {item.description ? <span>{item.description}</span> : null}
            </div>
            {action ? (
              <button {...toPartProps(parts.getActionTrigger(item.id, action))}>{action.label}</button>
            ) : null}
            <button {...toPartProps(parts.getDismissTrigger(item.id))}>
              <CloseIcon />
            </button>
          </div>
        );
      })}
    </div>
  );
}

export function useToastQueue(props: CoreToastQueueProps = {}) {
  return useMachine(createToastQueueMachine, props);
}

export interface ToasterProps {
  /** Corner or edge the toasts stack from. */
  position?: ToastPosition;
  /** Most toasts kept on screen. Older ones are dropped. */
  maxVisible?: number;
  /** Default time on screen, in milliseconds. */
  durationMs?: number;
  /** Class for the stack. */
  className?: string;
}

const subscribeToQueue = (onChange: () => void) => getToastQueue().subscribe(onChange);
const readQueue = () => getToastQueue().getSnapshot();
const readEmptyQueue = () => EMPTY_TOAST_SNAPSHOT;
const sendToQueue = (event: ToastQueueEvent) => getToastQueue().send(event);

export function Toaster({
  position = 'bottom-end',
  maxVisible = 3,
  durationMs = 4000,
  className,
}: ToasterProps): React.ReactElement {
  const snapshot = React.useSyncExternalStore(subscribeToQueue, readQueue, readEmptyQueue);
  React.useEffect(() => {
    getToastQueue().patchProps({ maxVisible, defaultDurationMs: durationMs });
  }, [maxVisible, durationMs]);

  return (
    <Portal exemptFromInert>
      <ToastViewport
        keepMounted
        snapshot={snapshot}
        send={sendToQueue}
        position={position}
        getAction={getToastAction}
        className={className}
      />
    </Portal>
  );
}
