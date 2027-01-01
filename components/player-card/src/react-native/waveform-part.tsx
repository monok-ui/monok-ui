import * as React from 'react';
import { PanResponder, StyleSheet, View } from 'react-native';
// monok-graphic: embedded waveform seek bars rendered via react-native-svg
import Svg, { Path } from 'react-native-svg';
import { WAVEFORM_TOUCH_SLOP, buildWaveformPath, clampMediaValue } from '../shared/audio.js';
import { DEFAULT_PLAYER_CARD_LABELS, defaultFormatPlayerCardValueText } from '../shared/labels.js';
import type { PlayerCardPalette } from '../shared/theme.js';

export interface WaveformPartProps {
  peaks: readonly number[];
  value: number;
  duration: number;
  onSeek: (seconds: number) => void;
  formatValueText?: (value: number, duration: number) => string;
  label?: string;
  palette: PlayerCardPalette;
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

/** Embedded waveform seek bar owned by PlayerCard for React Native. */
export function WaveformPart({
  peaks,
  value,
  duration,
  onSeek,
  formatValueText = defaultFormatPlayerCardValueText,
  label = DEFAULT_PLAYER_CARD_LABELS.seek,
  palette,
}: WaveformPartProps): React.ReactElement {
  const height = 48;
  const length = Number.isFinite(duration) && duration > 0 ? duration : 0;
  const position = clampMediaValue(value, length);
  const blocked = length === 0;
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
            seekCb(clampMediaValue(startRef.current.x / w, 1) * len);
          }
        },
        onPanResponderMove: (_event: ResponderEvent, gesture: GestureState) => {
          const { width: w, length: len, blocked: isBlocked, onSeek: seekCb } = stateRef.current;
          if (isBlocked || w <= 0) return;
          seekCb(clampMediaValue((startRef.current.x + gesture.dx) / w, 1) * len);
        },
        onPanResponderRelease: () => {
          startRef.current.seeking = false;
        },
        onPanResponderTerminate: () => {
          const { length: len, blocked: isBlocked, onSeek: seekCb } = stateRef.current;
          if (startRef.current.seeking && !isBlocked) {
            seekCb(clampMediaValue(startRef.current.from, len));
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
      accessible={true}
      accessibilityRole="adjustable"
      accessibilityLabel={label}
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
          onSeek(clampMediaValue(position + 5, length));
        } else if (event.nativeEvent.actionName === 'decrement') {
          onSeek(clampMediaValue(position - 5, length));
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
