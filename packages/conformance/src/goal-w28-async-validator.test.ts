import { afterEach, describe, expect, it, vi } from 'vitest';
import { createAsyncFieldValidator } from '@monok-ui/core';

afterEach(() => {
  vi.useRealTimers();
});

describe('Wave 28: async field validator (debounce + AbortController + seq race guard)', () => {
  it('coalesces rapid keystrokes via debounce and aborts superseded in-flight requests', async () => {
    vi.useFakeTimers();
    const signals: AbortSignal[] = [];
    const validator = createAsyncFieldValidator({
      debounceMs: 200,
      validate: async (value, signal) => {
        signals.push(signal);
        return value === 'taken' ? 'Username is taken' : null;
      },
    });

    validator.validate('a');
    validator.validate('ab');
    validator.validate('taken');
    expect(validator.getSnapshot().status).toBe('debouncing');
    expect(signals).toHaveLength(0);

    await vi.advanceTimersByTimeAsync(200);
    expect(signals).toHaveLength(1);
    expect(validator.getSnapshot()).toMatchObject({
      status: 'invalid',
      value: 'taken',
      error: 'Username is taken',
      validating: false,
    });
    validator.destroy();
  });

  it('ignores stale out-of-order responses even when custom promise ignores AbortSignal', async () => {
    let resolveFirst!: (val: string | null) => void;
    let resolveSecond!: (val: string | null) => void;
    const signals: AbortSignal[] = [];

    const validator = createAsyncFieldValidator({
      debounceMs: 0,
      validate: (value, signal) => {
        signals.push(signal);
        return new Promise<string | null>((resolve) => {
          if (value === 'first') resolveFirst = resolve;
          else resolveSecond = resolve;
        });
      },
    });

    const p1 = validator.validateNow('first');
    const p2 = validator.validateNow('second');
    expect(signals[0]?.aborted).toBe(true);
    expect(signals[1]?.aborted).toBe(false);

    resolveSecond(null);
    await p2;
    expect(validator.getSnapshot()).toMatchObject({ status: 'valid', value: 'second', error: null });

    // Late stale response from request #1 must NOT overwrite request #2
    resolveFirst('Stale error');
    await p1;
    expect(validator.getSnapshot()).toMatchObject({ status: 'valid', value: 'second', error: null });
    validator.destroy();
  });

  it('suppresses AbortError rejections and reports genuine errors cleanly', async () => {
    const validator = createAsyncFieldValidator({
      debounceMs: 0,
      validate: async (value) => {
        if (value === 'abort') {
          const err = new Error('aborted');
          err.name = 'AbortError';
          throw err;
        }
        throw new Error('Network 503');
      },
    });

    await validator.validateNow('abort');
    expect(validator.getSnapshot().status).not.toBe('error');

    await validator.validateNow('boom');
    expect(validator.getSnapshot()).toMatchObject({
      status: 'error',
      error: 'Network 503',
      validating: false,
    });
    validator.destroy();
  });
});
