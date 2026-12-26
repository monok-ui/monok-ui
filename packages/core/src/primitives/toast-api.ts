import {
  createToastQueueMachine,
  enqueuePromiseToast,
  type ToastQueueMachine,
  type ToastQueueSnapshot,
  type ToastTone,
} from '../machines/toast.js';

export interface ToastAction {
  label: string;
  onClick: () => void;
}

export interface ToastOptions {
  /** Reuse an id to replace a toast that is already visible. */
  id?: string;
  /** Second line under the title. */
  description?: string;
  /** Colors the dot. `error` is announced at once. */
  tone?: ToastTone;
  /** Time on screen in milliseconds. `0` keeps it until dismissed. */
  durationMs?: number;
  /** One button inside the toast. Choosing it also dismisses the toast. */
  action?: ToastAction;
}

export interface ToastPromiseMessages<T> {
  loading: string;
  success: string | ((value: T) => string);
  error: string | ((reason: unknown) => string);
}

export const EMPTY_TOAST_SNAPSHOT: ToastQueueSnapshot = {
  items: [],
  paused: false,
  expanded: false,
  count: 0,
};

type TonedOptions = Omit<ToastOptions, 'tone'>;

/** Builds an app-wide `toast()` function and the queue behind it. Every platform uses this one. */
export function createToastApi(config: { canShow?: () => boolean } = {}) {
  const canShow = config.canShow ?? (() => true);
  const actions = new Map<string, ToastAction>();
  let queue: ToastQueueMachine | null = null;
  let sequence = 0;

  const getToastQueue = (): ToastQueueMachine => {
    queue ??= createToastQueueMachine({
      maxVisible: 3,
      defaultDurationMs: 4000,
      onDismiss: (id) => actions.delete(id),
    });
    return queue;
  };

  const show = (title: string, options: ToastOptions = {}): string => {
    const { id = `toast-${(sequence += 1)}`, action, ...toastOptions } = options;
    if (!canShow()) return id;
    if (action) actions.set(id, action);
    else actions.delete(id);
    getToastQueue().send({ type: 'ENQUEUE', toast: { id, title, ...toastOptions } });
    return id;
  };

  const toast = Object.assign(show, {
    success: (title: string, options?: TonedOptions) => show(title, { ...options, tone: 'success' }),
    error: (title: string, options?: TonedOptions) => show(title, { ...options, tone: 'error' }),
    info: (title: string, options?: TonedOptions) => show(title, { ...options, tone: 'info' }),
    /** Follows a promise in one toast. Returns the same promise, so rejections still reach you. */
    promise<T>(promise: Promise<T>, messages: ToastPromiseMessages<T>): Promise<T> {
      if (canShow()) {
        const id = `toast-${(sequence += 1)}`;
        enqueuePromiseToast(getToastQueue(), promise, { id, ...messages }).catch(() => {});
      }
      return promise;
    },
    dismiss(id?: string): void {
      if (id) getToastQueue().send({ type: 'DISMISS', id });
      else getToastQueue().send({ type: 'DISMISS_ALL' });
    },
  });

  return { toast, getToastQueue, getToastAction: (id: string) => actions.get(id) };
}
