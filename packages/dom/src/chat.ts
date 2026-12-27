/**
 * Browser markup, grouping, auto-scroll and composer contracts for MessageList, Message and
 * MessageBar. Pure and SSR-safe at import time.
 */
import { isImeComposing, type DomPartProps } from './normalize.js';

const part = (scope: string, name: string, attrs: DomPartProps['attrs'] = {}): DomPartProps => ({
  attrs: { ...attrs, 'data-scope': scope, 'data-part': name },
});
const flag = (value: unknown): 'true' | undefined => (value ? 'true' : undefined);

/* MessageList & Message */

export type MessageFrom = 'me' | 'other';

export interface MessageListView {
  label: string;
  typing?: boolean;
  typingLabel: string;
}

export interface MessageListParts {
  root: DomPartProps;
  typing: DomPartProps;
  typingBubble: DomPartProps;
  typingDot: DomPartProps;
  typingText: DomPartProps;
}

export function connectMessageList(view: MessageListView): MessageListParts {
  return {
    root: part('message-list', 'root', {
      role: 'log',
      tabindex: 0,
      'aria-live': 'polite',
      'aria-relevant': 'additions text',
      'aria-label': view.label,
    }),
    typing: part('message', 'root', {
      'data-from': 'other',
      'data-typing': 'true',
      'data-group-first': 'true',
      'data-group-last': 'true',
    }),
    typingBubble: part('message', 'bubble', {
      'data-from': 'other',
      'data-typing': 'true',
    }),
    typingDot: part('message', 'typing-dot', { 'aria-hidden': 'true' }),
    typingText: part('message', 'typing-text'),
  };
}

export interface MessageView {
  from: MessageFrom;
  author?: string;
}

export interface MessageParts {
  root: DomPartProps;
  avatar: DomPartProps;
  body: DomPartProps;
  author: DomPartProps;
  bubble: DomPartProps;
  meta: DomPartProps;
  time: DomPartProps;
  status: DomPartProps;
}

export function connectMessage(view: MessageView): MessageParts {
  return {
    root: part('message', 'root', {
      'data-from': view.from,
      'data-author': view.author,
    }),
    avatar: part('message', 'avatar'),
    body: part('message', 'body'),
    author: part('message', 'author'),
    bubble: part('message', 'bubble', {
      'data-from': view.from,
    }),
    meta: part('message', 'meta'),
    time: part('message', 'time'),
    status: part('message', 'status'),
  };
}

/** Marks consecutive messages from the same sender so CSS spaces them 2 px apart and puts the tail on the last. */
export function syncMessageGrouping(logEl: HTMLElement): void {
  const nodes = Array.from(logEl.children).filter(
    (el): el is HTMLElement => el.getAttribute('data-scope') === 'message'
  );
  const keyOf = (el: HTMLElement) =>
    `${el.getAttribute('data-from') ?? ''}::${el.getAttribute('data-author') ?? ''}`;

  for (let i = 0; i < nodes.length; i += 1) {
    const current = nodes[i]!;
    if (current.getAttribute('data-typing') === 'true') {
      current.setAttribute('data-group-first', 'true');
      current.setAttribute('data-group-last', 'true');
      continue;
    }
    const prev = nodes[i - 1];
    const next = nodes[i + 1];
    const key = keyOf(current);
    const samePrev =
      prev !== undefined && prev.getAttribute('data-typing') !== 'true' && keyOf(prev) === key;
    const sameNext =
      next !== undefined && next.getAttribute('data-typing') !== 'true' && keyOf(next) === key;
    if (samePrev) current.removeAttribute('data-group-first');
    else current.setAttribute('data-group-first', 'true');
    if (sameNext) current.removeAttribute('data-group-last');
    else current.setAttribute('data-group-last', 'true');
  }
}

