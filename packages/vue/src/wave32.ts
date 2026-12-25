import { defineComponent, h, type PropType } from 'vue';
import {
  createTimeFieldMachine,
  getCalloutSemantics,
  type CalloutTone,
  type TimeSegment,
} from '@monok-ui/core';
import { isImeComposing } from '@monok-ui/dom';
import { useMachine } from './use-machine.js';

export const MkCallout = defineComponent({
  name: 'MkCallout',
  props: {
    tone: { type: String as PropType<CalloutTone>, default: 'info' },
    title: { type: String, default: undefined },
  },
  setup(props, { slots }) {
    return () => {
      const sem = getCalloutSemantics(props.tone);
      return h(
        'div',
        {
          role: sem.role,
          'aria-live': sem.ariaLive,
          'data-scope': 'callout',
          'data-part': 'root',
          'data-tone': sem.tone,
        },
        [
          props.title ? h('div', { 'data-part': 'title' }, props.title) : null,
          h('div', { 'data-part': 'body' }, slots.default?.()),
        ]
      );
    };
  },
});

export interface VueDataListItem {
  id: string;
  label: string;
  value: string;
}

export const MkDataList = defineComponent({
  name: 'MkDataList',
  props: {
    items: { type: Array as PropType<VueDataListItem[]>, required: true },
    orientation: { type: String as PropType<'horizontal' | 'vertical'>, default: 'horizontal' },
  },
  setup(props) {
    return () =>
      h(
        'dl',
        {
          'data-scope': 'data-list',
          'data-part': 'root',
          'data-orientation': props.orientation,
          style: { margin: 0, display: 'grid', gap: '10px' },
        },
        props.items.map((item) =>
          h('div', { key: item.id, 'data-part': 'item' }, [
            h('dt', { 'data-part': 'label' }, item.label),
            h('dd', { 'data-part': 'value', style: { margin: 0 } }, item.value),
          ])
        )
      );
  },
});

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export const MkTimeField = defineComponent({
  name: 'MkTimeField',
  props: {
    defaultValue: { type: String, default: '09:00' },
    includeSeconds: { type: Boolean, default: false },
    direction: { type: String as PropType<'ltr' | 'rtl'>, default: 'ltr' },
    disabled: { type: Boolean, default: false },
    ariaLabel: { type: String, default: 'Time' },
  },
  emits: ['valueChange'],
  setup(props, { emit }) {
    const { snapshot, send } = useMachine(createTimeFieldMachine, () => ({
      defaultValue: props.defaultValue,
      includeSeconds: props.includeSeconds,
      direction: props.direction,
      disabled: props.disabled,
      onValueChange: (val: string) => emit('valueChange', val),
    }));

    const segValue = (seg: TimeSegment) =>
      seg === 'hour' ? snapshot.value.hour : seg === 'minute' ? snapshot.value.minute : snapshot.value.second;

    return () =>
      h(
        'div',
        {
          role: 'group',
          'aria-label': props.ariaLabel,
          'data-scope': 'time-field',
          'data-part': 'root',
          'data-value': snapshot.value.value,
          style: { display: 'inline-flex', alignItems: 'center', gap: '2px', fontVariantNumeric: 'tabular-nums' },
        },
        snapshot.value.segments.flatMap((seg, idx) => {
          const nodes = [];
          if (idx > 0) nodes.push(h('span', { 'aria-hidden': 'true' }, ':'));
          nodes.push(
            h(
              'span',
              {
                key: seg,
                role: 'spinbutton',
                'data-part': 'segment',
                'data-segment': seg,
                tabindex: snapshot.value.disabled ? -1 : snapshot.value.activeSegment === seg ? 0 : -1,
                'aria-label': seg,
                'aria-valuemin': 0,
                'aria-valuemax': seg === 'hour' ? 23 : 59,
                'aria-valuenow': segValue(seg),
                onFocus: () => send({ type: 'FOCUS_SEGMENT', segment: seg }),
                onKeydown: (e: KeyboardEvent) => {
                  if (isImeComposing(e)) return;
                  if (
                    e.key === 'ArrowLeft' ||
                    e.key === 'ArrowRight' ||
                    e.key === 'ArrowUp' ||
                    e.key === 'ArrowDown' ||
                    e.key === 'Home' ||
                    e.key === 'End' ||
                    /^\d$/.test(e.key)
                  ) {
                    e.preventDefault();
                    send({ type: 'KEY', key: e.key });
                  }
                },
              },
              pad2(segValue(seg))
            )
          );
          return nodes;
        })
      );
  },
});
