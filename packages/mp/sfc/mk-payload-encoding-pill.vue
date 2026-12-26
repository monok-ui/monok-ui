<template>
  <view
    :class="rootClass"
    role="status"
    data-scope="payload-encoding-pill"
    :data-matched="negotiated !== null ? 'true' : 'false'"
    :data-encoding="negotiated ?? undefined"
  >
    <text :class="`mk-${designId}-payload-encoding-pill__encoding`" data-part="encoding">
      {{ negotiated ?? 'No match' }}
    </text>
    <text
      v-if="showStatus"
      :class="`mk-${designId}-payload-encoding-pill__status`"
      data-part="status"
    >
      {{ negotiated ? 'Negotiated' : '406' }}
    </text>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';

interface AcceptEncodingRange {
  readonly coding: string;
  readonly quality: number;
}

const Q_RE = /^(?:0(?:\.\d{0,3})?|1(?:\.0{0,3})?)$/;
const CODING_RE = /^(?:\*|[a-z0-9-]+)$/i;

function hasUnsafeHeaderControlChars(value: string): boolean {
  return /[\x00-\x08\x0a-\x1f\x7f]/.test(value);
}

function parseAcceptEncoding(header: string | null | undefined): AcceptEncodingRange[] {
  if (typeof header !== 'string' || hasUnsafeHeaderControlChars(header)) return [];
  const trimmed = header.trim();
  if (!trimmed) return [];

  const parsed: Array<AcceptEncodingRange & { order: number }> = [];
  const items = trimmed.split(',');
  for (let i = 0; i < items.length; i += 1) {
    const item = (items[i] ?? '').trim();
    if (!item) continue;
    const parts = item.split(';');
    const coding = (parts[0] ?? '').trim().toLowerCase();
    if (!CODING_RE.test(coding)) continue;

    let q = 1;
    let seenQ = false;
    let valid = true;
    for (let j = 1; j < parts.length; j += 1) {
      const p = (parts[j] ?? '').trim();
      if (!p) continue;
      const eq = p.indexOf('=');
      if (eq <= 0) {
        valid = false;
        break;
      }
      const k = p.slice(0, eq).trim().toLowerCase();
      const v = p.slice(eq + 1).trim();
      if (k === 'q') {
        if (seenQ || !Q_RE.test(v)) {
          valid = false;
          break;
        }
        seenQ = true;
        q = Number(v);
      }
    }
    if (!valid) continue;
    parsed.push({ coding, quality: q, order: i });
  }

  parsed.sort((a, b) => (b.quality !== a.quality ? b.quality - a.quality : a.order - b.order));
  return parsed.map(({ coding, quality }) => ({ coding, quality }));
}

function negotiateContentEncoding(
  header: string | null | undefined,
  supported: readonly string[] = ['br', 'gzip', 'identity'],
  options?: { readonly tieBreak?: 'server' | 'client' }
): string | null {
  if (supported.length === 0) return null;
  const tieBreak = options?.tieBreak ?? 'server';
  const identityCandidate = supported.find((s) => s.trim().toLowerCase() === 'identity') ?? null;

  if (typeof header !== 'string' || !header.trim()) {
    return identityCandidate;
  }
  if (hasUnsafeHeaderControlChars(header)) return null;

  const ranges = parseAcceptEncoding(header);
  if (ranges.length === 0) return null;

  const weights = new Map<string, number>();
  const orders = new Map<string, number>();
  const excluded = new Set<string>();

  for (let idx = 0; idx < ranges.length; idx += 1) {
    const r = ranges[idx]!;
    if (r.quality === 0) {
      excluded.add(r.coding);
      weights.set(r.coding, 0);
      continue;
    }
    if (excluded.has(r.coding)) continue;
    if (!weights.has(r.coding)) {
      weights.set(r.coding, r.quality);
      orders.set(r.coding, idx);
    }
  }

  const wildcardQ = excluded.has('*') ? 0 : weights.get('*');
  const wildcardOrder = orders.get('*') ?? Number.POSITIVE_INFINITY;

  let bestCoding: string | null = null;
  let bestQ = -1;
  let bestOrder = Number.POSITIVE_INFINITY;

  for (const cand of supported) {
    const lower = cand.trim().toLowerCase();
    if (!lower || excluded.has(lower)) continue;

    const explicitQ = weights.get(lower);
    let effectiveQ: number;
    let effectiveOrder: number;
    if (explicitQ !== undefined) {
      effectiveQ = explicitQ;
      effectiveOrder = orders.get(lower) ?? Number.POSITIVE_INFINITY;
    } else if (wildcardQ !== undefined) {
      effectiveQ = wildcardQ;
      effectiveOrder = wildcardOrder;
    } else if (lower === 'identity') {
      effectiveQ = 0.0001;
      effectiveOrder = Number.POSITIVE_INFINITY;
    } else {
      effectiveQ = 0;
      effectiveOrder = Number.POSITIVE_INFINITY;
    }

    if (effectiveQ <= 0) continue;

    const winsTie = tieBreak === 'client' && effectiveOrder < bestOrder;
    if (effectiveQ > bestQ || (effectiveQ === bestQ && winsTie)) {
      bestQ = effectiveQ;
      bestOrder = effectiveOrder;
      bestCoding = cand;
    }
  }

  return bestCoding;
}

export interface MkPayloadEncodingPillProps {
  /** Zero-DOM RFC 9110 §12.5.3 Accept-Encoding pill SFC template for uni-app easycom. */
  designId?: string;
  header?: string;
  supported?: readonly string[];
  tieBreak?: 'server' | 'client';
  showStatus?: boolean;
}

const props = withDefaults(defineProps<MkPayloadEncodingPillProps>(), {
  designId: 'solid',
  header: '',
  supported: () => ['br', 'gzip', 'identity'],
  tieBreak: 'server',
  showStatus: true,
});

const negotiated = computed(() =>
  negotiateContentEncoding(props.header, props.supported, { tieBreak: props.tieBreak })
);

const rootClass = computed(() =>
  [
    `mk-${props.designId}-payload-encoding-pill__root`,
    negotiated.value ? 'mk-matched' : 'mk-none',
  ]
    .filter(Boolean)
    .join(' ')
);
</script>
