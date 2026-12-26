import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import {
  createCopyFeedbackMachine,
  createStepsProgressMachine,
} from '@monok-ui/core';
import { CopyFeedback, StepsProgress } from '@monok-ui/react';

describe('Wave 50 Golden Milestone: CopyFeedback, StepsProgress & Wave 50 Adapters (MUI-P-257 / MUI-P-258)', () => {
  it('transitions CopyFeedback idle -> copied -> idle with injectable clock', () => {
    let now = 500;
    const onCopy = vi.fn();
    const statuses: string[] = [];
    const machine = createCopyFeedbackMachine({
      value: 'monok-cli',
      timeoutMs: 2000,
      now: () => now,
      onCopy,
      onStatusChange: (s) => statuses.push(s),
    });

    machine.send({ type: 'COPY_SUCCESS' });
    expect(machine.getSnapshot().copied).toBe(true);
    expect(onCopy).toHaveBeenCalledWith('monok-cli');

    now += 2100;
    machine.send({ type: 'TICK' });
    expect(machine.getSnapshot().status).toBe('idle');
    expect(statuses).toEqual(['copied', 'idle']);
    machine.destroy();
  });

  it('tracks linear StepsProgress clamping, percentage, completion, and renders SSR', () => {
    const onComplete = vi.fn();
    const steps = createStepsProgressMachine({ count: 3, linear: true, onComplete });

    expect(steps.getSnapshot().percent).toBe(0);
    steps.send({ type: 'GO_TO', step: 2 });
    expect(steps.getSnapshot().step).toBe(0); // Blocked by linear mode

    steps.send({ type: 'NEXT' });
    expect(steps.getSnapshot().percent).toBe(50);
    steps.send({ type: 'NEXT' });
    expect(steps.getSnapshot().percent).toBe(100);
    steps.send({ type: 'NEXT' });
    expect(steps.getSnapshot().isCompleted).toBe(true);
    expect(onComplete).toHaveBeenCalledTimes(1);
    steps.destroy();

    expect(
      renderToStaticMarkup(React.createElement(CopyFeedback, { value: 'MIT' }))
    ).toContain('Copy');
    expect(
      renderToStaticMarkup(React.createElement(StepsProgress, { count: 4 }))
    ).toContain('Step 1');
  });
});
