import * as React from 'react';
import { createRoot } from 'react-dom/client';
import { View } from 'react-native-web';
import { Waveform } from '@monok-ui/waveform/react-native';

const params = new URLSearchParams(location.search);
const mode = (params.get('mode') as 'light' | 'dark' | null) ?? 'dark';
const tone = (params.get('tone') as 'azure' | 'amber' | 'jade' | null) ?? 'azure';
const bg = mode === 'light' ? '#F3F3F6' : '#0C0B0E';
const peaks = Array.from({ length: 48 }, (_, index) => 0.2 + 0.8 * Math.abs(Math.sin(index * 0.4)));

function App() {
  const [position, setPosition] = React.useState(20);
  return (
    <View testID="content" style={{ padding: 16, backgroundColor: bg }}>
      <Waveform testID="wave" accessibilityLabel="Position" peaks={peaks} value={position} duration={100} mode={mode} tone={tone} onSeek={setPosition} />
    </View>
  );
}

createRoot(document.getElementById('root')!).render(<React.StrictMode><App /></React.StrictMode>);
