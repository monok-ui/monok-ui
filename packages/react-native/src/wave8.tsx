import React, { type ReactNode } from 'react';
import { createCarouselMachine } from '@monok-ui/core';
import { getSolidCardRnStyles } from '@monok-ui/styles/rn';
import { useMonokNative, useRnMachine } from './provider.js';
import { getRnPrimitives } from './runtime.js';

export function Carousel({ slides, loop = true }: { slides: ReactNode[]; loop?: boolean }) {
  const { View, Pressable, Text } = getRnPrimitives();
  const { tokens, haptics } = useMonokNative();
  const [snapshot, send] = useRnMachine(createCarouselMachine, { count: slides.length, loop });

  return (
    <View data-scope="carousel" style={{ gap: 10 }}>
      <View data-part="slide">{slides[snapshot.index] ?? null}</View>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Pressable
          disabled={!snapshot.canPrev}
          onPress={() => {
            haptics?.selection?.();
            send({ type: 'PREV' });
          }}
        >
          <Text style={{ fontSize: 18, color: tokens.colors.fgPrimary }}>‹</Text>
        </Pressable>
        <Text style={{ fontSize: 12, color: tokens.colors.fgSecondary }}>
          {snapshot.index + 1} / {snapshot.count}
        </Text>
        <Pressable
          disabled={!snapshot.canNext}
          onPress={() => {
            haptics?.selection?.();
            send({ type: 'NEXT' });
          }}
        >
          <Text style={{ fontSize: 18, color: tokens.colors.fgPrimary }}>›</Text>
        </Pressable>
      </View>
    </View>
  );
}

export function Tag({
  label,
  removable = false,
  onRemove,
}: {
  label: string;
  removable?: boolean;
  onRemove?: () => void;
}) {
  const { View, Pressable, Text } = getRnPrimitives();
  const { tokens } = useMonokNative();
  return (
    <View
      data-scope="tag"
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingVertical: 4,
        paddingHorizontal: 10,
        borderRadius: 9999,
        backgroundColor: tokens.colors.well,
      }}
    >
      <Text style={{ fontSize: 12, fontWeight: '600', color: tokens.colors.fgPrimary }}>{label}</Text>
      {removable ? (
        <Pressable onPress={onRemove}>
          <Text style={{ fontSize: 12, color: tokens.colors.fgSecondary }}>×</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export function Timeline({
  items,
}: {
  items: Array<{ id: string; title: string; timestamp?: string; description?: string }>;
}) {
  const { View, Text } = getRnPrimitives();
  const { tokens } = useMonokNative();
  return (
    <View data-scope="timeline" style={{ gap: 12 }}>
      {items.map((item) => (
        <View key={item.id} style={{ flexDirection: 'row', gap: 10 }}>
          <View
            style={{
              width: 9,
              height: 9,
              marginTop: 5,
              borderRadius: 9999,
              backgroundColor: tokens.colors.actionBackground,
            }}
          />
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 13.5, fontWeight: '600', color: tokens.colors.fgPrimary }}>{item.title}</Text>
            {item.timestamp ? (
              <Text style={{ fontSize: 11.5, color: tokens.colors.fgMuted }}>{item.timestamp}</Text>
            ) : null}
            {item.description ? (
              <Text style={{ fontSize: 12.5, color: tokens.colors.fgSecondary, marginTop: 2 }}>{item.description}</Text>
            ) : null}
          </View>
        </View>
      ))}
    </View>
  );
}

export function AvatarGroup({
  items,
  max = 4,
}: {
  items: Array<{ id: string; label: string }>;
  max?: number;
}) {
  const { View, Text } = getRnPrimitives();
  const { tokens } = useMonokNative();
  const visible = items.slice(0, Math.max(1, max));
  const overflow = Math.max(0, items.length - visible.length);

  return (
    <View data-scope="avatar-group" style={{ flexDirection: 'row', alignItems: 'center' }}>
      {visible.map((item, idx) => (
        <View
          key={item.id}
          style={{
            width: 30,
            height: 30,
            borderRadius: 9999,
            marginStart: idx === 0 ? 0 : -8,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: tokens.colors.well,
            borderWidth: 2,
            borderColor: tokens.colors.surface,
          }}
        >
          <Text style={{ fontSize: 11, fontWeight: '700', color: tokens.colors.fgPrimary }}>
            {item.label.slice(0, 2).toUpperCase()}
          </Text>
        </View>
      ))}
      {overflow > 0 ? (
        <View
          style={{
            width: 30,
            height: 30,
            borderRadius: 9999,
            marginStart: -8,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: tokens.colors.well,
            borderWidth: 2,
            borderColor: tokens.colors.surface,
          }}
        >
          <Text style={{ fontSize: 11, fontWeight: '700', color: tokens.colors.fgPrimary }}>+{overflow}</Text>
        </View>
      ) : null}
    </View>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  const { View, Text } = getRnPrimitives();
  const { tokens } = useMonokNative();
  return (
    <View
      data-scope="empty-state"
      style={{ ...getSolidCardRnStyles(tokens, 'flat'), alignItems: 'center', padding: 24, gap: 6 }}
    >
      <Text style={{ fontSize: 15, fontWeight: '700', color: tokens.colors.fgPrimary }}>{title}</Text>
      {description ? (
        <Text style={{ fontSize: 12.5, color: tokens.colors.fgSecondary, textAlign: 'center' }}>{description}</Text>
      ) : null}
      {action}
    </View>
  );
}

export function Skeleton({ height = 16, width = '100%' }: { height?: number; width?: number | string }) {
  const { View } = getRnPrimitives();
  const { tokens } = useMonokNative();
  return (
    <View
      data-scope="skeleton"
      style={{ height, width, borderRadius: 8, backgroundColor: tokens.colors.well }}
    />
  );
}

export function Banner({ title }: { title: string }) {
  const { View, Text } = getRnPrimitives();
  const { tokens } = useMonokNative();
  return (
    <View
      data-scope="banner"
      style={{
        paddingVertical: 10,
        paddingHorizontal: 14,
        borderRadius: 12,
        backgroundColor: tokens.colors.inkBottom,
      }}
    >
      <Text style={{ fontSize: 13, fontWeight: '600', color: tokens.colors.inkForeground }}>{title}</Text>
    </View>
  );
}
