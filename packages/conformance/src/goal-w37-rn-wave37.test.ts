import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it } from 'vitest';
import {
  Callout,
  DataList,
  MonokNativeProvider,
  OfflineBanner,
  ProgressMeterRow,
  setRnPrimitives,
  type RnPrimitives,
} from '@monok-ui/react-native';

describe('Wave 37: React Native Callout, DataList, OfflineBanner, ProgressMeterRow (MUI-P-191)', () => {
  afterEach(() => {
    setRnPrimitives(null);
  });

  it('renders RN wave37 components with accessible roles and hides OfflineBanner when online', () => {
    const mockPrimitives: RnPrimitives = {
      View: ({ children, accessibilityRole, accessibilityLiveRegion, ...rest }: any) =>
        React.createElement(
          'div',
          {
            'data-role': accessibilityRole,
            'data-live': accessibilityLiveRegion,
            'data-scope': rest['data-scope'],
            'data-tone': rest['data-tone'],
          },
          children
        ),
      Text: ({ children }: any) => React.createElement('span', null, children),
      Pressable: ({ children }: any) => React.createElement('button', { type: 'button' }, children),
      TextInput: () => React.createElement('input'),
      BackHandler: { addEventListener: () => ({ remove: () => {} }) },
      Platform: { OS: 'ios' },
    };
    setRnPrimitives(mockPrimitives);

    const wrap = (node: React.ReactElement) =>
      renderToStaticMarkup(React.createElement(MonokNativeProvider, null, node));

    const calloutHtml = wrap(
      React.createElement(Callout, { tone: 'danger', title: 'Connection lost' }, 'Retry soon')
    );
    expect(calloutHtml).toContain('data-role="alert"');
    expect(calloutHtml).toContain('data-live="assertive"');
    expect(calloutHtml).toContain('Connection lost');

    const dlHtml = wrap(
      React.createElement(DataList, {
        items: [{ id: '1', label: 'License', value: 'MIT' }],
      })
    );
    expect(dlHtml).toContain('License');
    expect(dlHtml).toContain('MIT');

    expect(wrap(React.createElement(OfflineBanner, { reachability: 'online' }))).not.toContain(
      'data-scope="callout"'
    );
    expect(wrap(React.createElement(OfflineBanner, { reachability: 'unvalidated' }))).toContain(
      'without verified internet'
    );
    expect(
      wrap(React.createElement(ProgressMeterRow, { value: 45, label: 'Syncing' }))
    ).toContain('45%');
  });
});
