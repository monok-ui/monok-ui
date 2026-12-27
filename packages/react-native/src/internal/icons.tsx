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

export function PlusIcon({ color, size = 14 }: IconProps) {
  return (
    <Frame size={size}>
      <Bar color={color} width={size * 0.78} />
      <Bar color={color} width={size * 0.78} rotate="90deg" />
    </Frame>
  );
}

function Chevron({ color, size = 14, rotate }: IconProps & { rotate: string }) {
  const { View } = getRnPrimitives();
  const side = size * 0.48;
  return (
    <Frame size={size}>
      <View
        style={{
          width: side,
          height: side,
          borderRightWidth: 2,
          borderBottomWidth: 2,
          borderColor: color,
          transform: [{ rotate }],
        }}
      />
    </Frame>
  );
}

export function ChevronDownIcon({ color, size = 14 }: IconProps) {
  return <Chevron color={color} size={size} rotate="45deg" />;
}

export function ChevronUpIcon({ color, size = 14 }: IconProps) {
  return <Chevron color={color} size={size} rotate="-135deg" />;
}

export function ChevronRightIcon({ color, size = 14 }: IconProps) {
  return <Chevron color={color} size={size} rotate="-45deg" />;
}

export function ChevronLeftIcon({ color, size = 14 }: IconProps) {
  return <Chevron color={color} size={size} rotate="135deg" />;
}

export function SearchIcon({ color, size = 15 }: IconProps) {
  const { View } = getRnPrimitives();
  const ring = size * 0.68;
  return (
    <Frame size={size}>
      <View
        style={{
          width: ring,
          height: ring,
          borderRadius: 9999,
          borderWidth: 1.8,
          borderColor: color,
          marginTop: -size * 0.14,
          marginStart: -size * 0.14,
        }}
      />
      <View
        style={{
          position: 'absolute',
          width: size * 0.34,
          height: 1.8,
          borderRadius: 1,
          backgroundColor: color,
          right: size * 0.08,
          bottom: size * 0.16,
          transform: [{ rotate: '45deg' }],
        }}
      />
    </Frame>
  );
}

export function CalendarIcon({ color, size = 16 }: IconProps) {
  const { View } = getRnPrimitives();
  return (
    <Frame size={size}>
      <View
        style={{
          width: size * 0.85,
          height: size * 0.78,
          borderRadius: 3,
          borderWidth: 1.5,
          borderColor: color,
          marginTop: size * 0.1,
        }}
      >
        <View style={{ height: size * 0.24, borderBottomWidth: 1.5, borderBottomColor: color }} />
      </View>
      <View style={{ position: 'absolute', top: size * 0.04, left: size * 0.28, width: 1.5, height: size * 0.22, backgroundColor: color, borderRadius: 1 }} />
      <View style={{ position: 'absolute', top: size * 0.04, right: size * 0.28, width: 1.5, height: size * 0.22, backgroundColor: color, borderRadius: 1 }} />
    </Frame>
  );
}

export function UploadIcon({ color, size = 20 }: IconProps) {
  const { View } = getRnPrimitives();
  return (
    <Frame size={size}>
      <View
        style={{
          position: 'absolute',
          top: size * 0.16,
          width: size * 0.36,
          height: size * 0.36,
          borderTopWidth: 2,
          borderLeftWidth: 2,
          borderColor: color,
          transform: [{ rotate: '45deg' }],
        }}
      />
      <View style={{ position: 'absolute', top: size * 0.16, width: 2, height: size * 0.52, backgroundColor: color, borderRadius: 1 }} />
      <View
        style={{
          position: 'absolute',
          bottom: size * 0.12,
          width: size * 0.76,
          height: size * 0.24,
          borderLeftWidth: 2,
          borderRightWidth: 2,
          borderBottomWidth: 2,
          borderColor: color,
          borderBottomLeftRadius: 3,
          borderBottomRightRadius: 3,
        }}
      />
    </Frame>
  );
}

export function InfoIcon({ color, size = 16 }: IconProps) {
  const { View } = getRnPrimitives();
  return (
    <Frame size={size}>
      <View
        style={{
          width: size,
          height: size,
          borderRadius: 9999,
          borderWidth: 1.6,
          borderColor: color,
          alignItems: 'center',
          justifyContent: 'center',
          gap: 1.5,
        }}
      >
        <View style={{ width: 2, height: 2, borderRadius: 1, backgroundColor: color }} />
        <View style={{ width: 1.8, height: size * 0.32, borderRadius: 1, backgroundColor: color }} />
      </View>
    </Frame>
  );
}

export function WarningIcon({ color, size = 16 }: IconProps) {
  const { View } = getRnPrimitives();
  return (
    <Frame size={size}>
      <View
        style={{
          width: size,
          height: size,
          borderRadius: 4,
          borderWidth: 1.6,
          borderColor: color,
          alignItems: 'center',
          justifyContent: 'center',
          gap: 1.5,
        }}
      >
        <View style={{ width: 1.8, height: size * 0.34, borderRadius: 1, backgroundColor: color }} />
        <View style={{ width: 2, height: 2, borderRadius: 1, backgroundColor: color }} />
      </View>
    </Frame>
  );
}

export function SortIcon({ color, size = 12, direction }: IconProps & { direction?: 'asc' | 'desc' | null }) {
  const { View } = getRnPrimitives();
  const tri = size * 0.4;
  return (
    <Frame size={size}>
      <View
        style={{
          width: tri,
          height: tri,
          borderTopWidth: 1.8,
          borderLeftWidth: 1.8,
          borderColor: color,
          opacity: direction === 'desc' ? 0.3 : 1,
          transform: [{ rotate: '45deg' }, { translateY: 1 }],
        }}
      />
      <View
        style={{
          width: tri,
          height: tri,
          borderBottomWidth: 1.8,
          borderRightWidth: 1.8,
          borderColor: color,
          opacity: direction === 'asc' ? 0.3 : 1,
          transform: [{ rotate: '45deg' }, { translateY: -1 }],
        }}
      />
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
