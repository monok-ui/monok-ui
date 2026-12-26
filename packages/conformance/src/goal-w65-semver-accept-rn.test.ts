import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { compareSemver2, matchesAcceptPattern, parseSemver2 } from '@monok-ui/core';
import { UpdateBanner, VersionBadge } from '@monok-ui/react';
import { DurationPillRN, MaskedValueTextRN, SemverBadgeRN, setRnPrimitives } from '@monok-ui/react-native';

describe('Wave 65: SemVer 2.0.0, File Accept, 55 CSS & RN Wave 65 (MUI-P-329 / MUI-P-330)', () => {
  it('implements exact SemVer 2.0.0 parsing and prerelease precedence', () => {
    expect(parseSemver2('v1.2.3-rc.2+build.42')).toEqual({
      major: 1,
      minor: 2,
      patch: 3,
      core: '1.2.3',
      prerelease: ['rc', '2'],
      build: 'build.42',
      isPrerelease: true,
    });
    expect(compareSemver2('1.0.0-alpha', '1.0.0')).toBe(-1);
    expect(compareSemver2('1.0.0-alpha.2', '1.0.0-alpha.10')).toBe(-1);
    expect(compareSemver2('1.0.0-1', '1.0.0-alpha')).toBe(-1);
    expect(compareSemver2('1.0.0+a', '1.0.0+b')).toBe(0);
    expect(compareSemver2('1.0.0', '2.0.0-beta')).toBe(-1);
    expect(compareSemver2('bad', '1.0.0')).toBeNull();
    expect(parseSemver2('1.2.3-')).toBeNull();
    expect(parseSemver2('1.2.3+')).toBeNull();
    expect(parseSemver2('1.2.3-alpha.')).toBeNull();
  });

  it('matches advisory client-side MIME and extension patterns', () => {
    expect(matchesAcceptPattern({ name: 'photo.PNG', mimeType: 'image/png' }, ['image/*'])).toBe(true);
    expect(matchesAcceptPattern({ name: 'report.pdf', mimeType: 'application/pdf' }, ['.pdf'])).toBe(true);
    expect(matchesAcceptPattern({ name: 'evil.exe', mimeType: 'application/octet-stream' }, ['image/*', '.pdf'])).toBe(false);
    expect(matchesAcceptPattern({ name: 'any.bin' }, [])).toBe(true);
  });

  it('renders Web VersionBadge/UpdateBanner and RN Wave 65 primitives cleanly during SSR', () => {
    const vb = renderToStaticMarkup(React.createElement(VersionBadge, { version: '2.0.0-rc.1+abc' }));
    expect(vb).toContain('data-prerelease="true"');
    expect(vb).toContain('+abc');

    const ub = renderToStaticMarkup(
      React.createElement(UpdateBanner, { currentVersion: '2.0.0', targetVersion: '1.9.0' })
    );
    expect(ub).toContain('data-direction="downgrade"');

    setRnPrimitives({
      View: (p: Record<string, unknown>) => React.createElement('div', p),
      Text: (p: Record<string, unknown>) => React.createElement('span', p),
      Pressable: (p: Record<string, unknown>) => React.createElement('button', p),
      BackHandler: { addEventListener: () => ({ remove: () => {} }) },
      Platform: { OS: 'ios' },
    });
    expect(renderToStaticMarkup(React.createElement(MaskedValueTextRN, { value: 'alice@monok.ui', kind: 'email' }))).toContain('a***@monok.ui');
    expect(renderToStaticMarkup(React.createElement(DurationPillRN, { ms: 65_000 }))).toContain('1m 5s');
    expect(renderToStaticMarkup(React.createElement(SemverBadgeRN, { version: '1.4.0-beta.2+9' }))).toContain('1.4.0-beta.2');
    setRnPrimitives(null);
  });
});
