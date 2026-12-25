import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

export interface FlightCardProps {
  flightNumber: string;
  originCode: string;
  destinationCode: string;
  departureTime: string;
  arrivalTime: string;
  gate?: string;
  status: 'on-time' | 'boarding' | 'delayed';
  onSelect?: () => void;
  triggerHaptic?: () => void;
}

/**
 * Community FlightCard (React Native iOS)
 * Optionally triggers shared Haptics capability if installed; gracefully no-ops otherwise.
 */
export function FlightCard({
  flightNumber,
  originCode,
  destinationCode,
  departureTime,
  arrivalTime,
  gate,
  status,
  onSelect,
  triggerHaptic,
}: FlightCardProps) {
  return (
    <Pressable
      accessibilityRole={onSelect ? 'button' : 'summary'}
      onPress={() => {
        triggerHaptic?.();
        onSelect?.();
      }}
      style={styles.card}
    >
      <View style={styles.row}>
        <Text style={styles.flightNumber}>{flightNumber}</Text>
        <Text style={styles.status}>{status.toUpperCase()}</Text>
      </View>
      <View style={styles.row}>
        <View>
          <Text style={styles.iata}>{originCode}</Text>
          <Text style={styles.time}>{departureTime}</Text>
        </View>
        <View>
          <Text style={styles.iata}>{destinationCode}</Text>
          <Text style={styles.time}>{arrivalTime}</Text>
        </View>
      </View>
      {gate ? <Text style={styles.gate}>Gate {gate}</Text> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 18,
    padding: 16,
    backgroundColor: '#FFFFFF',
    gap: 10,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  flightNumber: { fontSize: 13, fontWeight: '600', color: '#111318' },
  status: { fontSize: 11, fontWeight: '700', color: '#005FCC' },
  iata: { fontSize: 22, fontWeight: '700', color: '#111318' },
  time: { fontSize: 12, color: '#5D6472' },
  gate: { fontSize: 12, color: '#5D6472' },
});