/** Keeps a message log pinned to the end when already there, and leaves it put if the user scrolled up. */
export function attachMessageListAutoScroll(logEl: HTMLElement, threshold = 24) {
  let atEnd = true;
  let lastScrollHeight = logEl.scrollHeight;

  const isNearEnd = () => logEl.scrollHeight - logEl.scrollTop - logEl.clientHeight <= threshold;
  const scrollToEnd = () => {
    logEl.scrollTop = logEl.scrollHeight;
    lastScrollHeight = logEl.scrollHeight;
  };

  syncMessageGrouping(logEl);
  scrollToEnd();

  const onScroll = () => {
    atEnd = isNearEnd();
  };

  const Observer = logEl.ownerDocument.defaultView?.MutationObserver;
  const observer = Observer
    ? new Observer(() => {
        syncMessageGrouping(logEl);
        const grew = logEl.scrollHeight !== lastScrollHeight;
        if (atEnd && grew) scrollToEnd();
        else lastScrollHeight = logEl.scrollHeight;
      })
    : null;

  logEl.addEventListener('scroll', onScroll, { passive: true });
  observer?.observe(logEl, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-from', 'data-author'] });

  return {
    notifyChange() {
      syncMessageGrouping(logEl);
      if (atEnd) scrollToEnd();
    },
    destroy() {
      logEl.removeEventListener('scroll', onScroll);
      observer?.disconnect();
    },
  };
}

/* MessageBar */

export interface MessageBarView {
  value: string;
  placeholder: string;
  sendLabel: string;
  disabled?: boolean;
  isComposing?: () => boolean;
  onCompositionChange?: (composing: boolean) => void;
  onInput: (nextValue: string) => void;
  onSend: (currentValue?: string) => void;
}

export interface MessageBarParts {
  root: DomPartProps;
  leading: DomPartProps;
  field: DomPartProps;
  input: DomPartProps;
  send: DomPartProps;
  trailing: DomPartProps;
  canSend: boolean;
}

function isCoarsePointer(el: HTMLElement | null): boolean {
  const win = el?.ownerDocument.defaultView;
  return Boolean(win?.matchMedia?.('(pointer: coarse)').matches);
}

/** Grows a message textarea with its content up to `maxLines` lines. */
export function syncMessageBarHeight(textarea: HTMLTextAreaElement, maxLines = 5): void {
  const win = textarea.ownerDocument.defaultView;
  textarea.style.height = 'auto';
  if (!win) {
    textarea.style.height = `${textarea.scrollHeight}px`;
    return;
  }
  const style = win.getComputedStyle(textarea);
  const lineHeight = Number.parseFloat(style.lineHeight) || 22;
  const padTop = Number.parseFloat(style.paddingTop) || 0;
  const padBottom = Number.parseFloat(style.paddingBottom) || 0;
  const maxHeight = lineHeight * maxLines + padTop + padBottom;
  const nextHeight = Math.min(textarea.scrollHeight, maxHeight);
  textarea.style.height = `${Math.max(lineHeight + padTop + padBottom, nextHeight)}px`;
  textarea.style.overflowY = textarea.scrollHeight > maxHeight ? 'auto' : 'hidden';
}

export function connectMessageBar(view: MessageBarView): MessageBarParts {
  const disabled = Boolean(view.disabled);
  const canSend = !disabled && view.value.trim().length > 0;

  return {
    canSend,
    root: part('message-bar', 'root', {
      'data-disabled': flag(disabled),
      'data-empty': flag(view.value.length === 0),
    }),
    leading: part('message-bar', 'leading'),
    field: part('message-bar', 'field', {
      'data-disabled': flag(disabled),
      'data-has-text': flag(canSend),
    }),
    input: {
      attrs: {
        rows: 1,
        value: view.value,
        placeholder: view.placeholder,
        disabled,
        'aria-label': view.placeholder,
        'data-scope': 'message-bar',
        'data-part': 'input',
      },
      events: {
        input: (event: Event) => {
          const target = event.target as HTMLTextAreaElement;
          view.onInput(target.value);
          syncMessageBarHeight(target);
        },
        compositionstart: () => {
          view.onCompositionChange?.(true);
        },
        compositionend: (event: Event) => {
          view.onCompositionChange?.(false);
          const target = event.target as HTMLTextAreaElement;
          view.onInput(target.value);
        },
        keydown: (event: KeyboardEvent) => {
          if (disabled) return;
          if (isImeComposing(event) || view.isComposing?.()) return;
          if (event.key !== 'Enter' || event.shiftKey || event.ctrlKey || event.metaKey || event.altKey) {
            return;
          }
          const target = event.currentTarget as HTMLTextAreaElement | null;
          if (isCoarsePointer(target)) return;
          event.preventDefault();
          const liveValue = target ? target.value : view.value;
          if (liveValue.trim().length > 0) view.onSend(liveValue);
        },
      },
    },
    send: {
      attrs: {
        type: 'button',
        'aria-label': view.sendLabel,
        disabled: !canSend,
        hidden: !canSend,
        'data-scope': 'message-bar',
        'data-part': 'send',
      },
      events: {
        click: () => {
          if (canSend) view.onSend();
        },
      },
    },
    trailing: part('message-bar', 'trailing'),
  };
}
