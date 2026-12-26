import { defineComponent, h, type PropType } from 'vue';
import { formatDurationMs, parseRetryAfterMs, quotePosixArg, quotePowerShellArg } from '@monok-ui/core';

export const MkRetryAfterBanner = defineComponent({
  name: 'MkRetryAfterBanner',
  props: {
    headerValue: { type: String, required: true },
    nowEpochMs: { type: Number, default: undefined },
  },
  setup(props) {
    return () => {
      const waitMs = parseRetryAfterMs(props.headerValue, { nowEpochMs: props.nowEpochMs });
      const text =
        waitMs === null
          ? 'Rate limited — retry shortly'
          : waitMs === 0
            ? 'Ready to retry now'
            : `Rate limited — retry in ${formatDurationMs(waitMs)}`;
      return h('div', { role: 'status', 'data-scope': 'retry-after', 'data-part': 'root', 'data-wait-ms': waitMs ?? '' }, text);
    };
  },
});

export const MkShellSnippetBlock = defineComponent({
  name: 'MkShellSnippetBlock',
  props: {
    command: { type: String, required: true },
    arg: { type: String, required: true },
    shell: { type: String as PropType<'posix' | 'powershell'>, default: 'posix' },
  },
  setup(props) {
    return () => {
      const quoted = props.shell === 'powershell' ? quotePowerShellArg(props.arg) : quotePosixArg(props.arg);
      return h('code', { 'data-scope': 'shell-snippet', 'data-part': 'root', 'data-shell': props.shell }, `${props.command} ${quoted}`);
    };
  },
});
