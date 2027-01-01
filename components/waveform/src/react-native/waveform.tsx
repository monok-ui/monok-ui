import * as React from 'react';
import { PanResponder, StyleSheet, View, useColorScheme } from 'react-native';
// monok-graphic: waveform seek bars rendered via react-native-svg
import Svg, { Path } from 'react-native-svg';
import { WAVEFORM_TOUCH_SLOP, buildWaveformPath, clampMediaValue } from '../shared/audio.js';
import { DEFAULT_WAVEFORM_LABEL, defaultFormatWaveformValueText } from '../shared/labels.js';
import { getWaveformPalette, type WaveformMode, type WaveformTone } from '../shared/theme.js';

export type { WaveformMode, WaveformTone };

export interface WaveformProps {
  /** Bar heights from 0 to 1, in order. */
  peaks: readonly number[];
  /** Position in seconds. */
  value: number;
  /** Length in seconds. While it is unknown the bar cannot be moved. */
  duration: number;
  /** Called with the new position in seconds. */
  onSeek?: (seconds: number) => void;
  /** Seconds per accessibility increment/decrement action. */
  step?: number;
  /** What screen readers say for the position. */
  formatValueText?: (value: number, duration: number) => string;
  /** Blocks seeking. */
  disabled?: boolean;
  /** Accessible name for the seek bar. */
  accessibilityLabel?: string;
  /** Fixes light or dark mode. Follows the system color scheme when left out. */
  mode?: WaveformMode;
  /** Preset color of the played bars. Defaults to `azure`. */
  tone?: WaveformTone;
  /** Height in dp. Defaults to 48. */
  height?: number;
  /** Test identifier. */
  testID?: string;
}

interface LayoutEvent {
  nativeEvent: { layout: { width: number } };
}

interface ResponderEvent {
  nativeEvent: { locationX: number };
}

interface GestureState {
  dx: number;
  dy: number;
}

interface AccessibilityActionEvent {
  nativeEvent: { actionName: string };
}

/** A seek bar drawn as vertical waveform bars for React Native. */
export function Waveform({
  peaks,
  value,
  duration,
  onSeek,
  step = 5,
  formatValueText = defaultFormatWaveformValueText,
  disabled = false,
  accessibilityLabel = DEFAULT_WAVEFORM_LABEL,
  mode,
  tone = 'azure',
  height = 48,
  testID,
}: WaveformProps): React.ReactElement {
  const systemScheme = useColorScheme();
  const resolvedMode: WaveformMode = mode ?? (systemScheme === 'dark' ? 'dark' : 'light');
  const palette = getWaveformPalette(resolvedMode, tone);

  const length = Number.isFinite(duration) && duration > 0 ? duration : 0;
  const position = clampMediaValue(value, length);
  const blocked = disabled || length === 0;
  const playedRatio = length ? position / length : 0;
  const bars = React.useMemo(() => buildWaveformPath(peaks), [peaks]);
  const [width, setWidth] = React.useState(0);
  const stateRef = React.useRef({ width, length, position, blocked, onSeek });
  stateRef.current = { width, length, position, blocked, onSeek };
  const startRef = React.useRef({ x: 0, from: 0, seeking: false });

  const panResponder = React.useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => !stateRef.current.blocked,
        onMoveShouldSetPanResponder: (_event: ResponderEvent, gesture: GestureState) => {
          if (stateRef.current.blocked) return false;
          const sideways = Math.abs(gesture.dx);
          const upOrDown = Math.abs(gesture.dy);
          return sideways >= WAVEFORM_TOUCH_SLOP && sideways > upOrDown;
        },
        onPanResponderGrant: (event: ResponderEvent) => {
          const { width: w, length: len, position: pos, blocked: isBlocked, onSeek: seekCb } = stateRef.current;
          startRef.current = { x: event.nativeEvent.locationX ?? 0, from: pos, seeking: true };
          if (!isBlocked && w > 0) {
            seekCb?.(clampMediaValue(startRef.current.x / w, 1) * len);
          }
        },
        onPanResponderMove: (_event: ResponderEvent, gesture: GestureState) => {
          const { width: w, length: len, blocked: isBlocked, onSeek: seekCb } = stateRef.current;
          if (isBlocked || w <= 0) return;
          seekCb?.(clampMediaValue((startRef.current.x + gesture.dx) / w, 1) * len);
        },
        onPanResponderRelease: () => {
          startRef.current.seeking = false;
        },
        onPanResponderTerminate: () => {
          const { length: len, blocked: isBlocked, onSeek: seekCb } = stateRef.current;
          if (startRef.current.seeking && !isBlocked) {
            seekCb?.(clampMediaValue(startRef.current.from, len));
          }
          startRef.current.seeking = false;
        },
      }),
    []
  );

  const viewBox = `0 0 ${Math.max(peaks.length, 1)} 100`;
  const playedWidth = width > 0 ? width * playedRatio : 0;

  return (
    <View
      testID={testID}
      accessible={true}
      accessibilityRole="adjustable"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled: blocked }}
      accessibilityValue={{
        min: 0,
        max: length,
        now: position,
        text: formatValueText(position, length),
      }}
      accessibilityActions={[
        { name: 'increment' },
        { name: 'decrement' },
      ]}
      onAccessibilityAction={(event: AccessibilityActionEvent) => {
        if (blocked) return;
        if (event.nativeEvent.actionName === 'increment') {
          onSeek?.(clampMediaValue(position + step, length));
        } else if (event.nativeEvent.actionName === 'decrement') {
          onSeek?.(clampMediaValue(position - step, length));
        }
      }}
      onLayout={(event: LayoutEvent) => setWidth(event.nativeEvent.layout.width)}
      style={[styles.root, { height }]}
      {...panResponder.panHandlers}
    >
      {/* monok-graphic: unplayed waveform bars */}
      <Svg
        width="100%"
        height={height}
        viewBox={viewBox}
        preserveAspectRatio="none"
        style={[styles.layer, { opacity: blocked ? 0.35 : 0.78 }]}
        pointerEvents="none"
      >
        <Path
          d={bars}
          fill="none"
          stroke={palette.fgMuted}
          strokeWidth={2.5}
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      </Svg>
      {playedWidth > 0 ? (
        <View style={[styles.clip, { width: playedWidth, height }]} pointerEvents="none">
          {/* monok-graphic: played waveform bars */}
          <Svg width={width} height={height} viewBox={viewBox} preserveAspectRatio="none">
            <Path
              d={bars}
              fill="none"
              stroke={palette.accent}
              strokeWidth={2.5}
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          </Svg>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    position: 'relative',
    width: '100%',
    direction: 'ltr',
  },
  layer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  clip: {
    position: 'absolute',
    top: 0,
    left: 0,
    overflow: 'hidden',
  },
});
