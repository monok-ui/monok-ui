/** Page-wide toast queue and the behavior of the region that shows it, shared by every web framework. */
import {
  createToastApi,
  shouldDismissSwipe,
  type ToastAction,
  type ToastItem,
  type ToastQueueEvent,
  type ToastQueueSnapshot,
} from '@monok-ui/core';
import { connectToastViewport } from './connectors-extra.js';
import { isImeComposing, type DomPartProps } from './normalize.js';

export type ToastPosition = 'bottom-end' | 'bottom-center' | 'top-end' | 'top-center';

const api = createToastApi({ canShow: () => typeof document !== 'undefined' });

/** Shows a toast from anywhere in the app. Render one toaster near the root to display them. */
export const { toast, getToastQueue, getToastAction } = api;

export { EMPTY_TOAST_SNAPSHOT } from '@monok-ui/core';
export type { ToastAction, ToastOptions, ToastPromiseMessages } from '@monok-ui/core';

export interface ToasterView {
  position: ToastPosition;
  label: string;
  dismissLabel: string;
}

export function createToasterControl(config: {
  send: (event: ToastQueueEvent) => void;
  getViewport: () => HTMLElement | null;
}) {
  const { send, getViewport } = config;
  let swipe: { id: string; y: number; at: number } | null = null;

  return {
    /** Pauses toasts while the tab is hidden, and moves focus to them on Alt+T. */
    bind(): () => void {
      const onVisibilityChange = () => {
        send({ type: 'SET_VISIBILITY_PAUSED', value: document.hidden });
      };
      const onKeyDown = (event: KeyboardEvent) => {
        if (isImeComposing(event) || !event.altKey || event.key.toLowerCase() !== 't') return;
        event.preventDefault();
        send({ type: 'SET_EXPANDED', value: true });
        getViewport()?.focus();
      };
      document.addEventListener('visibilitychange', onVisibilityChange);
      window.addEventListener('keydown', onKeyDown);
      return () => {
        document.removeEventListener('visibilitychange', onVisibilityChange);
        window.removeEventListener('keydown', onKeyDown);
      };
    },
    connect(snapshot: ToastQueueSnapshot, view: ToasterView) {
      const base = connectToastViewport(snapshot, send);
      const button = (name: string): DomPartProps['attrs'] => ({
        type: 'button',
        'data-scope': 'toast',
        'data-part': name,
      });
      return {
        viewport: {
          attrs: {
            ...base.viewport.attrs,
            tabindex: -1,
            'aria-label': view.label,
            'data-expanded': snapshot.expanded ? 'true' : 'false',
            'data-position': view.position,
          },
          events: base.viewport.events,
        } satisfies DomPartProps,
        text: { attrs: { 'data-scope': 'toast', 'data-part': 'text' } } satisfies DomPartProps,
        getItem(item: ToastItem, index: number): DomPartProps {
          return {
            attrs: {
              ...base.getToastProps(item.id, item.tone).attrs,
              role: item.tone === 'error' ? 'alert' : undefined,
              'data-index': index,
            },
            events: {
              pointerdown: (event: PointerEvent) => {
                swipe = { id: item.id, y: event.clientY, at: Date.now() };
              },
              pointerup: (event: PointerEvent) => {
                const start = swipe;
                swipe = null;
                if (!start || start.id !== item.id) return;
                const towardsEdge = view.position.startsWith('top') ? -1 : 1;
                const distance = (event.clientY - start.y) * towardsEdge;
                const elapsed = Math.max(1, Date.now() - start.at);
                if (distance > 8 && shouldDismissSwipe(distance, distance / elapsed)) {
                  send({ type: 'DISMISS', id: item.id });
                }
              },
            },
          };
        },
        getActionTrigger(id: string, action: ToastAction): DomPartProps {
          return {
            attrs: button('action'),
            events: {
              click: () => {
                action.onClick();
                send({ type: 'DISMISS', id });
              },
            },
          };
        },
        getDismissTrigger(id: string): DomPartProps {
          return {
            attrs: { ...button('close-trigger'), 'aria-label': view.dismissLabel },
            events: { click: () => send({ type: 'DISMISS', id }) },
          };
        },
      };
    },
  };
}
