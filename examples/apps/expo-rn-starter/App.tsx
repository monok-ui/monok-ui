import * as React from 'react';
import { SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { MonokNativeProvider, MkRnButton, MkRnSwitch } from '@monok-ui/react-native';

/**
 * Minimal Expo / React Native starter consuming Monok UI.
 * `@monok-ui/rn-native` is optional — when omitted (e.g. Expo Go), haptics and
 * ActionSheet gracefully fall back to pure JS implementations with zero crashes.
 */
export default function App(): React.ReactElement {
  const [hapticsEnabled, setHapticsEnabled] = React.useState(true);

  return (
    <MonokNativeProvider>
      <SafeAreaView style={styles.canvas}>
        <View style={styles.card}>
          <Text style={styles.title}>Monok UI · Expo Starter</Text>
          <Text style={styles.subtitle}>Sculpted Solid · Zero blur · Optional native bridge</Text>

          <View style={styles.row}>
            <Text style={styles.label}>Haptic feedback</Text>
            <MkRnSwitch
              checked={hapticsEnabled}
              onCheckedChange={setHapticsEnabled}
              accessibilityLabel="Toggle haptic feedback"
            />
          </View>

          <MkRnButton label="Continue" onPress={() => {}} />
        </View>
      </SafeAreaView>
    </MonokNativeProvider>
  );
}

const styles = StyleSheet.create({
  canvas: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
    backgroundColor: '#F2F3F7',
  },
  card: {
    gap: 16,
    padding: 20,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E5EC',
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111318',
  },
  subtitle: {
    fontSize: 13,
    color: '#5D6472',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111318',
  },
});
