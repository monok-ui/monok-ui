import type {
  PinInputEvent,
  PinInputSnapshot,
  SliderEvent,
  SliderSnapshot,
  ToastQueueEvent,
  ToastQueueSnapshot,
} from '@monok-ui/core';
import { isImeComposing, type DomPartProps } from './normalize.js';

export function connectSlider(
  snapshot: SliderSnapshot,
  send: (event: SliderEvent) => void,
  options?: { labelId?: string }
): {
  root: DomPartProps;
  track: DomPartProps;
  range: DomPartProps;
  thumb: DomPartProps;
} {
  const percent = `${Math.round(snapshot.ratio * 10000) / 100}%`;

  return {
    root: {
      attrs: {
        'data-scope': 'slider',
        'data-part': 'root',
        'data-disabled': snapshot.disabled ? 'true' : undefined,
        'data-dragging': snapshot.dragging ? 'true' : undefined,
      },
    },
    track: {
      attrs: {
        'data-scope': 'slider',
        'data-part': 'track',
        'data-disabled': snapshot.disabled ? 'true' : undefined,
      },
    },
    range: {
      attrs: {
        'data-scope': 'slider',
        'data-part': 'range',
        'data-percent': percent,
      },
    },
    thumb: {
      attrs: {
        role: 'slider',
        tabindex: snapshot.disabled ? -1 : 0,
        'aria-valuemin': snapshot.min,
        'aria-valuemax': snapshot.max,
        'aria-valuenow': snapshot.value,
        'aria-disabled': snapshot.disabled ? 'true' : undefined,
        'aria-readonly': snapshot.readOnly ? 'true' : undefined,
        'aria-labelledby': options?.labelId,
        'data-scope': 'slider',
        'data-part': 'thumb',
        'data-focus': snapshot.focused ? 'true' : undefined,
        'data-dragging': snapshot.dragging ? 'true' : undefined,
      },
      events: {
        focus: () => send({ type: 'FOCUS' }),
        blur: () => send({ type: 'BLUR' }),
        keydown: (event: KeyboardEvent) => {
          if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
            event.preventDefault();
            send({ type: 'STEP', direction: 'inc', large: event.shiftKey });
          } else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
            event.preventDefault();
            send({ type: 'STEP', direction: 'dec', large: event.shiftKey });
          } else if (event.key === 'PageUp') {
            event.preventDefault();
            send({ type: 'STEP', direction: 'inc', large: true });
          } else if (event.key === 'PageDown') {
            event.preventDefault();
            send({ type: 'STEP', direction: 'dec', large: true });
          } else if (event.key === 'Home') {
            event.preventDefault();
            send({ type: 'SET_BOUND', bound: 'min' });
          } else if (event.key === 'End') {
            event.preventDefault();
            send({ type: 'SET_BOUND', bound: 'max' });
          }
        },
      },
    },
  };
}

export function connectPinInput(
  snapshot: PinInputSnapshot,
  send: (event: PinInputEvent) => void
): {
  root: DomPartProps;
  getCellProps: (index: number) => DomPartProps;
} {
  return {
    root: {
      attrs: {
        role: 'group',
        'aria-label': 'Verification code',
        'data-scope': 'pin-input',
        'data-part': 'root',
        'data-complete': snapshot.complete ? 'true' : undefined,
        'data-disabled': snapshot.disabled ? 'true' : undefined,
      },
    },
    getCellProps(index: number) {
      return {
        attrs: {
          type: 'text',
          inputmode: 'numeric',
          maxlength: 1,
          autocomplete: index === 0 ? 'one-time-code' : 'off',
          'aria-label': `Digit ${index + 1} of ${snapshot.length}`,
          value: snapshot.cells[index] ?? '',
          disabled: snapshot.disabled,
          readonly: snapshot.readOnly,
          'data-scope': 'pin-input',
          'data-part': 'cell',
          'data-active': snapshot.activeIndex === index ? 'true' : undefined,
          'data-filled': snapshot.cells[index] ? 'true' : undefined,
        },
        events: {
          focus: () => send({ type: 'FOCUS', index }),
          keydown: (event: KeyboardEvent) => {
            if (isImeComposing(event)) return;
            if (event.key === 'Backspace') {
              event.preventDefault();
              send({ type: 'BACKSPACE', index });
            } else if (event.key === 'ArrowLeft' && index > 0) {
              event.preventDefault();
              send({ type: 'FOCUS', index: index - 1 });
            } else if (event.key === 'ArrowRight' && index + 1 < snapshot.length) {
              event.preventDefault();
              send({ type: 'FOCUS', index: index + 1 });
            }
          },
          paste: (event: ClipboardEvent) => {
            const text = event.clipboardData?.getData('text') ?? '';
            if (text) {
              event.preventDefault();
              send({ type: 'PASTE', text });
            }
          },
        },
      };
    },
  };
}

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
