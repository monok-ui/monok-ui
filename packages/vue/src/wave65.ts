import { defineComponent, h } from 'vue';
import { compareSemver2, parseSemver2 } from '@monok-ui/core';

export const MkVersionBadge = defineComponent({
  name: 'MkVersionBadge',
  props: {
    version: { type: String, required: true },
  },
  setup(props) {
    return () => {
      const parsed = parseSemver2(props.version);
      const base = parsed
        ? `${parsed.core}${parsed.isPrerelease ? `-${parsed.prerelease.join('.')}` : ''}`
        : props.version;
      const label = parsed
        ? `Version ${base}${parsed.isPrerelease ? ' (pre-release)' : ' (stable)'}`
        : `Invalid version ${props.version}`;
      return h(
        'span',
        {
          'data-scope': 'version-badge',
          'data-part': 'root',
          'data-prerelease': parsed?.isPrerelease ? 'true' : 'false',
          'aria-label': label,
        },
        [
          h('span', null, base),
          parsed?.build ? h('span', { 'data-part': 'build' }, `+${parsed.build}`) : null,
        ]
      );
    };
  },
});

export const MkUpdateBanner = defineComponent({
  name: 'MkUpdateBanner',
  props: {
    currentVersion: { type: String, required: true },
    targetVersion: { type: String, required: true },
  },
  setup(props) {
    return () => {
      const cmp = compareSemver2(props.currentVersion, props.targetVersion);
      const direction = cmp === null ? 'unknown' : cmp < 0 ? 'upgrade' : cmp > 0 ? 'downgrade' : 'same';
      const text =
        direction === 'upgrade'
          ? `Update available: ${props.currentVersion} → ${props.targetVersion}`
          : direction === 'downgrade'
            ? `Downgrade warning: ${props.currentVersion} → ${props.targetVersion}`
            : direction === 'same'
              ? `Up to date (${props.currentVersion})`
              : `Unrecognized version comparison (${props.currentVersion} / ${props.targetVersion})`;
      return h(
        'div',
        { role: 'status', 'data-scope': 'update-banner', 'data-part': 'root', 'data-direction': direction },
        text
      );
    };
  },
});
