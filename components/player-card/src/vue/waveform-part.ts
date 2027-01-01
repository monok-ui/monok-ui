import { computed, defineComponent, h, ref, type PropType } from 'vue';
import {
  WAVEFORM_KEY_STEPS,
  WAVEFORM_TOUCH_SLOP,
  buildWaveformPath,
  clampMediaValue,
} from '../shared/audio.js';
import { DEFAULT_PLAYER_CARD_LABELS, defaultFormatPlayerCardValueText } from '../shared/labels.js';

/** Embedded waveform seek bar owned by PlayerCard (no cross-work import). */
export const WaveformPart = defineComponent({
  name: 'PlayerCardWaveformPart',
  props: {
    peaks: { type: Array as PropType<readonly number[]>, required: true },
    value: { type: Number, required: true },
    duration: { type: Number, required: true },
    formatValueText: {
      type: Function as PropType<(value: number, duration: number) => string>,
      default: defaultFormatPlayerCardValueText,
    },
    ariaLabel: { type: String, default: DEFAULT_PLAYER_CARD_LABELS.seek },
  },
  emits: {
    seek: (seconds: number) => typeof seconds === 'number',
  },
  setup(props, { emit }) {
    const inputRef = ref<HTMLInputElement | null>(null);
    const pressed = ref(false);
    let drag: { pointerId: number; x: number; y: number; from: number; seeking: boolean } | null = null;

    const length = computed(() => (Number.isFinite(props.duration) && props.duration > 0 ? props.duration : 0));
    const position = computed(() => clampMediaValue(props.value, length.value));
    const blocked = computed(() => length.value === 0);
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
      // monok-graphic: bars of the embedded waveform
      h(
        'svg',
        {
          class: 'mk-player-card-waveform-bars',
          'data-kind': kind,
          viewBox: `0 0 ${Math.max(props.peaks.length, 1)} 100`,
          preserveAspectRatio: 'none',
          'aria-hidden': 'true',
        },
        [h('path', { d: bars.value, 'vector-effect': 'non-scaling-stroke' })]
      );

    return () => {
      const pct = length.value ? (position.value / length.value) * 100 : 0;
      return h(
        'div',
        {
          dir: 'ltr',
          class: 'mk-player-card-waveform',
          'data-disabled': blocked.value ? '' : undefined,
          'data-pressed': pressed.value ? '' : undefined,
          style: { '--mk-player-card-waveform-played': `${pct}%` },
          onMousedown: (event: MouseEvent) => event.preventDefault(),
          onPointerdown: (event: PointerEvent) => {
            if (blocked.value || event.button !== 0 || !event.isPrimary) return;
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
            const steps = WAVEFORM_KEY_STEPS[event.key];
            if (steps === undefined || blocked.value) return;
            event.preventDefault();
            emit('seek', clampMediaValue(position.value + steps * 5, length.value));
          },
        },
        [
          drawBars('rest'),
          drawBars('played'),
          h('input', {
            ref: inputRef,
            class: 'mk-player-card-waveform-input',
            type: 'range',
            min: 0,
            max: length.value,
            step: 'any',
            value: position.value,
            disabled: blocked.value,
            'aria-label': props.ariaLabel,
            'aria-valuetext': props.formatValueText(position.value, length.value),
            onInput: (event: Event) =>
              emit('seek', clampMediaValue(Number((event.target as HTMLInputElement).value), length.value)),
          }),
          h('span', { class: 'mk-player-card-waveform-ring', 'aria-hidden': 'true' }),
        ]
      );
    };
  },
});
