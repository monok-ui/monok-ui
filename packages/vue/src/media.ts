import { computed, defineComponent, h, mergeProps, ref, type PropType } from 'vue';
import {
  DEFAULT_PLAYER_CARD_LABELS,
  DEFAULT_TRACK_LIST_LABELS,
  MEDIA_ICON_PATHS,
  WAVEFORM_KEY_STEPS,
  WAVEFORM_TOUCH_SLOP,
  buildWaveformPath,
  clampMediaValue,
  formatMediaTime,
} from '@monok-ui/dom';

/** A track item for `MkTrackList`. */
export interface VueTrack {
  /** Identifies the track. */
  id: string;
  /** Title of the track. */
  title: string;
  /** Second line, such as the artist. */
  artist: string;
  /** Length in seconds. */
  duration: number;
  /** Image URL for the cover artwork, or provide the `#cover` slot. */
  cover?: string;
}

function renderMediaIcon(path: string) {
  return h('svg', { viewBox: '0 0 24 24', width: '20', height: '20', fill: 'currentColor', 'aria-hidden': 'true' }, [
    h('path', { d: path }),
  ]);
}

/**
 * A seek bar drawn as the sound itself.
 */
export const MkWaveform = defineComponent({
  name: 'MkWaveform',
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
      default: (position: number, length: number) => `${formatMediaTime(position)} of ${formatMediaTime(length)}`,
    },
    /** Blocks seeking. */
    disabled: { type: Boolean, default: false },
    /** Accessible name for the seek bar. */
    ariaLabel: { type: String, default: 'Seek' },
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
      h(
        'svg',
        {
          'data-scope': 'waveform',
          'data-part': 'bars',
          'data-kind': kind,
          viewBox: `0 0 ${Math.max(props.peaks.length, 1)} 100`,
          preserveAspectRatio: 'none',
          'aria-hidden': 'true',
        },
        [h('path', { d: bars.value, 'vector-effect': 'non-scaling-stroke' })]
      );

    return () => {
      const { 'aria-label': attrLabel, id, tabindex, style, ...rest } = attrs as Record<string, unknown>;
      const pct = length.value ? (position.value / length.value) * 100 : 0;
      const label = (attrLabel as string | undefined) ?? props.ariaLabel;

      return h(
        'div',
        mergeProps(rest, {
          dir: 'ltr',
          'data-scope': 'waveform',
          'data-part': 'root',
          'data-disabled': blocked.value ? '' : undefined,
          'data-pressed': pressed.value ? '' : undefined,
          style: [{ '--mk-waveform-played': `${pct}%` }, style as never],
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
            emit('seek', clampMediaValue(position.value + steps * props.step, length.value));
          },
        }),
        [
          drawBars('rest'),
          drawBars('played'),
          h('input', {
            ref: inputRef,
            'data-scope': 'waveform',
            'data-part': 'input',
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
          h('span', { 'data-scope': 'waveform', 'data-part': 'ring', 'aria-hidden': 'true' }),
        ]
      );
    };
  },
});

/**
 * Fits the width it gets: a cover with a play button, a player below its cover, or a player beside it.
 * @slot cover - Cover artwork image.
 */
