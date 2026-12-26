import { defineComponent, h, type PropType } from 'vue';
import {
  auditCspPolicy,
  resolveSeparatorSemantics,
  type SeparatorOrientation,
} from '@monok-ui/core';

export const MkSeparator = defineComponent({
  name: 'MkSeparator',
  props: {
    orientation: { type: String as PropType<SeparatorOrientation>, default: 'horizontal' },
    decorative: { type: Boolean, default: false },
  },
  setup(props) {
    return () => {
      const sem = resolveSeparatorSemantics({
        orientation: props.orientation,
        decorative: props.decorative,
      });
      return h('div', {
        role: sem.role,
        'aria-orientation': sem.ariaOrientation,
        'data-scope': 'separator',
        'data-part': 'root',
        'data-orientation': sem.orientation,
        'data-decorative': sem.decorative ? 'true' : 'false',
      });
    };
  },
});

export const MkCspAuditBadge = defineComponent({
  name: 'MkCspAuditBadge',
  props: {
    policy: { type: String, required: true },
  },
  setup(props) {
    return () => {
      const report = auditCspPolicy(props.policy);
      return h(
        'span',
        {
          'data-scope': 'csp-policy',
          'data-part': 'root',
          'data-safe': report.isStrictSafe ? 'true' : 'false',
        },
        report.isStrictSafe ? 'CSP strict' : `CSP ${report.findings.length} issue(s)`,
      );
    };
  },
});
