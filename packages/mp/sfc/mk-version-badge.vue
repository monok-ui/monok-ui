<template>
  <view
    :class="rootClass"
    role="status"
    :aria-label="ariaLabel"
    data-scope="version-badge"
    :data-prerelease="parsed?.isPrerelease ? 'true' : 'false'"
    :data-valid="parsed ? 'true' : 'false'"
    :data-core="parsed?.core || undefined"
    :data-build="parsed?.build || undefined"
  >
    <text :class="`mk-${designId}-version-badge__label`" data-part="label" selectable>
      {{ labelText }}
    </text>
    <text
      v-if="parsed?.build"
      :class="`mk-${designId}-version-badge__build`"
      data-part="build"
      data-dimmed="true"
    >
      +{{ parsed.build }}
    </text>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { parseMpSemver2 } from '@monok-ui/mp/semver-2';

export interface MkVersionBadgeProps {
  /** Zero-blur SemVer 2.0.0 version badge SFC template for uni-app easycom. */
  designId?: string;
  version: string;
}

const props = withDefaults(defineProps<MkVersionBadgeProps>(), {
  designId: 'solid',
});

const trimmed = computed(() => props.version.trim());

const parsed = computed(() => parseMpSemver2(trimmed.value));

const labelText = computed(() => {
  if (!parsed.value) return trimmed.value;
  const pre = parsed.value.prerelease.length > 0 ? `-${parsed.value.prerelease.join('.')}` : '';
  return `${parsed.value.core}${pre}`;
});

const ariaLabel = computed(() => {
  if (!parsed.value) {
    return trimmed.value ? `Invalid version ${trimmed.value}` : 'Empty version';
  }
  const parts = [`Version ${parsed.value.core}`];
  if (parsed.value.prerelease.length > 0) {
    parts.push(`prerelease ${parsed.value.prerelease.join('.')}`);
  }
  if (parsed.value.build) {
    parts.push(`build ${parsed.value.build}`);
  }
  return parts.join(', ');
});

const rootClass = computed(() =>
  [
    `mk-${props.designId}-version-badge__root`,
    parsed.value?.isPrerelease ? 'mk-prerelease' : '',
    parsed.value ? '' : 'mk-invalid',
  ]
    .filter(Boolean)
    .join(' ')
);
</script>
