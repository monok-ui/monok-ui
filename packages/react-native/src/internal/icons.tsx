import React from 'react';
import { getRnPrimitives } from '../runtime.js';

interface IconProps {
  color: unknown;
  size?: number;
}

/** Icons made of views. The same characters look different in the fonts of iOS and Android. */
function Bar({ color, width, rotate }: { color: unknown; width: number; rotate?: string }) {
  const { View } = getRnPrimitives();
  return (
    <View
      style={{
        position: 'absolute',
        width,
        height: 2,
        borderRadius: 1,
        backgroundColor: color,
        transform: [{ rotate: rotate ?? '0deg' }],
      }}
    />
  );
}

function Frame({ size, children }: { size: number; children: React.ReactNode }) {
  const { View } = getRnPrimitives();
  return (
    <View aria-hidden pointerEvents="none" style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      {children}
    </View>
  );
}

export function CheckIcon({ color, size = 14 }: IconProps) {
  const { View } = getRnPrimitives();
  return (
    <Frame size={size}>
      <View
        style={{
          width: size * 0.42,
          height: size * 0.78,
          marginTop: -size * 0.16,
          borderRightWidth: 2,
          borderBottomWidth: 2,
          borderColor: color,
          transform: [{ rotate: '43deg' }],
        }}
      />
    </Frame>
  );
}

export function MinusIcon({ color, size = 14 }: IconProps) {
  return (
    <Frame size={size}>
      <Bar color={color} width={size * 0.75} />
    </Frame>
  );
}

export function CrossIcon({ color, size = 14 }: IconProps) {
  return (
    <Frame size={size}>
      <Bar color={color} width={size} rotate="45deg" />
      <Bar color={color} width={size} rotate="-45deg" />
    </Frame>
  );
}
