import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import {
  createColorAreaMachine,
  createMarqueeMachine,
} from '@monok-ui/core';
import { ColorArea, Marquee } from '@monok-ui/react';

describe('Wave 46: Marquee, 2D ColorArea & Wave 45 Adapters (MUI-P-237 / MUI-P-238)', () => {
  it('pauses Marquee on hover, explicit pause, and reducedMotion', () => {
    const onPauseChange = vi.fn();
    const marquee = createMarqueeMachine({
      pauseOnHover: true,
      speedPxPerSec: 9999,
      repeatCount: Number.NaN,
      onPauseChange,
    });

    expect(marquee.getSnapshot().speedPxPerSec).toBe(400);
    expect(marquee.getSnapshot().repeatCount).toBe(2);
    expect(marquee.getSnapshot().isEffectivelyRunning).toBe(true);

    marquee.send({ type: 'HOVER_ENTER' });
    expect(marquee.getSnapshot().isEffectivelyRunning).toBe(false);
    marquee.send({ type: 'HOVER_LEAVE' });
    expect(marquee.getSnapshot().isEffectivelyRunning).toBe(true);

    marquee.send({ type: 'SET_REDUCED_MOTION', reducedMotion: true });
    expect(marquee.getSnapshot().isEffectivelyRunning).toBe(false);

    marquee.send({ type: 'TOGGLE' });
    expect(onPauseChange).toHaveBeenCalledWith(true);
    marquee.destroy();
  });

  it('clamps ColorArea finite coordinates, mirrors Arrow keys in RTL, and renders SSR', () => {
    const onChange = vi.fn();
    const area = createColorAreaMachine({
      defaultValue: { x: 0.5, y: 0.5 },
      dir: 'rtl',
      onChange,
    });

    area.send({ type: 'SET', x: Number.NaN, y: 0.2 });
    expect(area.getSnapshot().x).toBe(0.5);

    area.send({ type: 'KEY', key: 'ArrowLeft', shiftKey: true });
    expect(area.getSnapshot().x).toBe(0.6); // RTL ArrowLeft increments X
    area.send({ type: 'KEY', key: 'ArrowUp', shiftKey: true });
    expect(area.getSnapshot().y).toBe(0.6);
    area.send({ type: 'KEY', key: 'End' });
    expect(area.getSnapshot().x).toBe(1);
    area.send({ type: 'KEY', key: 'Home' });
    expect(area.getSnapshot().x).toBe(0);
    expect(onChange).toHaveBeenCalled();
    area.destroy();

    expect(
      renderToStaticMarkup(React.createElement(Marquee, null, 'MIT'))
    ).toContain('MIT');
    expect(
      renderToStaticMarkup(React.createElement(ColorArea, { dir: 'rtl' }))
    ).toContain('inset-inline-start:50%');
  });
});
