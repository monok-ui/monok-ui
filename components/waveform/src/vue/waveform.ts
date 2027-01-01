import { computed, defineComponent, h, mergeProps, ref, type PropType } from 'vue';
import {
  WAVEFORM_KEY_STEPS,
  WAVEFORM_TOUCH_SLOP,
  buildWaveformPath,
  clampMediaValue,
} from '../shared/audio.js';
import { DEFAULT_WAVEFORM_LABEL, defaultFormatWaveformValueText } from '../shared/labels.js';
import type { WaveformMode, WaveformTone } from '../shared/theme.js';

export type { WaveformMode, WaveformTone };

/**
 * A seek bar drawn as the sound itself.
 */
export const Waveform = defineComponent({
  name: 'Waveform',
  inheritAttrs: false,
  props: {
    /** Bar heights from 0 to 1, in order. One bar for every 4 to 5 pixels looks right. */
    peaks: { type: Array as PropType<readonly number[]>, required: true },
    /** Position in seconds. */
    value: { type: Number, required: true },
    /** Length in seconds. While it is unknown the bar cannot be moved. */
    duration: { type: Number, required: true },
    /** Seconds per arrow key. Page Up and Page Down move six times as far. */
    step: { type: Number, default: 5 },
    /** What screen readers say for the position. */
    formatValueText: {
      type: Function as PropType<(value: number, duration: number) => string>,
      default: defaultFormatWaveformValueText,
    },
    /** Blocks seeking. */
    disabled: { type: Boolean, default: false },
    /** Accessible name for the seek bar. */
    ariaLabel: { type: String, default: DEFAULT_WAVEFORM_LABEL },
    /** Fixes light or dark mode. Follows the system color scheme when left out. */
    mode: { type: String as PropType<WaveformMode>, default: undefined },
    /** Preset color of the played bars. Defaults to `azure`. */
    tone: { type: String as PropType<WaveformTone>, default: 'azure' },
  },
  emits: {
    /** Emitted with the new position in seconds, also while dragging. */
    seek: (seconds: number) => typeof seconds === 'number',
  },
  setup(props, { attrs, emit }) {
    const inputRef = ref<HTMLInputElement | null>(null);
    const pressed = ref(false);
    let drag: { pointerId: number; x: number; y: number; from: number; seeking: boolean } | null = null;

    const length = computed(() => (Number.isFinite(props.duration) && props.duration > 0 ? props.duration : 0));
    const position = computed(() => clampMediaValue(props.value, length.value));
    const blocked = computed(() => props.disabled || length.value === 0);
    const bars = computed(() => buildWaveformPath(props.peaks));

    const seekAt = (event: PointerEvent) => {
      if (drag && !drag.seeking) {
        drag.seeking = true;
        pressed.value = true;
        inputRef.value?.focus({ preventScroll: true });
      }
      const el = event.currentTarget as HTMLElement | null;
      if (!el) return;
      const box = el.getBoundingClientRect();
      if (box.width > 0) emit('seek', clampMediaValue((event.clientX - box.left) / box.width, 1) * length.value);
    };

    const drawBars = (kind: 'rest' | 'played') =>
      // monok-graphic: bars of the waveform
      h(
        'svg',
        {
          class: 'mk-waveform-bars',
          'data-kind': kind,
          viewBox: `0 0 ${Math.max(props.peaks.length, 1)} 100`,
          preserveAspectRatio: 'none',
          'aria-hidden': 'true',
        },
        [h('path', { d: bars.value, 'vector-effect': 'non-scaling-stroke' })]
      );

    return () => {
      const { 'aria-label': attrLabel, id, tabindex, style, class: cls, ...rest } = attrs as Record<string, unknown>;
      const pct = length.value ? (position.value / length.value) * 100 : 0;
      const label = (attrLabel as string | undefined) ?? props.ariaLabel;

      return h(
        'div',
        mergeProps(rest, {
          dir: 'ltr',
          class: ['mk-waveform', cls],
          'data-mode': props.mode,
          'data-tone': props.tone,
          'data-disabled': blocked.value ? '' : undefined,
          'data-pressed': pressed.value ? '' : undefined,
          style: [{ '--mk-waveform-played': `${pct}%` }, style as never],
          onMousedown: (event: MouseEvent) => event.preventDefault(),
          onPointerdown: (event: PointerEvent) => {
            if (event.defaultPrevented || blocked.value || event.button !== 0 || !event.isPrimary) return;
            drag = { pointerId: event.pointerId, x: event.clientX, y: event.clientY, from: position.value, seeking: false };
            if (event.pointerType === 'touch') return;
            (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
            seekAt(event);
          },
          onPointermove: (event: PointerEvent) => {
            if (drag?.pointerId !== event.pointerId) return;
            if (blocked.value || event.buttons === 0) {
              drag = null;
              return;
            }
            if (!drag.seeking) {
              const sideways = Math.abs(event.clientX - drag.x);
              const upOrDown = Math.abs(event.clientY - drag.y);
              if (Math.max(sideways, upOrDown) < WAVEFORM_TOUCH_SLOP) return;
              if (upOrDown >= sideways) {
                drag = null;
                return;
              }
            }
            seekAt(event);
          },
          onPointerup: (event: PointerEvent) => {
            if (drag?.pointerId !== event.pointerId) return;
            if (!blocked.value && !drag.seeking) seekAt(event);
            drag = null;
          },
          onPointercancel: (event: PointerEvent) => {
            const start = drag;
            if (start?.pointerId !== event.pointerId) return;
            drag = null;
            if (start.seeking && !blocked.value) emit('seek', clampMediaValue(start.from, length.value));
          },
          onBlur: () => {
            pressed.value = false;
          },
          onKeydown: (event: KeyboardEvent) => {
            pressed.value = false;
            if (event.defaultPrevented) return;
            const steps = WAVEFORM_KEY_STEPS[event.key];
            if (steps === undefined || blocked.value) return;
            event.preventDefault();
            emit('seek', clampMediaValue(position.value + steps * props.step, length.value));
          },
        }),
        [
          drawBars('rest'),
          drawBars('played'),
          h('input', {
            ref: inputRef,
            class: 'mk-waveform-input',
            type: 'range',
            id: id as string | undefined,
            tabindex: tabindex as number | string | undefined,
            min: 0,
            max: length.value,
            step: 'any',
            value: position.value,
            disabled: blocked.value,
            'aria-label': label,
            'aria-valuetext': props.formatValueText(position.value, length.value),
            onInput: (event: Event) =>
              emit('seek', clampMediaValue(Number((event.target as HTMLInputElement).value), length.value)),
          }),
          h('span', { class: 'mk-waveform-ring', 'aria-hidden': 'true' }),
        ]
      );
    };
  },
});
