import { defineComponent, h } from 'vue';
import { computeBackoffDelayMs } from '@monok-ui/core';

export const MkQueryParamBadge = defineComponent({
  name: 'MkQueryParamBadge',
  props: {
    name: { type: String, required: true },
    value: { type: String, required: true },
  },
  setup(props) {
    return () =>
      h('span', { 'data-scope': 'query-param', 'data-part': 'root' }, [
        h('span', { 'data-part': 'key' }, `${props.name}=`),
        h('span', { 'data-part': 'value' }, props.value),
      ]);
  },
});

export const MkRetryCountdownPill = defineComponent({
  name: 'MkRetryCountdownPill',
  props: {
    attempt: { type: Number, default: 0 },
    baseMs: { type: Number, default: 1000 },
    maxMs: { type: Number, default: 30_000 },
  },
  setup(props) {
    return () => {
      const delaySec = (
        computeBackoffDelayMs({ attempt: props.attempt, baseMs: props.baseMs, maxMs: props.maxMs }) / 1000
      ).toFixed(1);
      return h('span', { 'data-scope': 'retry-pill', 'data-part': 'root', role: 'status' }, `Retry in ${delaySec}s`);
    };
  },
});
