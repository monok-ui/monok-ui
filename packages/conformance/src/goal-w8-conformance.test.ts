import '@angular/compiler';
import { describe, expect, it, vi } from 'vitest';
import {
  applyMentionReplacement,
  createTransferMachine,
  detectActiveMention,
  resolveDateRangePreset,
} from '@monok-ui/core';
import {
  MkBannerComponent,
  MkCarouselComponent,
  MkCountDownComponent,
  MkNoticeBarComponent,
  MkPriceComponent,
  MkResultComponent,
  MkTagComponent,
  MkTreeViewComponent,
} from '@monok-ui/angular';
import * as Rn from '@monok-ui/react-native';

describe('MUI-P-028..031: Wave 8 Core, Angular & RN parity', () => {
  it('operates Transfer shuttle machine with disabled guards', () => {
    const m = createTransferMachine({
      items: [
        { id: '1', label: 'Button' },
        { id: '2', label: 'Locked', disabled: true },
        { id: '3', label: 'Sheet' },
      ],
    });
    m.send({ type: 'MOVE_ALL_TO_TARGET' });
    expect(m.getSnapshot().targetItems.map((i) => i.id)).toEqual(['1', '3']);
    m.send({ type: 'MOVE_TO_SOURCE', ids: ['1'] });
    expect(m.getSnapshot().sourceItems.map((i) => i.id)).toEqual(['1', '2']);
    m.destroy();
  });

  it('detects @mentions safely and replaces at cursor position', () => {
    const text = 'Ask @monok about tokens';
    const match = detectActiveMention(text, 10);
    expect(match).toEqual({ trigger: '@', query: 'monok', startIndex: 4, endIndex: 10 });
    expect(applyMentionReplacement(text, match!, 'monok-ui')).toEqual({
      nextText: 'Ask @monok-ui  about tokens',
      nextCursor: 14,
    });
    // Email address mid-word must NOT trigger mention
    expect(detectActiveMention('user@example.com', 12)).toBeNull();
  });

  it('resolves timezone-deterministic UTC ISO date range presets', () => {
    expect(resolveDateRangePreset('today', '2026-12-26')).toEqual({
      start: '2026-12-26',
      end: '2026-12-26',
    });
    expect(resolveDateRangePreset('last7d', '2026-12-26')).toEqual({
      start: '2026-12-20',
      end: '2026-12-26',
    });
    expect(resolveDateRangePreset('thisMonth', '2026-12-26')).toEqual({
      start: '2026-12-01',
      end: '2026-12-26',
    });
  });

  it('instantiates Angular Wave 8 Signals components and checks RN Wave 8 exports', () => {
    const cd = new MkCountDownComponent();
    cd.durationMs = 5000;
    cd.ngOnInit();
    expect(cd.bridge.snapshot().formatted).toBe('00:00:05');
    cd.ngOnDestroy();

    const price = new MkPriceComponent();
    price.value = 2499.9;
    expect(price.formattedInteger).toBe('2,499');
    expect(price.formattedDecimal).toBe('90');

    const nb = new MkNoticeBarComponent();
    const closed = vi.fn();
    nb.closed.subscribe(closed);
    nb.close();
    expect(nb.dismissed).toBe(true);
    expect(closed).toHaveBeenCalledTimes(1);

    const car = new MkCarouselComponent();
    car.count = 3;
    car.ngOnInit();
    car.bridge.send({ type: 'PREV' });
    expect(car.bridge.snapshot().index).toBe(2);
    car.ngOnDestroy();

    const tree = new MkTreeViewComponent();
    tree.nodes = [{ id: 'r', label: 'Root', children: [{ id: 'c', label: 'Child' }] }];
    tree.ngOnInit();
    tree.onNodeClick('r', true);
    expect(tree.bridge.snapshot().visibleNodes.length).toBe(2);
    tree.ngOnDestroy();

    expect(MkResultComponent).toBeDefined();
    expect(MkTagComponent).toBeDefined();
    expect(MkBannerComponent).toBeDefined();

    expect(Rn.Carousel).toBeDefined();
    expect(Rn.Tag).toBeDefined();
    expect(Rn.Timeline).toBeDefined();
    expect(Rn.AvatarGroup).toBeDefined();
    expect(Rn.EmptyState).toBeDefined();
    expect(Rn.Skeleton).toBeDefined();
    expect(Rn.Banner).toBeDefined();
  });
});
