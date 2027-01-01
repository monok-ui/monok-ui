import * as React from 'react';
import { Pressable, StyleSheet, Text, View, useColorScheme } from 'react-native';
import Pause from 'lucide-react-native/icons/pause';
import Play from 'lucide-react-native/icons/play';
import SkipBack from 'lucide-react-native/icons/skip-back';
import SkipForward from 'lucide-react-native/icons/skip-forward';
// monok-graphic: panel and play button vertical surface gradients for PlayerCard
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { formatMediaTime } from '../shared/audio.js';
import { DEFAULT_PLAYER_CARD_LABELS, type PlayerCardLabels } from '../shared/labels.js';
import { getPlayerCardPalette, type PlayerCardMode, type PlayerCardTone } from '../shared/theme.js';
import { WaveformPart } from './waveform-part.js';

export type { PlayerCardLabels, PlayerCardMode, PlayerCardTone };

export interface PlayerCardProps {
  /** Title of the track. */
  title: string;
  /** Second line, such as artist and album. */
  subtitle?: string;
  /** Cover artwork element. */
  cover: React.ReactNode;
  /** Whether the track plays now. */
  playing: boolean;
  /** Called when play or pause is pressed. */
  onPlayingChange: (playing: boolean) => void;
  /** Position in seconds. */
  position: number;
  /** Length in seconds. */
  duration: number;
  /** Called with the new position in seconds. */
  onSeek: (seconds: number) => void;
  /** Bar heights from 0 to 1. */
  peaks: readonly number[];
  /** Shows the button for the previous track. */
  onPrevious?: () => void;
  /** Shows the button for the next track. */
  onNext?: () => void;
  /** Texts for other languages. */
  labels?: Partial<PlayerCardLabels>;
  /** What screen readers say for the position. */
  formatValueText?: (value: number, duration: number) => string;
  /** Fixes light or dark mode. Follows the system color scheme when left out. */
  mode?: PlayerCardMode;
  /** Preset color of the accent. Defaults to `azure`. */
  tone?: PlayerCardTone;
  /** Test identifier. */
  testID?: string;
}

interface LayoutEvent {
  nativeEvent: { layout: { width: number } };
}

/**
 * Fits the width it gets via `onLayout`: overlay below 260dp, stacked below 480dp, side-by-side at 480dp+.
 */
