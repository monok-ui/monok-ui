<template>
  <view
    :class="rootClass"
    role="status"
    data-scope="cors-origin-pill"
    :data-valid="parsed !== null ? 'true' : 'false'"
    :data-allowed="allowed ? 'true' : 'false'"
    :data-credentials="withCredentials ? 'true' : 'false'"
  >
    <text :class="`mk-${designId}-cors-origin-pill__host`" data-part="host">
      {{ displayHost }}
    </text>
    <text :class="`mk-${designId}-cors-origin-pill__policy`" data-part="policy">
      {{ policyLabel }}
    </text>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';

interface SafeOrigin {
  readonly scheme: 'http' | 'https';
  readonly host: string;
  readonly port: number | null;
  readonly canonical: string;
}

const ORIGIN_RE = /^(https?):\/\/(\[[0-9a-fA-F:]+\]|[a-zA-Z0-9.-]+)(?::(\d{1,5}))?$/i;

function isValidHost(host: string): boolean {
  if (!host) return false;
  if (host.startsWith('[') && host.endsWith(']')) {
    return host.length > 2 && !host.slice(1, -1).includes(']');
  }
  if (host.startsWith('.') || host.endsWith('.') || host.includes('..')) return false;
  return /^[a-z0-9-]+(?:\.[a-z0-9-]+)*$/.test(host);
}

function parseSafeOrigin(raw: string | null | undefined): SafeOrigin | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.toLowerCase() === 'null') return null;
  const match = ORIGIN_RE.exec(trimmed);
  if (!match) return null;

  const scheme = match[1]!.toLowerCase() as 'http' | 'https';
  const host = match[2]!.toLowerCase();
  if (!isValidHost(host)) return null;

  let port: number | null = null;
  if (match[3] !== undefined) {
    const parsedPort = Number(match[3]);
    if (!Number.isInteger(parsedPort) || parsedPort < 1 || parsedPort > 65535) return null;
    const isDefault =
      (scheme === 'http' && parsedPort === 80) || (scheme === 'https' && parsedPort === 443);
    port = isDefault ? null : parsedPort;
  }

  const canonical = port === null ? `${scheme}://${host}` : `${scheme}://${host}:${port}`;
  return { scheme, host, port, canonical };
}

function isAllowedOrigin(
  candidate: string | null | undefined,
  allowlist: readonly string[]
): boolean {
  const parsedCandidate = parseSafeOrigin(candidate);
  if (!parsedCandidate) return false;
  for (const entry of allowlist) {
    const allowedEntry = parseSafeOrigin(entry);
    if (allowedEntry && allowedEntry.canonical === parsedCandidate.canonical) {
      return true;
    }
  }
  return false;
}

export interface MkCorsOriginPillProps {
  /** Zero-blur CORS origin verification pill SFC template for uni-app easycom. */
  designId?: string;
  origin?: string;
  allowlist?: readonly string[];
  withCredentials?: boolean;
}

const props = withDefaults(defineProps<MkCorsOriginPillProps>(), {
  designId: 'solid',
  origin: '',
  allowlist: () => [],
  withCredentials: false,
});

const parsed = computed(() => parseSafeOrigin(props.origin));
const allowed = computed(() =>
  props.allowlist.includes('*') && !props.withCredentials
    ? parsed.value !== null
    : isAllowedOrigin(props.origin, props.allowlist)
);

const displayHost = computed(() => {
  if (!parsed.value) return 'null';
  return parsed.value.port === null ? parsed.value.host : `${parsed.value.host}:${parsed.value.port}`;
});

const policyLabel = computed(() => {
  if (!parsed.value) return 'Deny';
  if (!allowed.value) return 'Deny';
  return props.withCredentials ? 'Allow-Creds' : 'Allow';
});

const rootClass = computed(() =>
  [
    `mk-${props.designId}-cors-origin-pill__root`,
    allowed.value ? 'mk-allowed' : 'mk-denied',
    props.withCredentials ? 'mk-credentials' : '',
  ]
    .filter(Boolean)
    .join(' ')
);
</script>
