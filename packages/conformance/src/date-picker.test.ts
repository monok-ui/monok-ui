import { describe, expect, it, vi } from 'vitest';
import { createDatePickerMachine, createToggleGroupMachine, isIsoDay } from '@monok-ui/core';

const month = (machine: ReturnType<typeof createDatePickerMachine>) => {
  const { year, month: index } = machine.getSnapshot();
  return `${year}-${index + 1}`;
};

describe('date picker machine', () => {
  it('accepts only days that exist', () => {
    expect(isIsoDay('2028-02-29')).toBe(true);
    expect(['2026-02-29', '2026-13-01', '2026-1-1', '', null, 20260101].some(isIsoDay)).toBe(false);
    expect(createDatePickerMachine({ value: '2026-02-31' }).getSnapshot().value).toBeNull();
  });

  it('lays out weeks from the chosen first day and marks days', () => {
    const machine = createDatePickerMachine({ value: '2026-12-24', today: '2026-12-27', weekStart: 1, min: '2026-12-10' });
    const { weeks } = machine.getSnapshot();
    expect(weeks).toHaveLength(6);
    expect(weeks[0]!.map((day) => day.date)).toEqual(['2026-11-30', '2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05', '2026-12-06']);
    const days = weeks.flat();
    expect(days.find((day) => day.selected)?.date).toBe('2026-12-24');
    expect(days.find((day) => day.today)?.date).toBe('2026-12-27');
    expect(days.filter((day) => day.outside).at(0)?.date).toBe('2026-11-30');
    expect(days.find((day) => day.date === '2026-12-09')?.disabled).toBe(true);
    expect(machine.getSnapshot().canGoBack).toBe(false);
    expect(createDatePickerMachine({ value: '2026-12-24' }).getSnapshot().weeks[0]![0]!.date).toBe('2026-11-29');
  });

  it('keeps unchanged weeks the same object, so frameworks do not render forever', () => {
    const machine = createDatePickerMachine({ value: '2026-12-24', isDateDisabled: () => false });
    const { weeks } = machine.getSnapshot();
    const listener = vi.fn();
    machine.subscribe(listener);
    machine.replaceProps({ value: '2026-12-24', isDateDisabled: () => false });
    expect(machine.getSnapshot().weeks).toBe(weeks);
    expect(listener).not.toHaveBeenCalled();
  });

  it('moves over month ends, leap days and limits', () => {
    const machine = createDatePickerMachine({ defaultValue: '2027-01-31', max: '2028-02-29' });
    machine.send({ type: 'OPEN' });
    machine.send({ type: 'MOVE', to: 'next-month' });
    expect(machine.getSnapshot().focused).toBe('2027-02-28');
    machine.send({ type: 'MOVE', to: 'next-day' });
    expect(month(machine)).toBe('2027-3');
    machine.send({ type: 'MOVE', to: 'next-year' });
    expect(machine.getSnapshot().focused).toBe('2028-02-29');
    machine.send({ type: 'MOVE', to: 'next-week' });
    expect(machine.getSnapshot().focused).toBe('2028-02-29');
    machine.send({ type: 'MOVE', to: 'week-start' });
    expect(machine.getSnapshot().focused).toBe('2028-02-27');
    machine.send({ type: 'MOVE', to: 'week-end' });
    expect(machine.getSnapshot().focused).toBe('2028-02-29');
  });

  it('selects, closes, and starts at the selected day next time', () => {
    const onValueChange = vi.fn();
    const onOpenChange = vi.fn();
    const machine = createDatePickerMachine({ today: '2026-12-27', onValueChange, onOpenChange, isDateDisabled: (date) => date === '2026-12-25' });
    machine.send({ type: 'OPEN' });
    machine.send({ type: 'SELECT', date: '2026-12-25' });
    expect(onValueChange).not.toHaveBeenCalled();
    machine.send({ type: 'SELECT', date: '2026-12-24' });
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith('2026-12-24');
    expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
    machine.send({ type: 'OPEN' });
    machine.send({ type: 'MOVE', to: 'next-year' });
    machine.send({ type: 'CLOSE' });
    machine.send({ type: 'OPEN' });
    expect(machine.getSnapshot().focused).toBe('2026-12-24');
    machine.send({ type: 'CLEAR' });
    expect(machine.getSnapshot().value).toBeNull();
  });

  it('keeps the value the app passes, and does not open when it is locked', () => {
    const machine = createDatePickerMachine({ value: '2026-12-24' });
    machine.send({ type: 'SELECT', date: '2026-12-25' });
    expect(machine.getSnapshot().value).toBe('2026-12-24');
    const locked = createDatePickerMachine({ readOnly: true });
    locked.send({ type: 'OPEN' });
    expect(locked.getSnapshot().open).toBe(false);
  });
});

describe('toggle group machine', () => {
  it('holds one or several values, and can require one', () => {
    const single = createToggleGroupMachine({ defaultValue: ['left'], required: true });
    single.send({ type: 'TOGGLE', value: 'left' });
    expect(single.getSnapshot().value).toEqual(['left']);
    single.send({ type: 'TOGGLE', value: 'right' });
    expect(single.getSnapshot().value).toEqual(['right']);
    const several = createToggleGroupMachine({ multiple: true });
    several.send({ type: 'TOGGLE', value: 'bold' });
    several.send({ type: 'TOGGLE', value: 'italic' });
    several.send({ type: 'TOGGLE', value: 'bold' });
    expect(several.getSnapshot().value).toEqual(['italic']);
  });
});
