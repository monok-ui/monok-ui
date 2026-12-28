import { describe, expect, it } from 'vitest';
import { createScrollLockManager } from '@monok-ui/core';

describe('Wave 56: ScrollLock Leases & StepperNav (MUI-P-284 / MUI-P-285)', () => {
  it('prevents nested overlays from prematurely unlocking document scroll', () => {
    const transitions: boolean[] = [];
    const lock = createScrollLockManager((locked) => transitions.push(locked));

    lock.acquire('dialog');
    lock.acquire('dialog'); // idempotent
    lock.acquire('popover');
    expect(lock.getSnapshot().leaseCount).toBe(2);

    lock.release('popover');
    expect(lock.getSnapshot().isLocked).toBe(true);

    lock.release('dialog');
    expect(lock.getSnapshot().isLocked).toBe(false);
    expect(transitions).toEqual([true, false]);

    lock.acquire('a');
    lock.acquire('b');
    lock.releaseAll();
    expect(lock.getSnapshot().leaseCount).toBe(0);
    expect(transitions).toEqual([true, false, true, false]);
  });
});