export const MkPlayerCard = defineComponent({
  name: 'MkPlayerCard',
  inheritAttrs: false,
  props: {
    /** Title of the track. */
    title: { type: String, required: true },
    /** Second line, such as artist and album. */
    subtitle: { type: String, default: undefined },
    /** Image URL for the cover artwork, or use the `#cover` slot. */
    cover: { type: String, default: undefined },
    /** Whether the track plays now. */
    playing: { type: Boolean, required: true },
    /** Position in seconds. */
    position: { type: Number, required: true },
    /** Length in seconds. */
    duration: { type: Number, required: true },
    /** Bar heights from 0 to 1. See `MkWaveform`. */
    peaks: { type: Array as PropType<readonly number[]>, required: true },
    /** Shows the button for the previous track when true. */
    showPrevious: { type: Boolean, default: false },
    /** Shows the button for the next track when true. */
    showNext: { type: Boolean, default: false },
    /** Texts for other languages: `nowPlaying`, `play`, `pause`, `previous`, `next` and `seek`. */
    labels: { type: Object as PropType<Partial<typeof DEFAULT_PLAYER_CARD_LABELS>>, default: undefined },
    /** What screen readers say for the position, for other languages. */
    formatValueText: {
      type: Function as PropType<(value: number, duration: number) => string>,
      default: undefined,
    },
  },
  emits: {
    /** Emitted when play or pause is pressed. */
    'update:playing': (playing: boolean) => typeof playing === 'boolean',
    /** Emitted with the new position in seconds, also while dragging. */
    seek: (seconds: number) => typeof seconds === 'number',
    /** Emitted when the previous track button is pressed. */
    previous: () => true,
    /** Emitted when the next track button is pressed. */
    next: () => true,
  },
  setup(props, { attrs, emit, slots }) {
    return () => {
      const text = { ...DEFAULT_PLAYER_CARD_LABELS, ...props.labels };
      const hasPrev = props.showPrevious || Boolean(attrs.onPrevious);
      const hasNext = props.showNext || Boolean(attrs.onNext);
      const coverContent = slots.cover ? slots.cover() : props.cover ? h('img', { src: props.cover, alt: '' }) : null;

      return h(
        'section',
        mergeProps(attrs, { 'aria-label': props.title, 'data-scope': 'player-card', 'data-part': 'root' }),
        [
          h('div', { 'data-scope': 'player-card', 'data-part': 'frame' }, [
            h('div', { 'data-scope': 'player-card', 'data-part': 'panel' }, [
              h('div', { 'data-scope': 'player-card', 'data-part': 'cover' }, coverContent ? [coverContent] : []),
              h('div', { 'data-scope': 'player-card', 'data-part': 'body' }, [
                h('div', { 'data-scope': 'player-card', 'data-part': 'text' }, [
                  h('p', { 'data-scope': 'player-card', 'data-part': 'eyebrow' }, text.nowPlaying),
                  h('p', { 'data-scope': 'player-card', 'data-part': 'title' }, props.title),
                  props.subtitle ? h('p', { 'data-scope': 'player-card', 'data-part': 'subtitle' }, props.subtitle) : null,
                ]),
                h('div', { 'data-scope': 'player-card', 'data-part': 'seek' }, [
                  h(MkWaveform, {
                    peaks: props.peaks,
                    value: props.position,
                    duration: props.duration,
                    ariaLabel: text.seek,
                    formatValueText: props.formatValueText,
                    onSeek: (seconds: number) => emit('seek', seconds),
                  }),
                  h('div', { 'data-scope': 'player-card', 'data-part': 'times', dir: 'ltr', 'aria-hidden': 'true' }, [
                    h('span', formatMediaTime(props.position)),
                    h('span', formatMediaTime(props.duration)),
                  ]),
                ]),
                h('div', { 'data-scope': 'player-card', 'data-part': 'controls', dir: 'ltr' }, [
                  hasPrev
                    ? h(
                        'button',
                        {
                          type: 'button',
                          'data-scope': 'player-card',
                          'data-part': 'skip',
                          'aria-label': text.previous,
                          onClick: () => emit('previous'),
                        },
                        [renderMediaIcon(MEDIA_ICON_PATHS.previous)]
                      )
                    : null,
                  h(
                    'button',
                    {
                      type: 'button',
                      'data-scope': 'player-card',
                      'data-part': 'play',
                      'aria-label': props.playing ? text.pause : text.play,
                      onClick: () => emit('update:playing', !props.playing),
                    },
                    [renderMediaIcon(props.playing ? MEDIA_ICON_PATHS.pause : MEDIA_ICON_PATHS.play)]
                  ),
                  hasNext
                    ? h(
                        'button',
                        {
                          type: 'button',
                          'data-scope': 'player-card',
                          'data-part': 'skip',
                          'aria-label': text.next,
                          onClick: () => emit('next'),
                        },
                        [renderMediaIcon(MEDIA_ICON_PATHS.next)]
                      )
                    : null,
                ]),
              ]),
            ]),
          ]),
        ]
      );
    };
  },
});

/**
 * Tracks to choose from, with moving bars on the one that plays.
 * @slot cover - Custom cover element for each track, receiving `{ track }`.
 */
