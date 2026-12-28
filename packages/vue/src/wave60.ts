import { defineComponent, h } from 'vue';

export const MkQueueStatusPill = defineComponent({
  name: 'MkQueueStatusPill',
  props: {
    completedCount: { type: Number, required: true },
    totalCount: { type: Number, required: true },
    failedCount: { type: Number, default: 0 },
  },
  setup(props) {
    return () =>
      h(
        'span',
        {
          'data-scope': 'queue-status',
          'data-part': 'root',
          'data-has-failures': props.failedCount > 0 ? 'true' : 'false',
          role: 'status',
        },
        `${props.completedCount}/${props.totalCount} done${props.failedCount > 0 ? ` · ${props.failedCount} failed` : ''}`
      );
  },
});
