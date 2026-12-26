import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import {
  createConfirmQueueMachine,
  createStepperFormMachine,
} from '@monok-ui/core';
import { ConfirmQueueHost, StepperForm } from '@monok-ui/react';

describe('Wave 45: ConfirmQueue, StepperForm & Wave 44 Adapters (MUI-P-232 / MUI-P-233)', () => {
  it('serializes ConfirmQueue items FIFO, deduplicates IDs, and resolves one at a time', () => {
    const onResolve = vi.fn();
    const machine = createConfirmQueueMachine({ onResolve });

    machine.send({
      type: 'ENQUEUE',
      item: { id: 'c1', title: 'Delete token?', destructive: true },
    });
    machine.send({
      type: 'ENQUEUE',
      item: { id: 'c1', title: 'Duplicate ignored' },
    });
    machine.send({
      type: 'ENQUEUE',
      item: { id: '   ', title: 'Blank ID ignored' },
    });
    machine.send({
      type: 'ENQUEUE',
      item: { id: 'c2', title: 'Revoke session?' },
    });

    expect(machine.getSnapshot().pendingCount).toBe(2);
    expect(machine.getSnapshot().active?.id).toBe('c1');

    machine.send({ type: 'CONFIRM' });
    expect(onResolve).toHaveBeenCalledWith('c1', true);
    expect(machine.getSnapshot().active?.id).toBe('c2');

    machine.send({ type: 'CANCEL' });
    expect(onResolve).toHaveBeenCalledWith('c2', false);
    expect(machine.getSnapshot().active).toBeNull();
    expect(machine.getSnapshot().pendingCount).toBe(0);

    machine.send({ type: 'ENQUEUE', item: { id: 'c3', title: 'Reset?' } });
    machine.send({ type: 'CLEAR' });
    expect(machine.getSnapshot().pendingCount).toBe(0);
    machine.destroy();
  });

  it('enforces linear validation guards, optional steps, dirty tracking, and reset in StepperForm', () => {
    const onStepChange = vi.fn();
    const onComplete = vi.fn();
    const form = createStepperFormMachine({
      steps: [
        { id: 'account', title: 'Account', valid: false },
        { id: 'profile', title: 'Profile', optional: true },
        { id: 'review', title: 'Review', valid: true },
      ],
      linear: true,
      onStepChange,
      onComplete,
    });

    expect(form.getSnapshot().canNext).toBe(false);
    form.send({ type: 'NEXT' });
    expect(form.getSnapshot().currentIndex).toBe(0);

    form.send({ type: 'GO_TO', index: 2 });
    expect(form.getSnapshot().currentIndex).toBe(0);

    form.send({ type: 'MARK_DIRTY', stepId: 'account' });
    form.send({ type: 'MARK_DIRTY', stepId: 'account' });
    expect(form.getSnapshot().dirtyStepIds).toEqual(['account']);

    form.send({ type: 'SET_VALID', stepId: 'account', valid: true });
    expect(form.getSnapshot().canNext).toBe(true);
    form.send({ type: 'NEXT' });
    expect(form.getSnapshot().currentStep?.id).toBe('profile');
    expect(onStepChange).toHaveBeenCalledWith(1, 'profile');

    // Optional step allows advancing without explicit valid=true.
    form.send({ type: 'NEXT' });
    expect(form.getSnapshot().currentStep?.id).toBe('review');
    expect(form.getSnapshot().furthestVisitedIndex).toBe(2);

    form.send({ type: 'COMPLETE' });
    expect(form.getSnapshot().isComplete).toBe(true);
    expect(onComplete).toHaveBeenCalledTimes(1);

    form.send({ type: 'RESET' });
    expect(form.getSnapshot().currentIndex).toBe(0);
    expect(form.getSnapshot().isComplete).toBe(false);
    expect(form.getSnapshot().dirtyStepIds).toEqual([]);
    form.destroy();

    expect(
      renderToStaticMarkup(React.createElement(ConfirmQueueHost, { items: [] }))
    ).toBe('');
    expect(
      renderToStaticMarkup(
        React.createElement(StepperForm, {
          steps: [
            { id: 'a', title: 'Step A', valid: true },
            { id: 'b', title: 'Step B', valid: true },
          ],
        })
      )
    ).toContain('Step A');
  });
});
