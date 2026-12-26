<template>
  <view
    :class="rootClass"
    role="region"
    :aria-label="title"
    data-scope="csp-status-card"
    :data-safe="report.isStrictSafe ? 'true' : 'false'"
    :data-finding-count="report.findings.length"
  >
    <view :class="`mk-${designId}-csp-status-card__header`" data-part="header">
      <text :class="`mk-${designId}-csp-status-card__title`" data-part="title">{{ title }}</text>
      <text :class="`mk-${designId}-csp-status-card__verdict`" data-part="verdict">
        {{ report.isStrictSafe ? 'Strict Safe' : 'Needs Review' }}
      </text>
    </view>
    <text
      v-if="report.directives.length > 0"
      :class="`mk-${designId}-csp-status-card__meta`"
      data-part="meta"
    >
      {{ report.directives.length }} directives parsed
    </text>
    <view
      v-if="report.findings.length > 0"
      :class="`mk-${designId}-csp-status-card__findings`"
      data-part="findings"
    >
      <text
        v-for="(item, idx) in report.findings"
        :key="`${item.directive}-${item.code}-${idx}`"
        :class="`mk-${designId}-csp-status-card__finding`"
        data-part="finding"
      >
        {{ item.directive }}: {{ item.code }}
      </text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';

interface CspDirective {
  readonly name: string;
  readonly values: readonly string[];
}

interface CspAuditFinding {
  readonly code:
    | 'unsafe-inline-script'
    | 'unsafe-eval-script'
    | 'wildcard-script'
    | 'data-script'
    | 'duplicate-directive'
    | 'missing-default-src';
  readonly directive: string;
}

interface CspAuditReport {
  readonly directives: readonly CspDirective[];
  readonly findings: readonly CspAuditFinding[];
  readonly isStrictSafe: boolean;
}

const DIRECTIVE_NAME_RE = /^[a-z0-9-]+$/i;

function hasUnsafeHeaderControlChars(value: string): boolean {
  return /[\x00-\x08\x0a-\x1f\x7f]/.test(value);
}

function auditCspPolicy(header: string | null | undefined): CspAuditReport {
  if (typeof header !== 'string' || hasUnsafeHeaderControlChars(header)) {
    return {
      directives: [],
      findings: [{ code: 'missing-default-src', directive: 'default-src' }],
      isStrictSafe: false,
    };
  }
  const findings: CspAuditFinding[] = [];
  const seen = new Set<string>();
  const directives: CspDirective[] = [];
  for (const part of header.split(';')) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    const tokens = trimmed.split(/\s+/);
    const name = (tokens[0] ?? '').toLowerCase();
    if (!DIRECTIVE_NAME_RE.test(name)) continue;
    if (seen.has(name)) {
      findings.push({ code: 'duplicate-directive', directive: name });
      continue;
    }
    seen.add(name);
    directives.push({ name, values: tokens.slice(1) });
  }

  const byName = new Map(directives.map((d) => [d.name, d.values]));
  if (!byName.has('default-src')) {
    findings.push({ code: 'missing-default-src', directive: 'default-src' });
  }

  const auditScriptDirective = (directiveName: string, values: readonly string[]) => {
    const lower = values.map((v) => v.toLowerCase());
    if (lower.includes("'unsafe-inline'")) {
      findings.push({ code: 'unsafe-inline-script', directive: directiveName });
    }
    if (lower.includes("'unsafe-eval'")) {
      findings.push({ code: 'unsafe-eval-script', directive: directiveName });
    }
    if (lower.includes('*')) {
      findings.push({ code: 'wildcard-script', directive: directiveName });
    }
    if (lower.includes('data:')) {
      findings.push({ code: 'data-script', directive: directiveName });
    }
  };

  if (byName.has('script-src')) {
    auditScriptDirective('script-src', byName.get('script-src')!);
  } else if (byName.has('default-src')) {
    auditScriptDirective('default-src', byName.get('default-src')!);
  }
  if (byName.has('script-src-elem')) {
    auditScriptDirective('script-src-elem', byName.get('script-src-elem')!);
  }
  if (byName.has('script-src-attr')) {
    auditScriptDirective('script-src-attr', byName.get('script-src-attr')!);
  }

  return { directives, findings, isStrictSafe: findings.length === 0 };
}

export interface MkCspStatusCardProps {
  /** Zero-blur CSP Level 3 policy status summary card SFC template for uni-app easycom. */
  designId?: string;
  title?: string;
  policy?: string;
}

const props = withDefaults(defineProps<MkCspStatusCardProps>(), {
  designId: 'solid',
  title: 'Content Security Policy',
  policy: '',
});

const report = computed(() => auditCspPolicy(props.policy));

const rootClass = computed(() =>
  [
    `mk-${props.designId}-csp-status-card__root`,
    report.value.isStrictSafe ? 'mk-safe' : 'mk-warning',
  ]
    .filter(Boolean)
    .join(' ')
);
</script>
