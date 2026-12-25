export type AsyncValidationStatus =
  | 'idle'
  | 'debouncing'
  | 'validating'
  | 'valid'
  | 'invalid'
  | 'error';

export interface AsyncValidationSnapshot {
  status: AsyncValidationStatus;
  value: string;
  error: string | null;
  validating: boolean;
  /** Latest monotonic request ID. */
  requestId: number;
}

export type AsyncFieldValidatorFn = (
  value: string,
  signal: AbortSignal
) => Promise<string | null | undefined>;

export interface AsyncFieldValidatorOptions {
  /** Debounce window before invoking `validate` (default `300` ms). */
  debounceMs?: number;
  /** Async validator returning an error message string, or `null`/`undefined` when valid. */
  validate: AsyncFieldValidatorFn;
  onChange?: (snapshot: AsyncValidationSnapshot) => void;
}

export interface AsyncFieldValidatorController {
  getSnapshot(): AsyncValidationSnapshot;
  subscribe(listener: (snapshot: AsyncValidationSnapshot) => void): () => void;
  /** Schedules debounced async validation, aborting any superseded in-flight request. */
  validate(value: string): void;
  /** Runs validation immediately without waiting for `debounceMs`. */
  validateNow(value: string): Promise<AsyncValidationSnapshot>;
  /** Cancels pending debounce timer and aborts any active request. */
  cancel(): void;
  /** Resets back to `idle` and cancels pending work. */
  reset(): void;
  destroy(): void;
}

function isAbortError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  return (err as { name?: unknown }).name === 'AbortError';
}

/**
 * Pure zero-DOM async field validator modeled on TanStack Form / React Hook Form:
 * combines debounce coalescing, `AbortController` transport cancellation,
 * intentional `AbortError` suppression, and monotonic `seq` stale-response protection.
 */
export function createAsyncFieldValidator(
  options: AsyncFieldValidatorOptions
): AsyncFieldValidatorController {
  const debounceMs = Math.max(0, Number.isFinite(options.debounceMs) ? (options.debounceMs as number) : 300);
  const listeners = new Set<(snapshot: AsyncValidationSnapshot) => void>();

  let timer: ReturnType<typeof setTimeout> | null = null;
  let controller: AbortController | null = null;
  let seq = 0;
  let destroyed = false;

  let snapshot: AsyncValidationSnapshot = {
    status: 'idle',
    value: '',
    error: null,
    validating: false,
    requestId: 0,
  };

  const emit = (next: AsyncValidationSnapshot) => {
    if (destroyed) return;
    snapshot = next;
    options.onChange?.(next);
    for (const listener of listeners) {
      listener(next);
    }
  };

  const clearPending = () => {
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
    if (controller) {
      controller.abort();
      controller = null;
    }
  };

  const execute = async (value: string, requestId: number): Promise<AsyncValidationSnapshot> => {
    const localController = new AbortController();
    controller = localController;
    emit({ status: 'validating', value, error: null, validating: true, requestId });

    try {
      const result = await options.validate(value, localController.signal);
      // Stale response guard (protects even when custom promises ignore AbortSignal)
      if (destroyed || requestId !== seq || localController.signal.aborted) {
        return snapshot;
      }
      controller = null;
      if (typeof result === 'string' && result.length > 0) {
        emit({ status: 'invalid', value, error: result, validating: false, requestId });
      } else {
        emit({ status: 'valid', value, error: null, validating: false, requestId });
      }
      return snapshot;
    } catch (err) {
      if (destroyed || requestId !== seq || localController.signal.aborted || isAbortError(err)) {
        return snapshot;
      }
      controller = null;
      const message = err instanceof Error ? err.message : String(err);
      emit({ status: 'error', value, error: message, validating: false, requestId });
      return snapshot;
    }
  };

  return {
    getSnapshot() {
      return snapshot;
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    validate(value) {
      if (destroyed) return;
      clearPending();
      seq += 1;
      const requestId = seq;
      if (debounceMs === 0) {
        void execute(value, requestId);
        return;
      }
      emit({ status: 'debouncing', value, error: null, validating: false, requestId });
      timer = setTimeout(() => {
        timer = null;
        if (destroyed || requestId !== seq) return;
        void execute(value, requestId);
      }, debounceMs);
    },
    validateNow(value) {
      if (destroyed) return Promise.resolve(snapshot);
      clearPending();
      seq += 1;
      return execute(value, seq);
    },
    cancel() {
      seq += 1;
      clearPending();
      if (snapshot.status === 'debouncing' || snapshot.status === 'validating') {
        emit({ ...snapshot, status: 'idle', validating: false, requestId: seq });
      }
    },
    reset() {
      seq += 1;
      clearPending();
      emit({ status: 'idle', value: '', error: null, validating: false, requestId: seq });
    },
    destroy() {
      destroyed = true;
      seq += 1;
      clearPending();
      listeners.clear();
    },
  };
}
