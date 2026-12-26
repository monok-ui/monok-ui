import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import {
  DeviceInfoCard,
  QuotaNoticeRow,
  StepsIndicatorBar,
} from '@monok-ui/react-native';

describe('Wave 51 RN wave50: DeviceInfoCard, QuotaNoticeRow & StepsIndicatorBar (MUI-P-261)', () => {
  it('renders DeviceInfoCard, QuotaNoticeRow, and clamped StepsIndicatorBar cleanly', () => {
    expect(
      renderToStaticMarkup(
        React.createElement(DeviceInfoCard, {
          brand: 'Apple',
          model: 'iPhone 17',
          osName: 'iOS',
          osVersion: '26.5',
          isEmulator: true,
        })
      )
    ).toContain('iPhone 17');

    expect(
      renderToStaticMarkup(
        React.createElement(QuotaNoticeRow, {
          label: 'API Calls',
          usageText: '92k / 100k',
        })
      )
    ).toContain('92k / 100k');

    expect(
      renderToStaticMarkup(
        React.createElement(StepsIndicatorBar, {
          step: 1,
          count: 4,
          percent: 999,
        })
      )
    ).toContain('100%');
  });
});
