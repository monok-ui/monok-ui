import * as React from 'react';
import { Pressable, StyleSheet, Text, View, useColorScheme } from 'react-native';
import Play from 'lucide-react-native/icons/play';
// monok-graphic: equalizer bars and row gradient surfaces for TrackList
import Svg, { Defs, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { formatMediaTime } from '../shared/audio.js';
import { DEFAULT_TRACK_LIST_LABELS, type TrackListLabels } from '../shared/labels.js';
import { getTrackListPalette, type TrackListMode, type TrackListTone } from '../shared/theme.js';

export type { TrackListLabels, TrackListMode, TrackListTone };

export interface Track {
  /** Identifies the track. */
  id: string;
  /** Title of the track. */
  title: string;
  /** Second line, such as the artist. */
  artist: string;
  /** Length in seconds. */
  duration: number;
  /** Cover artwork element. */
  cover?: React.ReactNode;
}

export interface TrackListProps {
  /** Tracks in order. */
  tracks: readonly Track[];
  /** Id of the current track. */
  currentId?: string;
  /** Whether the current track is playing. */
  playing?: boolean;
  /** Called with the id of the pressed track. */
  onTrackPress: (id: string) => void;
  /** Texts for screen readers in other languages: `play` and `pause`. */
  labels?: Partial<TrackListLabels>;
  /** Accessible label for the list. */
  accessibilityLabel?: string;
  /** Fixes light or dark mode. Follows the system color scheme when left out. */
  mode?: TrackListMode;
  /** Preset color of the glow and current mark. Defaults to `azure`. */
  tone?: TrackListTone;
  /** Gap between rows in dp. Defaults to 8. */
  gap?: number;
  /** Test identifier. */
  testID?: string;
}

/** Tracks to choose from for React Native. */
export function TrackList({
  tracks,
  currentId,
  playing = false,
  onTrackPress,
  labels,
  accessibilityLabel,
  mode,
  tone = 'azure',
  gap = 8,
  testID,
}: TrackListProps): React.ReactElement {
  const systemScheme = useColorScheme();
  const resolvedMode: TrackListMode = mode ?? (systemScheme === 'dark' ? 'dark' : 'light');
  const palette = getTrackListPalette(resolvedMode, tone);
  const text = { ...DEFAULT_TRACK_LIST_LABELS, ...labels };
  const gradId = React.useId().replace(/[^a-zA-Z0-9_-]/g, '');

  return (
    <View testID={testID} accessibilityRole="list" accessibilityLabel={accessibilityLabel} style={[styles.root, { gap }]}>
      {tracks.map((track) => {
        const current = track.id === currentId;
        const actionLabel = current && playing ? text.pause : text.play;
        return (
          <View key={track.id} accessibilityRole="listitem">
            <Pressable
              onPress={() => onTrackPress(track.id)}
              accessibilityRole="button"
              accessibilityLabel={`${track.title} ${track.artist} ${formatMediaTime(track.duration)} ${actionLabel}`}
              {...(current ? { 'aria-current': 'true' } : {})}
              style={[
                styles.row,
                {
                  borderColor: palette.rimBottom,
                  backgroundColor: palette.surfaceBottom,
                },
              ]}
            >
              <View style={StyleSheet.absoluteFill} pointerEvents="none">
                {/* monok-graphic: row surface gradient and active bottom glow */}
                <Svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
                  <Defs>
                    <LinearGradient id={`row-bg-${gradId}`} x1="0" y1="0" x2="0" y2="1">
                      <Stop offset="0" stopColor={palette.surfaceTop} stopOpacity="1" />
                      <Stop offset="1" stopColor={palette.surfaceBottom} stopOpacity="1" />
                    </LinearGradient>
                    <RadialGradient id={`row-glow-${gradId}`} cx="50%" cy="130%" r="80%">
                      <Stop offset="0" stopColor={palette.glow} stopOpacity="0.35" />
                      <Stop offset="1" stopColor={palette.glow} stopOpacity="0" />
                    </RadialGradient>
                  </Defs>
                  <Rect x="0" y="0" width="100" height="100" fill={`url(#row-bg-${gradId})`} />
                  {current ? <Rect x="0" y="0" width="100" height="100" fill={`url(#row-glow-${gradId})`} /> : null}
                </Svg>
              </View>
              {track.cover ? (
                <View style={[styles.cover, { backgroundColor: palette.well }]}>{track.cover}</View>
              ) : null}
              <View style={styles.text}>
                <Text numberOfLines={1} style={[styles.title, { color: palette.fgPrimary }]}>
                  {track.title}{' '}
                </Text>
                <Text numberOfLines={1} style={[styles.artist, { color: palette.fgSecondary }]}>
                  {track.artist}{' '}
                </Text>
              </View>
              <Text style={[styles.time, { color: palette.fgSecondary }]}>{formatMediaTime(track.duration)}</Text>
              <View style={styles.mark}>
                {current ? (
                  // monok-graphic: equalizer bars mark for the current track
                  <Svg width={20} height={20} viewBox="0 0 20 20">
                    <Path
                      d="M2 8v4M6 5v10M10 2v16M14 5v10M18 8v4"
                      fill="none"
                      stroke={palette.accent}
                      strokeWidth={2}
                      strokeLinecap="round"
                    />
                  </Svg>
                ) : (
                  <Play size={20} color={palette.fgPrimary} fill={palette.fgPrimary} stroke="none" />
                )}
              </View>
            </Pressable>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    width: '100%',
    maxWidth: 480,
  },
  row: {
    position: 'relative',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    minHeight: 72,
    paddingVertical: 9,
    paddingStart: 9,
    paddingEnd: 20,
    borderWidth: 1,
    borderRadius: 20,
    overflow: 'hidden',
  },
  cover: {
    width: 52,
    height: 52,
    borderRadius: 12,
    overflow: 'hidden',
    flexShrink: 0,
  },
  text: {
    flex: 1,
    minWidth: 0,
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
  },
  artist: {
    fontSize: 13,
  },
  time: {
    fontSize: 13,
    fontVariant: ['tabular-nums'],
  },
  mark: {
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
});
