import * as React from 'react';
import { Pressable, StyleSheet, View, useColorScheme } from 'react-native';
// monok-graphic: ambient surface gradient and radial colored glow for GlowTile
import Svg, { Defs, LinearGradient, RadialGradient, Rect, Stop } from 'react-native-svg';
import { getGlowTilePalette, type GlowTileMode, type GlowTileTone } from '../shared/theme.js';

export type { GlowTileMode, GlowTileTone };

export interface GlowTileProps {
  /** Name of the action, for screen readers. */
  label: string;
  /** Color of the light: any CSS color. Follows the tone when left out. */
  glow?: string;
  /** Fixes light or dark mode. Follows the system color scheme when left out. */
  mode?: GlowTileMode;
  /** Preset color of the light. Defaults to `azure`. */
  tone?: GlowTileTone;
  /** Pressed state when used as a toggle button. */
  pressed?: boolean;
  /** Disables the tile. */
  disabled?: boolean;
  /** Tile width and height in dp. Defaults to 72. */
  size?: number;
  /** Called when the tile is pressed. */
  onPress?: () => void;
  /** Test identifier. */
  testID?: string;
  /** Icon content rendered inside the tile. */
  children?: React.ReactNode;
}

/** An icon button lit in its own color for React Native. */
export function GlowTile({
  label,
  glow,
  mode,
  tone = 'azure',
  pressed,
  disabled = false,
  size = 72,
  onPress,
  testID,
  children,
}: GlowTileProps): React.ReactElement {
  const systemScheme = useColorScheme();
  const resolvedMode: GlowTileMode = mode ?? (systemScheme === 'dark' ? 'dark' : 'light');
  const palette = getGlowTilePalette(resolvedMode, tone);
  const lightColor = glow ?? palette.glow;
  const radius = Math.round(size * 0.29);
  const gradId = React.useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const glowOpacity = pressed ? 1 : 0.62;

  return (
    <Pressable
      testID={testID}
      disabled={disabled}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      {...(pressed !== undefined ? { 'aria-pressed': pressed } : {})}
      style={({ pressed: active }: { pressed: boolean }) => [
        styles.root,
        {
          width: size,
          height: size,
          borderRadius: radius,
          borderColor: pressed ? palette.fgPrimary : palette.rimBottom,
          opacity: disabled ? 0.45 : 1,
          transform: [{ scale: active && !disabled ? 0.97 : 1 }],
        },
      ]}
    >
      <View style={[StyleSheet.absoluteFill, { borderRadius: radius, overflow: 'hidden' }]} pointerEvents="none">
        {/* monok-graphic: ambient surface gradient and radial colored glow */}
        <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <Defs>
            <LinearGradient id={`bg-${gradId}`} x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={palette.surfaceTop} stopOpacity="1" />
              <Stop offset="1" stopColor={palette.surfaceBottom} stopOpacity="1" />
            </LinearGradient>
            <RadialGradient id={`g1-${gradId}`} cx="36%" cy="108%" r="72%">
              <Stop offset="0" stopColor={lightColor} stopOpacity={glowOpacity} />
              <Stop offset="1" stopColor={lightColor} stopOpacity="0" />
            </RadialGradient>
            <RadialGradient id={`g2-${gradId}`} cx="98%" cy="2%" r="50%">
              <Stop offset="0" stopColor={lightColor} stopOpacity={glowOpacity} />
              <Stop offset="1" stopColor={lightColor} stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Rect x="0" y="0" width={size} height={size} rx={radius} fill={`url(#bg-${gradId})`} />
          <Rect x="0" y="0" width={size} height={size} rx={radius} fill={`url(#g1-${gradId})`} />
          <Rect x="0" y="0" width={size} height={size} rx={radius} fill={`url(#g2-${gradId})`} />
        </Svg>
      </View>
      <View style={styles.content} pointerEvents="none">
        {children}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    overflow: 'hidden',
  },
  content: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
