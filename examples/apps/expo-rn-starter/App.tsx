import * as React from 'react';
import { SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { Theme } from '@monok-ui/sculpted-solid/react-native';
import { Button } from '@monok-ui/sculpted-solid/react-native/button';
import { Switch } from '@monok-ui/sculpted-solid/react-native/switch';

/**
 * Minimal Expo / React Native starter consuming `@monok-ui/sculpted-solid/react-native`.
 * `@monok-ui/rn-native` is optional — when omitted (e.g. Expo Go), haptics and
 * system presenters fall back to JS implementations without crashing.
 */
export default function App(): React.ReactElement {
  const [hapticsEnabled, setHapticsEnabled] = React.useState(true);

  return (
    <Theme>
      <SafeAreaView style={styles.canvas}>
        <View style={styles.card}>
          <Text style={styles.title}>Monok UI · Expo Starter</Text>
          <Text style={styles.subtitle}>Sculpted Solid · Optional native bridge</Text>

          <View style={styles.row}>
            <Text style={styles.label}>Haptic feedback</Text>
            <Switch
              checked={hapticsEnabled}
              onCheckedChange={setHapticsEnabled}
              aria-label="Toggle haptic feedback"
            />
          </View>

          <Button onPress={() => {}}>Continue</Button>
        </View>
      </SafeAreaView>
    </Theme>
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
