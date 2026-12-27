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

export function ChevronRightIcon({ color, size = 14 }: IconProps) {
  const { View } = getRnPrimitives();
  return (
    <Frame size={size}>
      <View
        style={{
          width: size * 0.5,
          height: size * 0.5,
          marginStart: -size * 0.16,
          borderRightWidth: 2,
          borderTopWidth: 2,
          borderColor: color,
          transform: [{ rotate: '45deg' }],
        }}
      />
    </Frame>
  );
}

export function ChevronLeftIcon({ color, size = 14 }: IconProps) {
  const { View } = getRnPrimitives();
  return (
    <Frame size={size}>
      <View
        style={{
          width: size * 0.5,
          height: size * 0.5,
          marginEnd: -size * 0.16,
          borderLeftWidth: 2,
          borderBottomWidth: 2,
          borderColor: color,
          transform: [{ rotate: '45deg' }],
        }}
      />
    </Frame>
  );
}

export function PlusIcon({ color, size = 20 }: IconProps) {
  return (
    <Frame size={size}>
      <Bar color={color} width={size * 0.85} />
      <Bar color={color} width={size * 0.85} rotate="90deg" />
    </Frame>
  );
}

export function SendArrowIcon({ color, size = 16 }: IconProps) {
  const { View } = getRnPrimitives();
  return (
    <Frame size={size}>
      <View
        style={{
          position: 'absolute',
          width: 2,
          height: size * 0.65,
          borderRadius: 1,
          backgroundColor: color,
          marginTop: size * 0.1,
        }}
      />
      <View
        style={{
          position: 'absolute',
          top: size * 0.18,
          width: size * 0.42,
          height: size * 0.42,
          borderLeftWidth: 2,
          borderTopWidth: 2,
          borderColor: color,
          transform: [{ rotate: '45deg' }],
        }}
      />
    </Frame>
  );
}

export function GripIcon({ color, size = 20 }: IconProps) {
  const { View } = getRnPrimitives();
  const line = { width: size, height: 2, borderRadius: 1, backgroundColor: color };
  return (
    <Frame size={size}>
      <View style={{ gap: 4, alignItems: 'center' }}>
        <View style={line} />
        <View style={line} />
        <View style={line} />
      </View>
    </Frame>
  );
}
