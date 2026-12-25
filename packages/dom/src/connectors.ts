import type {
  ButtonEvent,
  ButtonSnapshot,
  DialogEvent,
  DialogSnapshot,
  SwitchEvent,
  SwitchSnapshot,
} from '@monok-ui/core';
import type { DomPartProps } from './normalize.js';

export function connectButton(
  snapshot: ButtonSnapshot,
  send: (event: ButtonEvent) => void
): { root: DomPartProps; label: DomPartProps } {
  return {
    root: {
      attrs: {
        type: 'button',
        disabled: snapshot.disabled || snapshot.status === 'loading',
        'aria-busy': snapshot.status === 'loading' ? 'true' : undefined,
        'aria-disabled': snapshot.disabled ? 'true' : undefined,
        'data-scope': 'button',
        'data-part': 'root',
        'data-variant': snapshot.variant,
        'data-size': snapshot.size,
        'data-state': snapshot.status,
        'data-pressed': snapshot.pressed ? 'true' : 'false',
        'data-disabled': snapshot.disabled ? 'true' : undefined,
      },
      events: {
        pointerdown: () => send({ type: 'PRESS_START' }),
        pointerup: () => send({ type: 'PRESS_END' }),
        pointerleave: () => send({ type: 'PRESS_END' }),
        click: () => send({ type: 'PRESS' }),
      },
    },
    label: {
      attrs: {
        'data-scope': 'button',
        'data-part': 'label',
      },
    },
  };
}

export function connectSwitch(
  snapshot: SwitchSnapshot,
  send: (event: SwitchEvent) => void,
  ids?: { labelId?: string }
): { root: DomPartProps; track: DomPartProps; thumb: DomPartProps; label: DomPartProps } {
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      send({ type: 'TOGGLE' });
    }
  };

  return {
    root: {
      attrs: {
        'data-scope': 'switch',
        'data-part': 'root',
        'data-state': snapshot.state,
        'data-disabled': snapshot.disabled ? 'true' : undefined,
      },
    },
    track: {
      attrs: {
        type: 'button',
        role: 'switch',
        'aria-checked': snapshot.checked ? 'true' : 'false',
        'aria-disabled': snapshot.disabled ? 'true' : undefined,
        'aria-readonly': snapshot.readOnly ? 'true' : undefined,
        'aria-labelledby': ids?.labelId,
        disabled: snapshot.disabled,
        'data-scope': 'switch',
        'data-part': 'track',
        'data-state': snapshot.state,
        'data-pressed': snapshot.pressed ? 'true' : 'false',
        'data-focus': snapshot.focused ? 'true' : undefined,
      },
      events: {
        pointerdown: () => send({ type: 'PRESS_START' }),
        pointerup: () => send({ type: 'PRESS_END' }),
        pointerleave: () => send({ type: 'PRESS_END' }),
        focus: () => send({ type: 'FOCUS' }),
        blur: () => send({ type: 'BLUR' }),
        click: () => send({ type: 'TOGGLE' }),
        keydown: onKeyDown,
      },
    },
    thumb: {
      attrs: {
        'aria-hidden': 'true',
        'data-scope': 'switch',
        'data-part': 'thumb',
        'data-state': snapshot.state,
      },
    },
    label: {
      attrs: {
        id: ids?.labelId,
        'data-scope': 'switch',
        'data-part': 'label',
      },
      events: {
        click: () => send({ type: 'TOGGLE' }),
      },
    },
  };
}

export function connectDialog(
  snapshot: DialogSnapshot,
  send: (event: DialogEvent) => void,
  ids?: { titleId?: string; descriptionId?: string }
): {
  backdrop: DomPartProps;
  content: DomPartProps;
  title: DomPartProps;
  description: DomPartProps;
  closeTrigger: DomPartProps;
} {
  return {
    backdrop: {
      attrs: {
        'data-scope': 'dialog',
        'data-part': 'backdrop',
        'data-state': snapshot.state,
      },
      events: {
        click: (event: MouseEvent) => {
          if (event.target === event.currentTarget) {
            send({ type: 'CLOSE', reason: 'backdrop' });
          }
        },
      },
    },
    content: {
      attrs: {
        role: 'dialog',
        'aria-modal': 'true',
        'aria-labelledby': ids?.titleId,
        'aria-describedby': ids?.descriptionId,
        tabindex: -1,
        'data-scope': 'dialog',
        'data-part': 'content',
        'data-state': snapshot.state,
      },
    },
    title: {
      attrs: {
        id: ids?.titleId,
        'data-scope': 'dialog',
        'data-part': 'title',
      },
    },
    description: {
      attrs: {
        id: ids?.descriptionId,
        'data-scope': 'dialog',
        'data-part': 'description',
      },
    },
    closeTrigger: {
      attrs: {
        type: 'button',
        'aria-label': 'Close dialog',
        'data-scope': 'dialog',
        'data-part': 'close-trigger',
      },
      events: {
        click: () => send({ type: 'CLOSE', reason: 'close-trigger' }),
      },
    },
  };
}

/**
 * Browser-only side effects for Dialog: Escape dismiss & body scroll lock.
 * Safely no-ops in SSR / non-DOM environments.
 */
export function bindDialogDocumentEffects(
  open: boolean,
  onEscape: () => void
): () => void {
  if (!open || typeof document === 'undefined' || typeof window === 'undefined') {
    return () => {};
  }
  const prevOverflow = document.body.style.overflow;
  document.body.style.overflow = 'hidden';

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      onEscape();
    }
  };
  window.addEventListener('keydown', onKeyDown);

  return () => {
    window.removeEventListener('keydown', onKeyDown);
    document.body.style.overflow = prevOverflow;
  };
}
