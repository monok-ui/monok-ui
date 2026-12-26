import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { createScrollLockManager, createStepperNavMachine } from '@monok-ui/core';
import { DeepLinkPreviewBadge, StepperNavBar } from '@monok-ui/react';

describe('Wave 56: ScrollLock Leases, StepperNav & DeepLinkPreviewBadge (MUI-P-284 / MUI-P-285)', () => {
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

  it('enforces linear guard, disabled skipping, and SSR markup on StepperNavBar', () => {
    const nav = createStepperNavMachine({
      steps: [
        { id: 's1', label: 'Account' },
        { id: 's2', label: 'Billing' },
        { id: 's3', label: 'Confirm' },
      ],
      linear: true,
    });
    nav.send({ type: 'GO_TO', index: 2 }); // blocked by linear guard
    expect(nav.getSnapshot().currentId).toBe('s1');
    nav.send({ type: 'NEXT' });
    expect(nav.getSnapshot().currentId).toBe('s2');
    expect(nav.getSnapshot().progressPercent).toBe(50);
    nav.destroy();

    const html = renderToStaticMarkup(
      React.createElement(StepperNavBar, {
        steps: [
          { id: 'a', label: 'Start' },
          { id: 'b', label: 'Finish' },
        ],
      })
    );
    expect(html).toContain('aria-current="step"');

    const blocked = renderToStaticMarkup(
      React.createElement(DeepLinkPreviewBadge, {
        scheme: 'javascript',
        path: '/',
        isValid: false,
        rejectionReason: 'blocked_scheme',
      })
    );
    expect(blocked).toContain('Blocked (blocked_scheme)');
  });
});
