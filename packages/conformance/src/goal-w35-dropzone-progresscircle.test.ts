import { describe, expect, it, vi } from 'vitest';
import { createDropZoneMachine } from '@monok-ui/core/drop-zone';
import { computeProgressCircle } from '@monok-ui/core/progress-circle';

describe('Wave 35 core machines: DropZone & ProgressCircle (MUI-P-172)', () => {
  it('drop-zone tracks nested dragDepth and enforces accept, size, and multiple guards', () => {
    const onDropAccepted = vi.fn();
    const onDropRejected = vi.fn();
    const m = createDropZoneMachine({
      accept: ['image/*', '.svg'],
      maxFileSizeBytes: 1024,
      multiple: false,
      onDropAccepted,
      onDropRejected,
    });

    m.send({ type: 'DRAG_ENTER' });
    m.send({ type: 'DRAG_ENTER' });
    expect(m.getSnapshot().isDragging).toBe(true);
    m.send({ type: 'DRAG_LEAVE' });
    expect(m.getSnapshot().isDragging).toBe(true); // nested child leave must NOT flicker off

    m.send({
      type: 'DROP',
      files: [
        { name: 'bad.exe', type: 'application/octet-stream', size: 10 },
        { name: 'huge.png', type: 'image/png', size: 9999 },
        { name: 'nan.png', type: 'image/png', size: Number.NaN },
        { name: 'icon.svg', type: 'text/plain', size: 120 },
        { name: 'second.png', type: 'image/png', size: 200 },
      ],
    });
    expect(m.getSnapshot().isDragging).toBe(false);
    expect(onDropAccepted).toHaveBeenCalledWith([{ name: 'icon.svg', type: 'text/plain', size: 120 }]);
    expect(onDropRejected).toHaveBeenCalledWith([
      { file: { name: 'bad.exe', type: 'application/octet-stream', size: 10 }, reason: 'type' },
      { file: { name: 'huge.png', type: 'image/png', size: 9999 }, reason: 'size' },
      { file: { name: 'nan.png', type: 'image/png', size: Number.NaN }, reason: 'size' },
      { file: { name: 'second.png', type: 'image/png', size: 200 }, reason: 'limit' },
    ]);
  });

  it('progress-circle computes determinate & indeterminate SVG ring geometry safely', () => {
    const det = computeProgressCircle({ value: 50, min: 0, max: 100, sizePx: 44, strokeWidthPx: 4 });
    expect(det.role).toBe('progressbar');
    expect(det.indeterminate).toBe(false);
    expect(det.percent).toBe(50);
    expect(det.radius).toBe(20);
    expect(Math.abs(det.strokeDashoffset - det.circumference / 2)).toBeLessThan(0.01);

    const ind = computeProgressCircle({ value: Number.NaN, sizePx: 40, strokeWidthPx: 4 });
    expect(ind.indeterminate).toBe(true);
    expect(ind.valueNow).toBeUndefined();
  });
});