export const MkTrackList = defineComponent({
  name: 'MkTrackList',
  inheritAttrs: false,
  props: {
    /** Tracks in order. */
    tracks: { type: Array as PropType<readonly VueTrack[]>, required: true },
    /** Id of the current track. */
    currentId: { type: String, default: undefined },
    /** Whether the current track is playing. */
    playing: { type: Boolean, default: false },
    /** Texts for screen readers in other languages: `play` and `pause`. */
    labels: { type: Object as PropType<Partial<typeof DEFAULT_TRACK_LIST_LABELS>>, default: undefined },
  },
  emits: {
    /** Emitted with the id of the pressed track. For the current one, play or pause it. */
    trackPress: (id: string) => typeof id === 'string',
  },
  setup(props, { attrs, emit, slots }) {
    return () => {
      const text = { ...DEFAULT_TRACK_LIST_LABELS, ...props.labels };
      return h(
        'ul',
        mergeProps(attrs, { role: 'list', 'data-scope': 'track-list', 'data-part': 'root' }),
        props.tracks.map((track) => {
          const current = track.id === props.currentId;
          const coverNode = slots.cover
            ? slots.cover({ track })
            : track.cover
              ? h('img', { src: track.cover, alt: '' })
              : null;
          return h('li', { key: track.id, 'data-scope': 'track-list', 'data-part': 'item' }, [
            h(
              'button',
              {
                type: 'button',
                'data-scope': 'track-list',
                'data-part': 'row',
                'aria-current': current ? 'true' : undefined,
                onClick: () => emit('trackPress', track.id),
              },
              [
                h('span', { 'data-scope': 'track-list', 'data-part': 'hidden' }, `${current && props.playing ? text.pause : text.play} `),
                coverNode ? h('span', { 'data-scope': 'track-list', 'data-part': 'cover' }, [coverNode]) : null,
                h('span', { 'data-scope': 'track-list', 'data-part': 'text' }, [
                  h('span', { 'data-scope': 'track-list', 'data-part': 'title' }, `${track.title} `),
                  h('span', { 'data-scope': 'track-list', 'data-part': 'artist' }, `${track.artist} `),
                ]),
                h('span', { 'data-scope': 'track-list', 'data-part': 'time' }, formatMediaTime(track.duration)),
                h(
                  'span',
                  { 'data-scope': 'track-list', 'data-part': 'mark', 'data-moving': current && props.playing ? '' : undefined },
                  [
                    current
                      ? h(
                          'svg',
                          { 'data-scope': 'track-list', 'data-part': 'bars', viewBox: '0 0 20 20', width: '20', height: '20', 'aria-hidden': 'true' },
                          [
                            h('path', { d: 'M2 8v4' }),
                            h('path', { d: 'M6 5v10' }),
                            h('path', { d: 'M10 2v16' }),
                            h('path', { d: 'M14 5v10' }),
                            h('path', { d: 'M18 8v4' }),
                          ]
                        )
                      : renderMediaIcon(MEDIA_ICON_PATHS.play),
                  ]
                ),
              ]
            ),
          ]);
        })
      );
    };
  },
});

/**
 * An icon button lit in its own color. Pass `aria-pressed` to use it as a toggle.
 * @slot default - The icon, an `svg`.
 */
export const MkGlowTile = defineComponent({
  name: 'MkGlowTile',
  inheritAttrs: false,
  props: {
    /** Name of the action, for screen readers. */
    label: { type: String, required: true },
    /** Color of the light: any CSS color. Follows the preset when left out. */
    glow: { type: String, default: undefined },
    /** Button type attribute. */
    type: { type: String as PropType<'button' | 'submit' | 'reset'>, default: 'button' },
  },
  setup(props, { attrs, slots }) {
    return () => {
      const { style, ...rest } = attrs;
      return h(
        'button',
        mergeProps(rest, {
          type: props.type,
          'aria-label': props.label,
          'data-scope': 'glow-tile',
          'data-part': 'root',
          style: props.glow ? [{ '--mk-glow-tile-light': props.glow }, style as never] : style,
        }),
        slots.default?.()
      );
    };
  },
});
