import * as React from 'react';
import { Text } from 'react-native-web';

export const FRUIT = ['Apple', 'Apricot', 'Banana', 'Cherry', 'Durian'].map((label) => ({
  value: label.toLowerCase(),
  label,
  disabled: label === 'Cherry',
}));

export function useLog(): [string, (entry: string) => void] {
  const [entries, setEntries] = React.useState<string[]>([]);
  return [entries.join('|'), (entry) => setEntries((all) => [...all, entry])];
}

export const Log = ({ children }: { children: string }) => <Text testID="log">{children}</Text>;
