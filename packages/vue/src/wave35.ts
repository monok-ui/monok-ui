import { defineComponent, h, type PropType } from 'vue';
import {
  computeProgressCircle,
  createDropZoneMachine,
  type DropZoneFileMeta,
} from '@monok-ui/core';
import { useMachine } from './use-machine.js';

export const MkDropZone = defineComponent({
  name: 'MkDropZone',
  props: {
    accept: { type: Array as PropType<string[]>, default: () => [] },
    maxFileSizeBytes: { type: Number, default: undefined },
    multiple: { type: Boolean, default: true },
    disabled: { type: Boolean, default: false },
    ariaLabel: { type: String, default: 'File drop zone' },
  },
  emits: ['dropAccepted', 'dropRejected'],
  setup(props, { emit, slots }) {
    const { snapshot, send } = useMachine(createDropZoneMachine, () => ({
      accept: props.accept,
      maxFileSizeBytes: props.maxFileSizeBytes,
      multiple: props.multiple,
      disabled: props.disabled,
      onDropAccepted: (files: DropZoneFileMeta[]) => emit('dropAccepted', files),
      onDropRejected: (rejected: unknown) => emit('dropRejected', rejected),
    }));

    return () =>
      h(
        'div',
        {
          role: 'region',
          'aria-label': props.ariaLabel,
          'data-scope': 'drop-zone',
          'data-part': 'root',
          'data-dragging': snapshot.value.isDragging ? 'true' : undefined,
          'data-disabled': snapshot.value.disabled ? 'true' : undefined,
          onDragenter: (e: DragEvent) => {
            e.preventDefault();
            send({ type: 'DRAG_ENTER' });
          },
          onDragover: (e: DragEvent) => {
            e.preventDefault();
          },
          onDragleave: (e: DragEvent) => {
            e.preventDefault();
            send({ type: 'DRAG_LEAVE' });
          },
          onDrop: (e: DragEvent) => {
            e.preventDefault();
            const files = Array.from(e.dataTransfer?.files ?? []).map((f) => ({
              name: f.name,
              type: f.type,
              size: f.size,
            }));
            send({ type: 'DROP', files });
          },
        },
        slots.default?.()
      );
  },
});

export const MkProgressCircle = defineComponent({
  name: 'MkProgressCircle',
  props: {
    value: { type: Number as PropType<number | null>, default: null },
    min: { type: Number, default: 0 },
    max: { type: Number, default: 100 },
    sizePx: { type: Number, default: 40 },
    strokeWidthPx: { type: Number, default: 4 },
    ariaLabel: { type: String, default: 'Progress' },
  },
  setup(props) {
    return () => {
      const g = computeProgressCircle({
        value: props.value,
        min: props.min,
        max: props.max,
        sizePx: props.sizePx,
        strokeWidthPx: props.strokeWidthPx,
      });
      const size = Math.max(12, Number.isFinite(props.sizePx) ? props.sizePx : 40);
      const stroke = Math.max(1, Number.isFinite(props.strokeWidthPx) ? props.strokeWidthPx : 4);
      return h(
        'svg',
        {
          role: g.role,
          'aria-label': props.ariaLabel,
          'aria-valuemin': g.min,
          'aria-valuemax': g.max,
          'aria-valuenow': g.valueNow,
          'data-scope': 'progress-circle',
          'data-part': 'root',
          'data-indeterminate': g.indeterminate ? 'true' : undefined,
          width: size,
          height: size,
          viewBox: `0 0 ${size} ${size}`,
        },
        [
          h('circle', {
            'data-part': 'track',
            cx: g.center,
            cy: g.center,
            r: g.radius,
            fill: 'none',
            'stroke-width': stroke,
          }),
          h('circle', {
            'data-part': 'range',
            cx: g.center,
            cy: g.center,
            r: g.radius,
            fill: 'none',
            'stroke-width': stroke,
            'stroke-dasharray': g.circumference,
            'stroke-dashoffset': g.strokeDashoffset,
            'stroke-linecap': 'round',
            transform: `rotate(-90 ${g.center} ${g.center})`,
          }),
        ]
      );
    };
  },
});
