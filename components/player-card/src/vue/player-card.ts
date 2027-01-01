import { defineComponent, h, mergeProps, type PropType } from 'vue';
import { Pause, Play, SkipBack, SkipForward } from '@lucide/vue';
import { formatMediaTime } from '../shared/audio.js';
import { DEFAULT_PLAYER_CARD_LABELS, type PlayerCardLabels } from '../shared/labels.js';
import type { PlayerCardMode, PlayerCardTone } from '../shared/theme.js';
import { WaveformPart } from './waveform-part.js';

export type { PlayerCardLabels, PlayerCardMode, PlayerCardTone };

/**
 * Fits the width it gets: a cover with a play button, a player below its cover, or a player beside it.
 * @slot cover - Cover artwork image.
 */
export const PlayerCard = defineComponent({
  name: 'PlayerCard',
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
    /** Bar heights from 0 to 1. */
    peaks: { type: Array as PropType<readonly number[]>, required: true },
    /** Shows the button for the previous track when true. */
    showPrevious: { type: Boolean, default: false },
    /** Shows the button for the next track when true. */
    showNext: { type: Boolean, default: false },
    /** Texts for other languages: `nowPlaying`, `play`, `pause`, `previous`, `next` and `seek`. */
    labels: { type: Object as PropType<Partial<PlayerCardLabels>>, default: undefined },
    /** What screen readers say for the position, for other languages. */
    formatValueText: {
      type: Function as PropType<(value: number, duration: number) => string>,
      default: undefined,
    },
    /** Fixes light or dark mode. Follows the system color scheme when left out. */
    mode: { type: String as PropType<PlayerCardMode>, default: undefined },
    /** Preset color of the accent and hover glow. Defaults to `azure`. */
    tone: { type: String as PropType<PlayerCardTone>, default: 'azure' },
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
      const { class: cls, ...rest } = attrs;
      const text = { ...DEFAULT_PLAYER_CARD_LABELS, ...props.labels };
      const hasPrev = props.showPrevious || Boolean(attrs.onPrevious);
      const hasNext = props.showNext || Boolean(attrs.onNext);
      const coverContent = slots.cover ? slots.cover() : props.cover ? h('img', { src: props.cover, alt: '' }) : null;

      return h(
        'section',
        mergeProps(
          {
            'aria-label': props.title,
            class: ['mk-player-card', cls],
            'data-mode': props.mode,
            'data-tone': props.tone,
          },
          rest
        ),
        [
          h('div', { class: 'mk-player-card-frame' }, [
            h('div', { class: 'mk-player-card-panel' }, [
              h('div', { class: 'mk-player-card-cover' }, coverContent ? [coverContent] : []),
              h('div', { class: 'mk-player-card-body' }, [
                h('div', { class: 'mk-player-card-text' }, [
                  h('p', { class: 'mk-player-card-eyebrow' }, text.nowPlaying),
                  h('p', { class: 'mk-player-card-title' }, props.title),
                  props.subtitle ? h('p', { class: 'mk-player-card-subtitle' }, props.subtitle) : null,
                ]),
                h('div', { class: 'mk-player-card-seek' }, [
                  h(WaveformPart, {
                    peaks: props.peaks,
                    value: props.position,
                    duration: props.duration,
                    ariaLabel: text.seek,
                    formatValueText: props.formatValueText,
                    onSeek: (seconds: number) => emit('seek', seconds),
                  }),
                  h('div', { class: 'mk-player-card-times', dir: 'ltr', 'aria-hidden': 'true' }, [
                    h('span', formatMediaTime(props.position)),
                    h('span', formatMediaTime(props.duration)),
                  ]),
                ]),
                h('div', { class: 'mk-player-card-controls', dir: 'ltr' }, [
                  hasPrev
                    ? h(
                        'button',
                        {
                          type: 'button',
                          class: 'mk-player-card-skip',
                          'aria-label': text.previous,
                          onClick: () => emit('previous'),
                        },
                        [h(SkipBack, { size: 20, fill: 'currentColor', stroke: 'currentColor', 'stroke-width': 2, 'aria-hidden': 'true' })]
                      )
                    : null,
                  h(
                    'button',
                    {
                      type: 'button',
                      class: 'mk-player-card-play',
                      'aria-label': props.playing ? text.pause : text.play,
                      onClick: () => emit('update:playing', !props.playing),
                    },
                    [
                      h(props.playing ? Pause : Play, {
                        size: 20,
                        fill: 'currentColor',
                        stroke: 'none',
                        'aria-hidden': 'true',
                      }),
                    ]
                  ),
                  hasNext
                    ? h(
                        'button',
                        {
                          type: 'button',
                          class: 'mk-player-card-skip',
                          'aria-label': text.next,
                          onClick: () => emit('next'),
                        },
                        [h(SkipForward, { size: 20, fill: 'currentColor', stroke: 'currentColor', 'stroke-width': 2, 'aria-hidden': 'true' })]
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
