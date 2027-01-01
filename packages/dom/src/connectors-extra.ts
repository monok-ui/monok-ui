import type {
  ToastQueueEvent,
  ToastQueueSnapshot,
} from '@monok-ui/core';
import type { DomPartProps } from './normalize.js';

export function connectToastViewport(
  snapshot: ToastQueueSnapshot,
  send: (event: ToastQueueEvent) => void
): {
  viewport: DomPartProps;
  getToastProps: (id: string, tone: string) => DomPartProps;
  getDismissProps: (id: string) => DomPartProps;
} {
  return {
    viewport: {
      attrs: {
        role: 'region',
        'aria-label': 'Notifications',
        'aria-live': 'polite',
        'data-scope': 'toast',
        'data-part': 'viewport',
        'data-paused': snapshot.paused ? 'true' : undefined,
      },
      events: {
        pointerenter: () => send({ type: 'PAUSE' }),
        pointerleave: () => send({ type: 'RESUME' }),
        focusin: () => send({ type: 'PAUSE' }),
        focusout: () => send({ type: 'RESUME' }),
      },
    },
    getToastProps(id, tone) {
      return {
        attrs: {
          role: tone === 'error' ? 'alert' : 'status',
          'data-scope': 'toast',
          'data-part': 'item',
          'data-tone': tone,
          'data-toast-id': id,
        },
      };
    },
    getDismissProps(id) {
      return {
        attrs: {
          type: 'button',
          'aria-label': 'Dismiss notification',
          'data-scope': 'toast',
          'data-part': 'close-trigger',
        },
        events: {
          click: () => send({ type: 'DISMISS', id }),
        },
      };
    },
  };
}
