import * as React from 'react';
import { createRoot } from 'react-dom/client';
import { Text, View } from 'react-native-web';
import { GlowTile } from '@monok-ui/glow-tile/react-native';

const params = new URLSearchParams(location.search);
const mode = (params.get('mode') as 'light' | 'dark' | null) ?? 'dark';
const tone = (params.get('tone') as 'azure' | 'amber' | 'jade' | null) ?? 'azure';
const bg = mode === 'light' ? '#F3F3F6' : '#0C0B0E';
const fg = mode === 'light' ? '#17171B' : '#FAFAFC';

function App() {
  const [on, setOn] = React.useState(false);
  return (
    <View testID="content" style={{ flexDirection: 'row', gap: 16, padding: 16, backgroundColor: bg }}>
      <GlowTile testID="tile" label="Record" pressed={on} mode={mode} tone={tone} onPress={() => setOn(!on)}>
        <Text style={{ color: fg }}>R</Text>
      </GlowTile>
    </View>
  );
}

createRoot(document.getElementById('root')!).render(<React.StrictMode><App /></React.StrictMode>);
