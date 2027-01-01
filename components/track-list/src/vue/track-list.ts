import { defineComponent, h, mergeProps, type PropType } from 'vue';
import { Play } from '@lucide/vue';
import { formatMediaTime } from '../shared/audio.js';
import { DEFAULT_TRACK_LIST_LABELS, type TrackListLabels } from '../shared/labels.js';
import type { TrackListMode, TrackListTone } from '../shared/theme.js';

export type { TrackListLabels, TrackListMode, TrackListTone };

/** A track item for `TrackList`. */
export interface Track {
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

/**
 * Tracks to choose from, with moving bars on the one that plays.
 * @slot cover - Custom cover element for each track, receiving `{ track }`.
 */
export const TrackList = defineComponent({
  name: 'TrackList',
  inheritAttrs: false,
  props: {
    /** Tracks in order. */
    tracks: { type: Array as PropType<readonly Track[]>, required: true },
    /** Id of the current track. */
    currentId: { type: String, default: undefined },
    /** Whether the current track is playing. */
    playing: { type: Boolean, default: false },
    /** Texts for screen readers in other languages: `play` and `pause`. */
    labels: { type: Object as PropType<Partial<TrackListLabels>>, default: undefined },
    /** Fixes light or dark mode. Follows the system color scheme when left out. */
    mode: { type: String as PropType<TrackListMode>, default: undefined },
    /** Preset color of the glow and current mark. Defaults to `azure`. */
    tone: { type: String as PropType<TrackListTone>, default: 'azure' },
  },
  emits: {
    /** Emitted with the id of the pressed track. For the current one, play or pause it. */
    trackPress: (id: string) => typeof id === 'string',
  },
  setup(props, { attrs, emit, slots }) {
    return () => {
      const { class: cls, ...rest } = attrs;
      const text = { ...DEFAULT_TRACK_LIST_LABELS, ...props.labels };
      return h(
        'ul',
        mergeProps(
          {
            role: 'list',
            class: ['mk-track-list', cls],
            'data-mode': props.mode,
            'data-tone': props.tone,
          },
          rest
        ),
        props.tracks.map((track) => {
          const current = track.id === props.currentId;
          const coverNode = slots.cover
            ? slots.cover({ track })
            : track.cover
              ? h('img', { src: track.cover, alt: '' })
              : null;
          return h('li', { key: track.id, class: 'mk-track-list-item' }, [
            h(
              'button',
              {
                type: 'button',
                class: 'mk-track-list-row',
                'aria-current': current ? 'true' : undefined,
                onClick: () => emit('trackPress', track.id),
              },
              [
                h('span', { class: 'mk-track-list-hidden' }, `${current && props.playing ? text.pause : text.play} `),
                coverNode ? h('span', { class: 'mk-track-list-cover' }, [coverNode]) : null,
                h('span', { class: 'mk-track-list-text' }, [
                  h('span', { class: 'mk-track-list-title' }, `${track.title} `),
                  h('span', { class: 'mk-track-list-artist' }, `${track.artist} `),
                ]),
                h('span', { class: 'mk-track-list-time' }, formatMediaTime(track.duration)),
                h(
                  'span',
                  { class: 'mk-track-list-mark', 'data-moving': current && props.playing ? '' : undefined },
                  [
                    current
                      ? // monok-graphic: moving equalizer bars for the current track
                        h(
                          'svg',
                          { class: 'mk-track-list-bars', viewBox: '0 0 20 20', width: '20', height: '20', 'aria-hidden': 'true' },
                          [
                            h('path', { d: 'M2 8v4' }),
                            h('path', { d: 'M6 5v10' }),
                            h('path', { d: 'M10 2v16' }),
                            h('path', { d: 'M14 5v10' }),
                            h('path', { d: 'M18 8v4' }),
                          ]
                        )
                      : h(Play, { size: 20, fill: 'currentColor', stroke: 'none', 'aria-hidden': 'true' }),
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