export function PlayerCard({
  title,
  subtitle,
  cover,
  playing,
  onPlayingChange,
  position,
  duration,
  onSeek,
  peaks,
  onPrevious,
  onNext,
  labels,
  formatValueText,
  mode,
  tone = 'azure',
  testID,
}: PlayerCardProps): React.ReactElement {
  const systemScheme = useColorScheme();
  const resolvedMode: PlayerCardMode = mode ?? (systemScheme === 'dark' ? 'dark' : 'light');
  const palette = getPlayerCardPalette(resolvedMode, tone);
  const text = { ...DEFAULT_PLAYER_CARD_LABELS, ...labels };
  const [width, setWidth] = React.useState(360);
  const gradId = React.useId().replace(/[^a-zA-Z0-9_-]/g, '');

  const layout = width < 260 ? 'overlay' : width >= 480 ? 'beside' : 'stacked';
  const playIconColor = layout === 'overlay' ? '#111114' : palette.actionForeground;

  return (
    <View
      testID={testID}
      accessibilityLabel={title}
      onLayout={(event: LayoutEvent) => setWidth(event.nativeEvent.layout.width)}
      style={styles.root}
    >
      <View
        style={[
          styles.panel,
          {
            borderColor: palette.rimBottom,
            backgroundColor: palette.surfaceBottom,
            padding: layout === 'overlay' ? 8 : 12,
            borderRadius: layout === 'overlay' ? 24 : 28,
            flexDirection: layout === 'beside' ? 'row' : 'column',
            gap: layout === 'beside' ? 16 : 20,
          },
        ]}
      >
        <View style={StyleSheet.absoluteFill} pointerEvents="none">
          {/* monok-graphic: panel vertical surface gradient */}
          <Svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
            <Defs>
              <LinearGradient id={`panel-bg-${gradId}`} x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor={palette.surfaceTop} stopOpacity="1" />
                <Stop offset="1" stopColor={palette.surfaceBottom} stopOpacity="1" />
              </LinearGradient>
            </Defs>
            <Rect x="0" y="0" width="100" height="100" fill={`url(#panel-bg-${gradId})`} />
          </Svg>
        </View>

        <View
          style={[
            styles.cover,
            { backgroundColor: palette.well },
            layout === 'beside' ? styles.coverBeside : styles.coverFull,
          ]}
        >
          {cover}
        </View>

        <View
          style={[
            layout === 'overlay'
              ? styles.bodyOverlay
              : layout === 'beside'
                ? styles.bodyBeside
                : styles.bodyStacked,
          ]}
        >
          {layout === 'overlay' ? (
            <View style={StyleSheet.absoluteFill} pointerEvents="none">
              {/* monok-graphic: dark scrim gradient behind overlay title */}
              <Svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
                <Defs>
                  <LinearGradient id={`scrim-${gradId}`} x1="0" y1="0" x2="0" y2="1">
                    <Stop offset="0" stopColor="#0C0B0E" stopOpacity="0" />
                    <Stop offset="0.45" stopColor="#0C0B0E" stopOpacity="0.8" />
                    <Stop offset="1" stopColor="#0C0B0E" stopOpacity="0.8" />
                  </LinearGradient>
                </Defs>
                <Rect x="0" y="0" width="100" height="100" fill={`url(#scrim-${gradId})`} />
              </Svg>
            </View>
          ) : null}

          <View style={layout === 'overlay' ? styles.textOverlay : styles.text}>
            {layout !== 'overlay' ? (
              <Text numberOfLines={1} style={[styles.eyebrow, { color: palette.fgSecondary }]}>
                {text.nowPlaying.toUpperCase()}
              </Text>
            ) : null}
            <Text
              numberOfLines={1}
              style={[
                layout === 'overlay' ? styles.titleOverlay : styles.title,
                { color: layout === 'overlay' ? '#FFFFFF' : palette.fgPrimary },
              ]}
            >
              {title}
            </Text>
            {subtitle ? (
              <Text
                numberOfLines={1}
                style={[
                  layout === 'overlay' ? styles.subtitleOverlay : styles.subtitle,
                  { color: layout === 'overlay' ? '#E2E2E8' : palette.fgSecondary },
                ]}
              >
                {subtitle}
              </Text>
            ) : null}
          </View>

          {layout !== 'overlay' ? (
            <View>
              <WaveformPart
                peaks={peaks}
                value={position}
                duration={duration}
                onSeek={onSeek}
                formatValueText={formatValueText}
                label={text.seek}
                palette={palette}
              />
              <View style={styles.times}>
                <Text style={[styles.timeText, { color: palette.fgSecondary }]}>
                  {formatMediaTime(position)}
                </Text>
                <Text style={[styles.timeText, { color: palette.fgSecondary }]}>
                  {formatMediaTime(duration)}
                </Text>
              </View>
            </View>
          ) : null}

          <View style={styles.controls}>
            {layout !== 'overlay' && onPrevious ? (
              <Pressable
                onPress={onPrevious}
                accessibilityRole="button"
                accessibilityLabel={text.previous}
                style={styles.skipButton}
              >
                <SkipBack size={20} color={palette.fgPrimary} fill={palette.fgPrimary} stroke={palette.fgPrimary} strokeWidth={2} />
              </Pressable>
            ) : null}
            <Pressable
              onPress={() => onPlayingChange(!playing)}
              accessibilityRole="button"
              accessibilityLabel={playing ? text.pause : text.play}
              style={[
                styles.playButton,
                layout === 'overlay'
                  ? { width: 40, height: 40, backgroundColor: '#FFFFFF' }
                  : { width: 52, height: 52, backgroundColor: palette.actionBottom },
              ]}
            >
              {layout !== 'overlay' ? (
                <View style={StyleSheet.absoluteFill} pointerEvents="none">
                  {/* monok-graphic: play button vertical surface gradient */}
                  <Svg width="100%" height="100%" viewBox="0 0 52 52">
                    <Defs>
                      <LinearGradient id={`play-bg-${gradId}`} x1="0" y1="0" x2="0" y2="1">
                        <Stop offset="0" stopColor={palette.actionTop} stopOpacity="1" />
                        <Stop offset="1" stopColor={palette.actionBottom} stopOpacity="1" />
                      </LinearGradient>
                    </Defs>
                    <Rect x="0" y="0" width="52" height="52" rx="26" fill={`url(#play-bg-${gradId})`} />
                  </Svg>
                </View>
              ) : null}
              {playing ? (
                <Pause size={20} color={playIconColor} fill={playIconColor} stroke="none" />
              ) : (
                <Play size={20} color={playIconColor} fill={playIconColor} stroke="none" />
              )}
            </Pressable>
            {layout !== 'overlay' && onNext ? (
              <Pressable
                onPress={onNext}
                accessibilityRole="button"
                accessibilityLabel={text.next}
                style={styles.skipButton}
              >
                <SkipForward size={20} color={palette.fgPrimary} fill={palette.fgPrimary} stroke={palette.fgPrimary} strokeWidth={2} />
              </Pressable>
            ) : null}
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    width: '100%',
    maxWidth: 600,
  },
  panel: {
    position: 'relative',
    borderWidth: 1,
    overflow: 'hidden',
  },
  cover: {
    aspectRatio: 1,
    borderRadius: 17,
    overflow: 'hidden',
  },
  coverFull: {
    width: '100%',
  },
  coverBeside: {
    width: '46%',
    flexShrink: 0,
  },
  bodyStacked: {
    gap: 16,
    paddingHorizontal: 12,
    paddingBottom: 12,
  },
  bodyBeside: {
    flex: 1,
    minWidth: 0,
    justifyContent: 'center',
    gap: 16,
    paddingVertical: 4,
    paddingStart: 12,
    paddingEnd: 16,
  },
  bodyOverlay: {
    position: 'absolute',
    left: 8,
    right: 8,
    bottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingTop: 28,
    paddingBottom: 10,
    paddingStart: 12,
    paddingEnd: 10,
    borderBottomLeftRadius: 17,
    borderBottomRightRadius: 17,
    overflow: 'hidden',
  },
  text: {
    minWidth: 0,
  },
  textOverlay: {
    flex: 1,
    minWidth: 0,
  },
  eyebrow: {
    marginBottom: 8,
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.44,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    letterSpacing: -0.56,
    lineHeight: 33.6,
  },
  titleOverlay: {
    fontSize: 16,
    fontWeight: '700',
  },
  subtitle: {
    marginTop: 4,
    fontSize: 14,
  },
  subtitleOverlay: {
    fontSize: 12,
  },
  times: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 6,
    direction: 'ltr',
  },
  timeText: {
    fontSize: 12,
    fontVariant: ['tabular-nums'],
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    direction: 'ltr',
  },
  skipButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playButton: {
    position: 'relative',
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
});
