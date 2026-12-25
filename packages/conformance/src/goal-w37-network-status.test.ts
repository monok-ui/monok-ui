import { describe, expect, it, vi } from 'vitest';
import { createNetworkStatusMachine } from '@monok-ui/core/network-status';

describe('Wave 37: anti-flapping NetworkStatus FSM (MUI-P-189)', () => {
  it('debounces transient offline drops, recovers immediately, and flags metered media degradation', () => {
    vi.useFakeTimers();
    try {
      const onOfflineBannerChange = vi.fn();
      const m = createNetworkStatusMachine({
        offlineDebounceMs: 1500,
        onOfflineBannerChange,
      });

      // Transient drop recovers within 800ms -> banner NEVER flashes
      m.send({ type: 'UPDATE', reachability: 'offline' });
      expect(m.getSnapshot().showOfflineBanner).toBe(false);
      expect(m.getSnapshot().pendingOffline).toBe(true);
      vi.advanceTimersByTime(800);
      m.send({ type: 'UPDATE', reachability: 'online', isExpensive: true });
      vi.advanceTimersByTime(1000);
      expect(m.getSnapshot().showOfflineBanner).toBe(false);
      expect(m.getSnapshot().shouldDegradeMedia).toBe(true);
      expect(onOfflineBannerChange).not.toHaveBeenCalled();

      // Sustained drop commits banner after full debounce window
      m.send({ type: 'UPDATE', reachability: 'offline' });
      vi.advanceTimersByTime(1500);
      expect(m.getSnapshot().showOfflineBanner).toBe(true);
      expect(onOfflineBannerChange).toHaveBeenLastCalledWith(true);

      // Recovery clears banner instantaneously
      m.send({ type: 'UPDATE', reachability: 'online', isExpensive: false });
      expect(m.getSnapshot().showOfflineBanner).toBe(false);
      expect(m.getSnapshot().shouldDegradeMedia).toBe(false);
      expect(onOfflineBannerChange).toHaveBeenLastCalledWith(false);
    } finally {
      vi.useRealTimers();
    }
  });
});
