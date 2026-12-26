import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import {
  AppVersionBadge,
  BatteryNoticeBanner,
  QrPassCard,
} from '@monok-ui/react-native';

describe('Wave 48 RN wave48: BatteryNoticeBanner, AppVersionBadge & QrPassCard (MUI-P-249)', () => {
  it('renders low-battery banner only when low and unplugged, plus version & pass cards', () => {
    expect(
      renderToStaticMarkup(
        React.createElement(BatteryNoticeBanner, { levelPercent: 14, isLowBattery: true, isCharging: true })
      )
    ).toBe('');

    expect(
      renderToStaticMarkup(
        React.createElement(BatteryNoticeBanner, { levelPercent: 14, isLowBattery: true, isCharging: false })
      )
    ).toContain('14%');

    expect(
      renderToStaticMarkup(
        React.createElement(AppVersionBadge, {
          appVersion: '2.4.0',
          buildNumber: '402',
          installChannel: 'testflight',
        })
      )
    ).toContain('v2.4.0 (402)');

    expect(
      renderToStaticMarkup(
        React.createElement(QrPassCard, {
          title: 'Gate A12',
          remainingSeconds: 25,
          brightnessBoosted: true,
        })
      )
    ).toContain('Gate A12');
  });
});
